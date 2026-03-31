Audio Transcription Pipeline

This project implements a simple audio transcription pipeline that accepts audio files, processes them, and returns transcribed text with segment-ready output.

Design Decisions:
Modular architecture for easy replacement of transcription engine
Audio normalization for consistent model input
Chunking for long file reliability
Async processing for concurrent uploads
Structured JSON response for downstream use

Features:
Accepts audio upload via REST API
Supports WAV, MP3, M4A, FLAC formats
Audio normalization using FFmpeg
Automatic handling of long audio files
Chunk-based transcription for large files
Modular transcription service
JSON response with transcript and segments
Error handling and validation

Tech Stack:
Node.js
Express
Multer (file upload)
FFmpeg (audio processing)
Whisper-based transcription (local)
JavaScript

Project Structure:
services/
audioService.js
transcriptionService.js

server.js
API Endpoint

POST /transcribe

Request

Form-data:

audio:

Response
{
"message": "Transcription completed successfully",
"transcript": "full transcription text",
"segments": [
{
"start": 0,
"end": 5,
"text": "segment text"
}
]
}

How it Works:

Upload audio file
Normalize audio to mono 16k WAV
Check audio duration
Split long audio into chunks
Transcribe each chunk
Merge transcript
Return JSON response
Handling Long Files

Audio longer than threshold is split into chunks and processed individually. The results are merged while maintaining correct order.

Handling Multiple Formats

All supported formats are converted to WAV using FFmpeg before transcription.

Running Locally

Install dependencies:

npm install

Start server:

node server.js

Server runs on:

http://localhost:3000
Example using Postman

POST
http://localhost:3000/transcribe

Body → form-data → audio file
