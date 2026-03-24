# MeetingSummarizer

Auto-transcribe and summarize meetings using AI.

## Features

- Upload audio/video files
- Transcribe using OpenAI Whisper
- Generate AI-powered summaries
- Extract action items
- Export summaries

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env.local` with your OpenAI API key:
```
OPENAI_API_KEY=your_api_key_here
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000)

## Stack

- Next.js 14
- TypeScript
- Tailwind CSS
- OpenAI API (Whisper + GPT-4)
- SQLite (better-sqlite3)

## Usage

1. Upload an audio or video file
2. Wait for transcription (uses Whisper)
3. Summary and action items are generated automatically
4. Click on a meeting to view details
5. Export summary as text file
