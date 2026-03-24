# WebhookTester

A real-time webhook debugging tool built with Next.js 14, Tailwind CSS, TypeScript, and SQLite.

## Features

- **Create temporary webhook URLs** - Generate unique webhook endpoints instantly
- **View incoming webhooks in real-time** - Auto-refreshing request list
- **Inspect headers, body, query params** - Full request inspection with tabbed UI
- **Replay webhooks** - Get replay information for any received request
- **Export webhook history** - Download all requests as JSON

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to use the app.

## Usage

1. Click **+ New** to create a webhook URL
2. Copy the webhook URL using the **Copy URL** button
3. Send requests to the webhook URL from any service
4. Watch requests appear in real-time (auto-refresh every 2 seconds)
5. Click on a request to inspect headers, body, and query params
6. Export history as JSON for offline analysis

## API Endpoints

- `GET/POST/PUT/PATCH/DELETE /api/webhook/[id]` - Receive webhook requests
- All incoming requests are stored in SQLite database

## Project Structure

```
├── app/
│   ├── page.tsx              # Main dashboard
│   ├── layout.tsx            # Root layout
│   ├── globals.css           # Global styles
│   ├── api/webhook/[id]/     # Webhook receiver API
│   └── webhook/[id]/         # Webhook detail page
├── components/
│   ├── WebhookList.tsx       # List of webhooks
│   ├── WebhookDetail.tsx     # List of requests
│   └── PayloadViewer.tsx     # Request inspector
└── lib/
    ├── db.ts                 # SQLite database operations
    └── webhook.ts            # Server actions
```

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **Language**: TypeScript
- **Database**: SQLite (better-sqlite3)
