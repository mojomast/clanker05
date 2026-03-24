# PromptVault

Team prompt library management for storing, organizing, and sharing AI prompts.

## Features

- Store and organize AI prompts
- Categories and tags for organization
- Full-text search across prompts
- One-click copy to clipboard
- Team sharing with author attribution

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- SQLite (better-sqlite3)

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

## Project Structure

```
├── app/
│   ├── layout.tsx       # Root layout with navigation
│   ├── page.tsx         # Dashboard with stats
│   ├── prompts/
│   │   └── page.tsx     # Prompt library view
│   └── globals.css      # Global styles
├── components/
│   ├── PromptCard.tsx   # Prompt display card
│   ├── PromptForm.tsx   # Create/edit prompt form
│   └── SearchBar.tsx    # Search and filter component
├── lib/
│   ├── db.ts            # SQLite database setup
│   └── prompts.ts       # Prompt CRUD operations
└── package.json
```

## Usage

### Creating a Prompt

1. Click "+ New Prompt" button
2. Fill in title, content, category, author
3. Add optional tags
4. Submit to save

### Searching

- Use the search bar to find prompts by title, content, or tags
- Filter by category using the category buttons
- Filter by tag using the Tags dropdown

### Copying

- Click the "Copy" button on any prompt card
- The prompt content is copied to clipboard

## Default Categories

- Writing
- Code
- Analysis
- Creative
- Business
- Education
