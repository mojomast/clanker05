# CodeReviewAI

Automated PR review suggestions powered by AI.

## Features

- **Paste code diff** - Input any git diff for analysis
- **AI review suggestions** - Get intelligent feedback using OpenAI GPT-4
- **Pattern-based checks** - Detect common issues without AI
- **Security scanning** - Find vulnerabilities like hardcoded secrets, SQL injection, XSS
- **Performance analysis** - Identify blocking operations, console logs
- **Bug detection** - Catch unhandled promises, assignment in conditions
- **Code quality score** - Get an overall assessment

## Quick Start

```bash
# Install dependencies
npm install

# Set environment variable (optional, for AI reviews)
export OPENAI_API_KEY=your-key-here

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Usage

1. Paste a git diff or use the sample
2. Click "Analyze Code"
3. Review issues, suggestions, and overall score

## Checks Included

### Security
- Hardcoded secrets/API keys
- SQL injection patterns
- eval() usage
- innerHTML XSS risks
- HTTP URLs

### Performance
- Synchronous file operations
- Console.log statements
- Large library imports

### Bugs
- Unhandled promises
- Assignment in conditions
- Missing await

### Style
- var keyword usage
- Loose equality (== vs ===)

## Stack

- Next.js 14
- TypeScript
- Tailwind CSS
- OpenAI API

## License

MIT
