# UUID Generator

A Next.js 14 application for generating, validating, and managing UUIDs.

## Features

- **Generate UUIDs**: Create UUID v1 (time-based), v4 (random), and v5 (SHA-1 hash)
- **Bulk Generation**: Generate up to 100 UUIDs at once
- **Copy to Clipboard**: One-click copy for any UUID
- **Generation History**: Track your recently generated UUIDs
- **UUID Validation**: Validate any UUID and identify its version

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## UUID Versions

| Version | Description |
|---------|-------------|
| v1 | Time-based UUID using timestamp and MAC address |
| v4 | Random UUID - most common for general use |
| v5 | SHA-1 hash based - deterministic for same inputs |

## Tech Stack

- Next.js 14
- TypeScript
- Tailwind CSS
- uuid library
