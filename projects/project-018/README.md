# ContextOptimizer

Compress code context for AI token limits. Remove comments, whitespace, and summarize long functions to fit more code within token limits.

## Features

- **Paste & Compress**: Paste code and get a compressed version instantly
- **Remove Comments**: Strip single-line and multi-line comments
- **Minimize Whitespace**: Remove excess whitespace while preserving readability
- **Summarize Functions**: Compress long functions into single-line signatures
- **Token Savings**: See exactly how many tokens you save with each compression
- **Multi-Language Support**: JavaScript, TypeScript, Python, Java, Go, Rust, C/C++, Ruby, PHP, CSS, HTML, SQL, and Shell

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. Paste your code into the input panel
2. Select the language (or use Auto Detect)
3. Configure compression options:
   - Remove Comments: Strip all comments from code
   - Minimize Whitespace: Remove excess whitespace and blank lines
   - Summarize Functions: Replace long functions with signature summaries
4. Click "Compress" to process
5. View token savings and copy the compressed output

## Options

| Option | Description | Default |
|--------|-------------|---------|
| Remove Comments | Strip comments from the code | true |
| Minimize Whitespace | Remove excess whitespace | true |
| Summarize Functions | Compress functions over N lines | true |
| Max Function Lines | Threshold for summarization | 20 |

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- gpt-tokenizer (for accurate token counting)

## API

### POST /api/compress

```json
{
  "code": "your code here",
  "language": "typescript",
  "options": {
    "removeComments": true,
    "removeWhitespace": true,
    "summarizeFunctions": true,
    "maxFunctionLines": 20
  }
}
```

Returns:

```json
{
  "success": true,
  "result": {
    "compressed": "compressed code",
    "stats": {
      "originalLines": 100,
      "compressedLines": 30,
      "functionsSummarized": 2,
      "commentsRemoved": 15
    }
  },
  "savings": {
    "originalTokens": 500,
    "compressedTokens": 150,
    "savedTokens": 350,
    "percentageSaved": 70
  }
}
```

## License

MIT
