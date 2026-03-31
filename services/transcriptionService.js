const fs = require("fs");
const wav = require("wav-decoder");

let transcriber = null;

async function loadModel() {
  if (!transcriber) {
    console.log("Loading Whisper model...");

    const { pipeline } = await import("@xenova/transformers");

    transcriber = await pipeline(
      "automatic-speech-recognition",
      "Xenova/whisper-tiny",
      {
        dtype: "q4",
        device: "cpu",
      },
    );

    console.log("Whisper model loaded");
  }
}

async function loadAudio(filePath) {
  const buffer = fs.readFileSync(filePath);

  const decoded = await wav.decode(buffer);

  // Take first channel (mono already from ffmpeg)
  return decoded.channelData[0];
}

async function transcribeFile(filePath) {
  await loadModel();

  console.log("Loading audio...");

  const audioData = await loadAudio(filePath);

  console.log("Transcribing...");

  const result = await transcriber(audioData);

  return {
    transcript: result.text || "",
    segments: [
      {
        start: 0,
        end: 0,
        text: result.text || "",
      },
    ],
  };
}

module.exports = {
  transcribeFile,
};
