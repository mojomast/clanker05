# Whispr - Private Voice Memo App

A privacy-focused voice memo application that records, transcribes, and organizes your voice notes locally.

## Features

- **Voice Recording**: Record voice memos directly in your browser
- **AI Transcription**: Transcribe audio using OpenAI Whisper API
- **Local Storage**: All data stored locally in IndexedDB
- **Keyword Search**: Search across all your memo transcripts
- **Auto-generated Titles**: Automatic title generation from transcript
- **Clean UI**: Modern, dark-themed interface

## Tech Stack

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **IndexedDB (idb)** - Local-first storage
- **OpenAI Whisper API** - Speech-to-text
- **Lucide React** - Icons

## Getting Started

### Prerequisites

- Node.js 18+
- OpenAI API key

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set your OpenAI API key:
```bash
export OPENAI_API_KEY=your-api-key-here
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000)

## Usage

1. **Record**: Click the microphone button to start recording
2. **Stop**: Click again to stop and automatically transcribe
3. **Search**: Use the search bar to find memos by keyword
4. **Delete**: Click the trash icon to remove a memo

## Project Structure

```
├── app/
│   ├── api/transcribe/route.ts  # Whisper API endpoint
│   ├── layout.tsx               # Root layout
│   ├── page.tsx                 # Main page
│   └── globals.css              # Global styles
├── components/
│   ├── VoiceRecorder.tsx        # Recording component
│   ├── MemoList.tsx             # Memo list container
│   ├── MemoCard.tsx             # Individual memo card
│   └── SearchBar.tsx            # Search input
└── lib/
    ├── db.ts                    # IndexedDB operations
    ├── transcribe.ts            # Transcription utilities
    └── search.ts                # Search functionality
```

## Environment Variables

- `OPENAI_API_KEY` - Your OpenAI API key (required for transcription)

## License

MIT
