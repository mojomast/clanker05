# Diff Checker

A simple and powerful tool to compare two texts side-by-side with highlighted differences.

## Features

- **Side-by-side comparison**: View original and modified text in parallel columns
- **Highlighted differences**: 
  - Green highlighting for additions
  - Red highlighting for deletions
- **Line numbers**: Each line is numbered for easy reference
- **Export diff**: Download the diff result as a text file
- **Syntax highlighting support**: Select from multiple programming languages

## Tech Stack

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS** - Utility-first CSS framework
- **diff** library - JavaScript text diff implementation

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
cd projects/project-028
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build

```bash
npm run build
npm start
```

## Usage

1. Paste your original text in the left panel
2. Paste your modified text in the right panel
3. Select the language (optional, for syntax context)
4. Click "Compare" to view the differences
5. Use "Export Diff" to download the result

## Project Structure

```
project-028/
├── app/
│   ├── globals.css      # Global styles
│   ├── layout.tsx       # Root layout
│   └── page.tsx         # Main page component
├── components/
│   ├── DiffViewer.tsx   # Diff display component
│   └── TextInput.tsx    # Text input component
├── lib/
│   └── diff.ts          # Diff utility functions
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── README.md
```

## License

MIT
