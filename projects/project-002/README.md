# RepurposeFlow

AI-powered content repurposing platform that transforms your content into multiple formats for different platforms and audiences.

## Features

- **Multi-format transformation**: Convert content between blog posts, social media posts, newsletters, and more
- **Platform-specific optimization**: Automatically adapt content for Twitter, LinkedIn, Instagram, TikTok, etc.
- **Tone & style adjustment**: Customize output voice to match your brand
- **Batch processing**: Repurpose multiple content pieces at once
- **History & versioning**: Track all transformations with full history

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **AI**: OpenAI API
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18.17 or later
- npm, yarn, or pnpm
- OpenAI API key

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/your-org/repurposeflow.git
   cd repurposeflow
   ```

2. Install dependencies:
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env.local
   ```
   
   Edit `.env.local` and add your OpenAI API key:
   ```
   OPENAI_API_KEY=sk-your-api-key-here
   ```

4. Start the development server:
   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `OPENAI_API_KEY` | Your OpenAI API key | Yes |
| `OPENAI_MODEL` | Model to use (default: gpt-4) | No |

## Project Structure

```
repurposeflow/
├── app/
│   ├── api/              # API routes
│   ├── layout.tsx        # Root layout
│   ├── globals.css       # Global styles
│   └── page.tsx          # Home page
├── components/
│   ├── ui/               # Reusable UI components
│   └── features/         # Feature-specific components
├── lib/
│   ├── openai.ts         # OpenAI client
│   └── utils.ts          # Utility functions
└── public/               # Static assets
```

## Usage

### Basic Content Repurposing

1. Navigate to the home page
2. Paste your source content in the input field
3. Select the output format(s) you want
4. Click "Repurpose" to generate variations
5. Copy or export the results

### Supported Formats

- **Blog Post** → Long-form article
- **Twitter Thread** → Series of connected tweets
- **LinkedIn Post** → Professional network post
- **Instagram Caption** → Visual platform caption
- **Newsletter** → Email format content
- **TikTok Script** → Short video script

### API Usage

#### POST `/api/repurpose`

Transform content into specified format.

**Request Body:**
```json
{
  "content": "Your source content here...",
  "format": "twitter-thread",
  "options": {
    "tone": "professional",
    "maxLength": 280,
    "includeHashtags": true
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "original": "Your source content...",
    "transformed": "Generated content...",
    "format": "twitter-thread",
    "wordCount": 150,
    "characterCount": 850
  }
}
```

#### GET `/api/formats`

List all available output formats.

**Response:**
```json
{
  "formats": [
    { "id": "twitter-thread", "name": "Twitter Thread", "maxLength": 280 },
    { "id": "linkedin-post", "name": "LinkedIn Post", "maxLength": 3000 },
    { "id": "instagram-caption", "name": "Instagram Caption", "maxLength": 2200 }
  ]
}
```

#### POST `/api/batch`

Process multiple content pieces at once.

**Request Body:**
```json
{
  "items": [
    { "content": "First piece...", "format": "twitter-thread" },
    { "content": "Second piece...", "format": "linkedin-post" }
  ]
}
```

## Customization

### Adding New Formats

1. Add format definition in `lib/formats.ts`
2. Update the prompt template in `lib/prompts.ts`
3. Add UI option in `components/format-selector.tsx`

### Styling

The app uses CSS variables for theming. Modify `app/globals.css` to customize:

```css
:root {
  --primary: 199 89% 48%;    /* Brand color */
  --background: 0 0% 100%;   /* Background */
  --foreground: 222 84% 5%;  /* Text color */
}
```

### Dark Mode

Dark mode is automatically detected via `prefers-color-scheme`. Toggle manually:

```typescript
// Enable dark mode
document.documentElement.classList.add('dark');
localStorage.setItem('theme', 'dark');

// Disable dark mode
document.documentElement.classList.remove('dark');
localStorage.setItem('theme', 'light');
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit changes: `git commit -am 'Add new feature'`
4. Push to branch: `git push origin feature/my-feature`
5. Submit a pull request

## License

MIT License - see [LICENSE](LICENSE) for details.

## Support

- Documentation: [docs.repurposeflow.app](https://docs.repurposeflow.app)
- Issues: [GitHub Issues](https://github.com/your-org/repurposeflow/issues)
- Email: support@repurposeflow.app
