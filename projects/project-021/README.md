# Color Palette Generator

A Next.js 14 application for generating, extracting, and managing color palettes with accessibility contrast checking.

## Features

- **Random Palette Generation**: Generate random color palettes with customizable size
- **Harmonious Palettes**: Create color schemes based on color theory harmonies
- **Image Color Extraction**: Extract dominant colors from uploaded images
- **Multiple Export Formats**: Export palettes as JSON or CSS custom properties
- **Accessibility Contrast Checker**: Test color combinations against WCAG guidelines
- **Save & Manage Palettes**: Store palettes locally with SQLite database

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
cd projects/project-021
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

## Usage

### Generate Palettes

1. Choose between "Random" or "Harmonious" palette types
2. Set the number of colors (2-10)
3. Click "Generate" to create a new palette
4. Click "+ Add Color" to add individual colors

### Extract from Image

1. Click "Extract from Image"
2. Select an image file
3. The app will extract dominant colors from the image

### Copy Color Codes

Hover over any color swatch to reveal copy buttons for:
- HEX format (e.g., #FF5733)
- RGB format (e.g., rgb(255, 87, 51))
- HSL format (e.g., hsl(12, 100%, 60%))

### Export Palettes

- **Save Palette**: Store in local SQLite database
- **Export JSON**: Download as JSON file
- **Export CSS**: Download as CSS custom properties

### Contrast Checker

1. Navigate to "Contrast Checker" tab
2. Enter foreground and background colors
3. Click "Check Contrast" to see WCAG compliance

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: SQLite (better-sqlite3)
- **ID Generation**: uuid

## Project Structure

```
project-021/
├── app/
│   ├── api/
│   │   └── palettes/
│   │       ├── route.ts
│   │       └── [id]/route.ts
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ColorCard.tsx
│   ├── ContrastChecker.tsx
│   └── PaletteGenerator.tsx
├── lib/
│   ├── colors.ts
│   └── db.ts
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/palettes | Get all saved palettes |
| POST | /api/palettes | Save a new palette |
| GET | /api/palettes/:id | Get palette by ID |
| DELETE | /api/palettes/:id | Delete palette |

## WCAG Contrast Guidelines

- **AA Level**: Minimum contrast ratio of 4.5:1 for normal text
- **AAA Level**: Enhanced contrast ratio of 7:1 for normal text
- **AA Large**: Minimum contrast ratio of 3:1 for large text (≥18pt or ≥14pt bold)
