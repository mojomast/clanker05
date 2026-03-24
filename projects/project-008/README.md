# EdgeLens - Privacy Document Scanner

A client-side document scanner that detects and redacts Personally Identifiable Information (PII).

## Features

- **Document Upload**: Drag & drop or click to upload images (PNG, JPG, JPEG)
- **OCR Extraction**: Client-side text extraction using Tesseract.js
- **PII Detection**: Automatic detection of sensitive information patterns
  - Social Security Numbers (SSN)
  - Email Addresses
  - Phone Numbers
  - Credit Card Numbers
  - Dates
  - Addresses
- **Interactive Redaction**: Click to toggle redaction on detected PII
- **Export Options**: Download redacted documents as TXT or JSON report

## Tech Stack

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **Tesseract.js** - Client-side OCR processing
- **pdf-lib** - PDF manipulation (for future PDF support)
- **Lucide React** - Icon library

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. **Upload Document**: Drag and drop an image or click to select a file
2. **Review PII**: Detected sensitive information is highlighted in the text
3. **Toggle Redactions**: Click on highlighted PII to mark for redaction
4. **Export**: Download the redacted document or a JSON report

## Privacy

All OCR processing happens locally in your browser. No data is sent to external servers.

## PII Detection Patterns

| Type | Pattern | Example |
|------|---------|---------|
| SSN | XXX-XX-XXXX | 123-45-6789 |
| Email | user@domain.com | john@example.com |
| Phone | (XXX) XXX-XXXX | (555) 123-4567 |
| Credit Card | XXXX XXXX XXXX XXXX | 4111 1111 1111 1111 |

## License

MIT
