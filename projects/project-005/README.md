# FlowState - Deep Work Guardian

A focused productivity app for tracking deep work sessions and building better work habits.

## Features

- **Focus Timer**: Start/stop focus sessions with optional task names
- **Session History**: Track your recent deep work sessions
- **Deep Work Stats**: View daily, weekly, and total statistics
- **Calendar Integration**: Placeholder for future calendar sync
- **Streak Tracking**: Maintain your deep work consistency

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- SQLite (libsql)
- date-fns
- Lucide React icons

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

## Usage

1. Enter an optional task name
2. Click "Start Focus Session" to begin tracking
3. Work distraction-free
4. Click "End Session" when done
5. View your stats and history

## Database

Sessions are stored locally in `flowstate.db` using libsql/SQLite.

### Sessions Table

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key |
| started_at | TEXT | ISO timestamp when session started |
| ended_at | TEXT | ISO timestamp when session ended |
| duration_minutes | INTEGER | Total duration in minutes |
| task_name | TEXT | Optional task description |
| status | TEXT | 'active' or 'completed' |
