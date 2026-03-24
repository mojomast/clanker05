# DocPulse

A documentation health monitoring web application built with Next.js 14, Tailwind CSS, and TypeScript.

## Features

- **Health Score Visualization**: Circular progress indicators showing overall documentation health
- **Document Scanner**: Scan documentation URLs or paste content directly for analysis
- **Issue Detection**: Identify broken links, stale content, missing sections, and code example issues
- **Real-time Analysis**: Instant feedback on documentation quality

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **Language**: TypeScript
- **Icons**: Lucide React
- **Markdown Parsing**: gray-matter, remark, remark-html

## Project Structure

```
project-004/
├── app/
│   ├── layout.tsx          # Root layout with metadata
│   ├── page.tsx            # Dashboard with scan form and results
│   ├── globals.css         # Global styles
│   └── api/
│       └── scan/
│           └── route.ts    # API endpoint for scanning documentation
├── components/
│   ├── HealthScore.tsx     # Circular progress health indicator
│   ├── DocCard.tsx         # Document card with health status
│   ├── ScanForm.tsx        # URL/content input form
│   └── IssueList.tsx       # Expandable list of issues found
├── lib/
│   ├── scanner.ts          # Documentation scanning utilities
│   ├── rules.ts            # Health check rules
│   └── types.ts            # TypeScript type definitions
└── README.md
```

## Health Rules

DocPulse analyzes documentation using the following rules:

| Rule | Description |
|------|-------------|
| **Stale Documentation** | Checks if documents are updated within 90 days |
| **Broken Links** | Validates external links and identifies broken references |
| **Missing Sections** | Verifies presence of recommended sections (Introduction, Getting Started, Usage, API) |
| **Code Examples** | Ensures code examples are present and properly formatted |
| **Table of Contents** | Checks for TOC in documents with multiple headings |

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

## API Usage

### POST /api/scan

Scan documentation for health issues.

**Request Body:**
```json
{
  "url": "https://docs.example.com/api/reference",
  // OR
  "content": "# Documentation\n\nContent to scan..."
}
```

**Response:**
```json
{
  "healthScore": {
    "overall": 85,
    "breakdown": {
      "freshness": 100,
      "links": 90,
      "structure": 80,
      "code": 70,
      "completeness": 85
    }
  },
  "issues": [...],
  "metadata": {
    "scannedAt": "2026-03-24T...",
    "wordCount": 500,
    "sectionCount": 8,
    "linkCount": 12,
    "codeBlockCount": 3
  }
}
```

### GET /api/scan

Returns API information and available rules.

## License

MIT
