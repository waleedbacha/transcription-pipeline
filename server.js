const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
require("dotenv").config();

const {
  normalizeAudio,
  getAudioDuration,
  splitAudioIntoChunks,
} = require("./services/audioService");
const { transcribeFile } = require("./services/transcriptionService");

const app = express();
const PORT = process.env.PORT || 3000;

if (!fs.existsSync("uploads")) fs.mkdirSync("uploads");
if (!fs.existsSync("temp")) fs.mkdirSync("temp");

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});

const allowedExtensions = [".wav", ".mp3", ".m4a", ".flac"];

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (!allowedExtensions.includes(ext)) {
    return cb(new Error("Unsupported audio format"));
  }
  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 100 * 1024 * 1024 },
});

app.post("/transcribe", upload.single("audio"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const inputPath = req.file.path;
    const normalizedPath = `temp/normalized-${Date.now()}.wav`;

    await normalizeAudio(inputPath, normalizedPath);

    const duration = await getAudioDuration(normalizedPath);

    let finalResult = {
      transcript: "",
      segments: [],
    };

    if (duration <= 600) {
      const result = await transcribeFile(normalizedPath);
      finalResult = result;
    } else {
      const chunks = await splitAudioIntoChunks(normalizedPath, 300);
      let fullText = "";
      let allSegments = [];

      for (const chunk of chunks) {
        const chunkResult = await transcribeFile(chunk.path);

        fullText += chunkResult.transcript + " ";

        const adjustedSegments = chunkResult.segments.map((segment) => ({
          start: segment.start + chunk.offset,
          end: segment.end + chunk.offset,
          text: segment.text,
        }));

        allSegments.push(...adjustedSegments);
      }

      finalResult = {
        transcript: fullText.trim(),
        segments: allSegments,
      };
    }

    return res.json({
      message: "Transcription completed successfully",
      ...finalResult,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
