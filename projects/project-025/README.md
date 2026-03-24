# Cron Expression Builder

A modern web application for building, parsing, and understanding cron expressions.

## Features

- **Visual Builder**: Construct cron expressions using intuitive inputs
- **Human-Readable Explanation**: Get plain English descriptions of cron expressions
- **Next Run Preview**: See the next 10 scheduled execution times
- **Common Presets**: Quick access to frequently used patterns
- **Copy to Clipboard**: Easily copy expressions for use elsewhere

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

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Tech Stack

- **Next.js 14** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **cron-parser** - Parsing cron expressions
- **cronstrue** - Converting cron to human-readable text

## Cron Format

```
┌───────────── minute (0 - 59)
│ ┌───────────── hour (0 - 23)
│ │ ┌───────────── day of month (1 - 31)
│ │ │ ┌───────────── month (1 - 12)
│ │ │ │ ┌───────────── day of week (0 - 6) (Sunday to Saturday)
│ │ │ │ │
* * * * *
```

## Special Characters

| Character | Description | Example |
|-----------|-------------|---------|
| `*` | Any value | `* * * * *` (every minute) |
| `,` | Value list | `0,15,30,45 * * * *` |
| `-` | Range | `0 9-17 * * *` (hourly 9am-5pm) |
| `/` | Step | `*/15 * * * *` (every 15 min) |

## License

MIT
