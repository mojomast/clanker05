# Handoff

A web application for timezone visualization and async handoffs between distributed team members.

## Features

- **Team Management**: Add, edit, and remove team members with timezone support
- **Timezone Wheel**: Visual representation of team members' local times
- **Team Overview**: See who's online based on working hours
- **Handoff Management**: Create and track async handoffs between team members
- **Overlap Detection**: Find working hours overlap between timezones

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **Language**: TypeScript
- **Database**: SQLite (via libsql)
- **Icons**: Lucide React
- **Date Handling**: date-fns

## Getting Started

### Prerequisites

- Node.js 18.17 or later
- npm or yarn

### Installation

```bash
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

## Project Structure

```
handoff/
├── app/                    # Next.js App Router pages
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Dashboard
│   ├── globals.css         # Global styles
│   ├── team/               # Team members page
│   │   └── page.tsx        # Team management UI
│   ├── api/                # API routes
│   │   ├── members/        # Members CRUD API
│   │   └── team/status/    # Team status API
│   └── handoffs/           # Handoffs management page
├── components/             # React components
│   ├── AddMemberForm.tsx   # Member add/edit form
│   ├── TimezoneWheel.tsx   # Visual timezone wheel
│   ├── TeamMemberCard.tsx  # Team member display card
│   ├── HandoffForm.tsx     # Create handoff form
│   └── HandoffList.tsx     # Handoffs list view
├── lib/                    # Utility libraries
│   ├── types.ts            # TypeScript types
│   ├── db.ts               # Database operations
│   └── timezones.ts        # Timezone utilities
└── README.md
```

## API Endpoints

### Members API (`/api/members`)

| Method | Description |
|--------|-------------|
| GET | List all team members |
| POST | Add a new member |
| PUT | Update a member |
| DELETE | Remove a member |

### Team Status API (`/api/team/status`)

| Method | Description |
|--------|-------------|
| GET | Get team members with online status |

## Environment Variables

Create a `.env` file for production database:

```
TURSO_DATABASE_URL=your_database_url
TURSO_AUTH_TOKEN=your_auth_token
```

For local development, SQLite is used by default.

## License

MIT
