const ffmpeg = require("fluent-ffmpeg");

function normalizeAudio(inputPath, outputPath) {
  return new Promise((resolve, reject) => {
    ffmpeg(inputPath)
      .audioChannels(1)
      .audioFrequency(16000)
      .format("wav")
      .on("end", () => resolve(outputPath))
      .on("error", reject)
      .save(outputPath);
  });
}

function getAudioDuration(filePath) {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(filePath, (err, metadata) => {
      if (err) return reject(err);
      resolve(metadata.format.duration || 0);
    });
  });
}

function splitAudioIntoChunks(filePath, chunkLengthSeconds = 300) {
  return new Promise(async (resolve, reject) => {
    try {
      const duration = await getAudioDuration(filePath);
      const chunks = [];
      const totalChunks = Math.ceil(duration / chunkLengthSeconds);

      let completed = 0;

      for (let i = 0; i < totalChunks; i++) {
        const start = i * chunkLengthSeconds;
        const output = `temp/chunk-${Date.now()}-${i}.wav`;

        ffmpeg(filePath)
          .setStartTime(start)
          .setDuration(chunkLengthSeconds)
          .output(output)
          .on("end", () => {
            chunks.push({
              path: output,
              offset: start,
            });

            completed++;
            if (completed === totalChunks) {
              chunks.sort((a, b) => a.offset - b.offset);
              resolve(chunks);
            }
          })
          .on("error", reject)
          .run();
      }
    } catch (error) {
      reject(error);
    }
  });
}

module.exports = {
  normalizeAudio,
  getAudioDuration,
  splitAudioIntoChunks,
};
