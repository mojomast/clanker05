# Base64 Encoder/Decoder

A powerful Next.js 14 application for encoding and decoding Base64 data with support for text, images, and bulk conversion.

## Features

- **Text Encoder**: Convert text to Base64 format
- **Text Decoder**: Convert Base64 back to readable text
- **Image Converter**: 
  - Convert images to Base64 data URIs
  - Convert Base64 strings back to viewable images
- **URL-Safe Encoding**: Support for URL-safe Base64 encoding (RFC 4648)
- **Bulk Conversion**: Process multiple items at once with CSV export

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Runtime**: Client-side processing (no server required)

## Getting Started

### Prerequisites

- Node.js 18.17 or later
- npm, yarn, or pnpm

### Installation

1. Navigate to the project directory:
   ```bash
   cd projects/project-029
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

### Text Encoding
1. Enter text in the input field
2. Optionally enable "URL-safe encoding" for web-safe output
3. Click "Encode" to generate Base64 output
4. Copy the result using the "Copy" button

### Text Decoding
1. Paste a Base64 string in the input field
2. The tool auto-detects the format (standard, URL-safe, or data URI)
3. Click "Decode" to get the original text
4. Copy the result using the "Copy" button

### Image Conversion
- **Image to Base64**: Upload an image file to get its Base64 data URI
- **Base64 to Image**: Paste a Base64 string to preview and download the image

### Bulk Conversion
1. Enter multiple items separated by new lines (or custom delimiter)
2. Select conversion mode (encode/decode)
3. Choose encoding type (standard/URL-safe)
4. Click "Convert All" to process
5. Export results as CSV if needed

## API Reference

The utility functions are available in `lib/base64.ts`:

```typescript
// Basic encoding/decoding
encodeBase64(text: string): string
decodeBase64(base64: string): string

// URL-safe encoding/decoding
encodeBase64UrlSafe(text: string): string
decodeBase64UrlSafe(base64: string): string

// Image conversion
imageToBase64(file: File): Promise<string>
base64ToImage(base64: string): string

// Validation
isValidBase64(str: string): boolean
detectBase64Format(str: string): 'standard' | 'urlSafe' | 'dataUri' | 'invalid'
```

## Project Structure

```
project-029/
├── app/
│   ├── globals.css      # Global styles
│   ├── layout.tsx       # Root layout
│   └── page.tsx         # Main page with tab navigation
├── components/
│   ├── Encoder.tsx      # Text to Base64 encoder
│   ├── Decoder.tsx      # Base64 to text decoder
│   ├── ImageConverter.tsx # Image/Base64 converter
│   └── BulkConverter.tsx  # Bulk conversion tool
├── lib/
│   └── base64.ts        # Base64 utility functions
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── README.md
```

## Build for Production

```bash
npm run build
npm start
```

## License

MIT
