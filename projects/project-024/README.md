# Regex Tester & Builder

A Next.js 14 application for testing, building, and understanding regular expressions.

## Features

- **Real-time Match Highlighting**: See matches highlighted instantly as you type
- **Pattern Explanation**: Get detailed explanations of what each regex token does
- **Common Patterns Library**: Quick access to frequently used regex patterns
- **Save Patterns**: Store your custom patterns for later use
- **Multiple Flags Support**: Toggle global, case-insensitive, multiline, and dotall flags

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: SQLite (better-sqlite3)

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
cd projects/project-024
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. **Enter a regex pattern** in the pattern input field
2. **Toggle flags** (g, i, m, s) as needed
3. **Type test text** in the test area
4. **View matches** highlighted in real-time
5. **Read the explanation** to understand your pattern
6. **Save patterns** for future use or load from the library

## Built-in Patterns

- Email addresses
- URLs
- US Phone numbers
- IPv4 addresses
- Dates (YYYY-MM-DD)
- Hex color codes
- Usernames
- Strong passwords
- Credit card numbers
- HTML tags

## Project Structure

```
├── app/
│   ├── api/patterns/route.ts  # API endpoints
│   ├── globals.css            # Global styles
│   ├── layout.tsx             # Root layout
│   └── page.tsx               # Main page
├── components/
│   ├── PatternLibrary.tsx     # Saved & common patterns
│   ├── RegexInput.tsx         # Pattern input component
│   └── TestArea.tsx           # Test text & results
├── lib/
│   ├── db.ts                  # SQLite database operations
│   └── regex.ts               # Regex utilities
└── package.json
```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
