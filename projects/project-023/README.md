# Markdown Editor with Live Preview

A modern, full-featured markdown editor built with Next.js 14, TypeScript, and Tailwind CSS.

## Features

- **Split-pane Editor**: Adjustable split view between editor and preview
- **Live Preview**: Real-time markdown rendering as you type
- **Syntax Highlighting**: Code blocks with automatic language detection
- **Export Options**: Export to HTML or PDF
- **Local Storage**: Save and manage multiple documents locally
- **Keyboard Shortcuts**: Tab indentation, auto-list continuation

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Tech Stack

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **react-markdown** - Markdown rendering
- **remark-gfm** - GitHub Flavored Markdown
- **rehype-highlight** - Syntax highlighting

## Usage

### Creating Documents

1. Click "New" to start a blank document
2. Write markdown in the left editor pane
3. See live preview on the right

### Saving Documents

1. Click "Save As" to save with a custom name
2. Documents are stored in browser localStorage

### Loading Documents

1. Click "Documents" to see saved documents
2. Click on a document name to load it
3. Click the trash icon to delete

### Exporting

- **HTML**: Downloads a standalone HTML file
- **PDF**: Opens print dialog for PDF export

### Editor Features

- **Tab**: Insert 2 spaces
- **Enter**: Auto-continue lists
- **Split Slider**: Adjust editor/preview ratio

## Markdown Support

Supports full GitHub Flavored Markdown including:

- Headings
- Bold, italic, strikethrough
- Lists (ordered and unordered)
- Code blocks with syntax highlighting
- Blockquotes
- Tables
- Links and images
- Horizontal rules

## Project Structure

```
project-023/
├── app/
│   ├── layout.tsx      # Root layout
│   ├── page.tsx        # Main editor page
│   └── globals.css     # Global styles
├── components/
│   ├── MarkdownEditor.tsx  # Editor component
│   ├── PreviewPane.tsx     # Preview component
│   └── Toolbar.tsx         # Toolbar component
├── lib/
│   └── markdown.ts     # Utility functions
├── package.json
├── tailwind.config.ts
└── tsconfig.json
```

## License

MIT
