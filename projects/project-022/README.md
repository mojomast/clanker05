# JSON to TypeScript Converter

A modern web application for converting JSON to TypeScript interfaces, built with Next.js 14, TypeScript, and Tailwind CSS.

## Features

- **Instant Conversion**: Paste JSON and get TypeScript interfaces instantly
- **Custom Interface Names**: Customize the name of your root interface
- **Nested Object Support**: Handles deeply nested objects and arrays
- **Export to File**: Download generated TypeScript interfaces as `.ts` files
- **Conversion History**: View and restore previous conversions
- **Dark Mode**: Automatically adapts to system preference

## Getting Started

### Prerequisites

- Node.js 18.17 or later
- npm, yarn, or pnpm

### Installation

```bash
cd projects/project-022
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

1. Paste your JSON in the left panel
2. (Optional) Change the interface name from "Root" to your preferred name
3. Click "Convert to TypeScript"
4. Copy or export the generated interfaces

## Example

**Input JSON:**
```json
{
  "name": "John",
  "age": 30,
  "address": {
    "street": "123 Main St",
    "city": "New York"
  },
  "hobbies": ["reading", "coding"]
}
```

**Output TypeScript:**
```typescript
export interface Root {
  name: string;
  age: number;
  address: RootAddress;
  hobbies: string[];
}

export interface RootAddress {
  street: string;
  city: string;
}
```

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React hooks with localStorage persistence

## License

MIT
