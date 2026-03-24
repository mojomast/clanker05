# QR Code Generator with Analytics

A complete Next.js 14 application for generating QR codes with customization options and scan tracking.

## Features

- **Multiple QR Code Types**
  - URL - Generate QR codes for websites
  - Text - Encode plain text
  - vCard - Create contact cards with name, phone, email, organization, and website
  - WiFi - Share network credentials (SSID, password, security type)

- **Customization**
  - Foreground and background colors
  - Multiple sizes (128, 256, 512, 1024 pixels)
  - Custom naming for QR codes

- **Export Options**
  - Download as PNG
  - Download as SVG (vector format)

- **History Management**
  - Save all generated QR codes
  - Quick access to previous QR codes
  - Delete unwanted QR codes

- **Analytics**
  - Track scan count (placeholder)
  - View creation dates

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: SQLite (better-sqlite3)
- **QR Generation**: qrcode library
- **ID Generation**: uuid

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
cd project-020
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm start
```

## Project Structure

```
project-020/
├── app/
│   ├── api/
│   │   ├── qrcode/
│   │   │   └── route.ts      # QR code generation API
│   │   └── history/
│   │       └── route.ts      # History management API
│   ├── globals.css           # Global styles
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Main dashboard
├── components/
│   ├── QRGenerator.tsx       # QR code creation form
│   ├── QRHistory.tsx         # History list component
│   └── QRPreview.tsx         # Preview and download
├── lib/
│   ├── db.ts                 # SQLite database operations
│   └── qrcode.ts             # QR code generation utilities
├── public/                   # Static assets
├── package.json
├── next.config.js
├── tailwind.config.js
├── tsconfig.json
└── README.md
```

## API Endpoints

### POST /api/qrcode
Generate a new QR code.

**Request Body:**
```json
{
  "type": "url" | "text" | "vcard" | "wifi",
  "content": "string (for url/text)",
  "name": "optional name",
  "foregroundColor": "#000000",
  "backgroundColor": "#FFFFFF",
  "size": 256,
  "format": "png" | "svg",
  "vcardData": { ... },  // for vcard type
  "wifiData": { ... }    // for wifi type
}
```

### GET /api/qrcode?id={id}&format={format}
Retrieve a QR code by ID.

### GET /api/history
Get all saved QR codes.

### DELETE /api/history?id={id}
Delete a QR code.

### PATCH /api/history?id={id}&action=scan
Increment scan count for analytics.

## Database Schema

```sql
CREATE TABLE qr_codes (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  content TEXT NOT NULL,
  name TEXT,
  foreground_color TEXT DEFAULT '#000000',
  background_color TEXT DEFAULT '#FFFFFF',
  size INTEGER DEFAULT 256,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  scan_count INTEGER DEFAULT 0
);
```

## License

MIT
