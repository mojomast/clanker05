# StatusPageBuilder

Self-hosted status page system for monitoring and communicating service availability.

## Features

- **Status Pages** - Create and manage status pages for multiple services
- **Incident Management** - Track and communicate incidents with status updates
- **Public Status Pages** - Shareable public status pages at `/status/[slug]`
- **Subscriptions** - Users can subscribe to status updates via email
- **Uptime Monitoring** - Placeholder for uptime tracking (configure with external monitors)

## Tech Stack

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **SQLite** - Lightweight database via better-sqlite3

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the dashboard.

### Production Build

```bash
npm run build
npm start
```

## Project Structure

```
├── app/
│   ├── api/
│   │   ├── services/          # Service CRUD endpoints
│   │   ├── incidents/         # Incident management API
│   │   └── subscribers/       # Subscription API
│   ├── status/[slug]/         # Public status pages
│   ├── page.tsx               # Dashboard
│   └── layout.tsx             Root layout
├── components/
│   ├── ServiceStatus.tsx      # Service status display
│   ├── StatusBadge.tsx        # Status indicator badge
│   ├── IncidentForm.tsx       # Create incident form
│   ├── IncidentList.tsx       # Incident history list
│   └── SubscribeForm.tsx      # Email subscription form
├── lib/
│   ├── db.ts                  # Database setup & types
│   ├── services.ts            # Service operations
│   ├── incidents.ts           # Incident operations
│   └── subscribers.ts         # Subscription operations
└── data/
    └── status.db              # SQLite database (auto-created)
```

## API Endpoints

### Services

- `GET /api/services` - List all services
- `POST /api/services` - Create a service
- `GET /api/services/[slug]` - Get service by slug with incidents

### Incidents

- `GET /api/incidents` - List all incidents
- `POST /api/incidents` - Create an incident
- `GET /api/incidents/[id]` - Get incident details
- `PATCH /api/incidents/[id]` - Update incident status
- `DELETE /api/incidents/[id]` - Delete an incident

### Subscribers

- `GET /api/subscribers` - List subscribers
- `POST /api/subscribers` - Subscribe to updates

## Status Types

### Service Status
- `operational` - All systems running normally
- `degraded` - Performance issues
- `partial_outage` - Some components unavailable
- `major_outage` - Complete service unavailability
- `maintenance` - Scheduled maintenance

### Incident Status
- `investigating` - Looking into the issue
- `identified` - Root cause found
- `monitoring` - Fix deployed, monitoring
- `resolved` - Issue resolved

## Customization

1. **Styling**: Modify `tailwind.config.js` and component classes
2. **Database**: SQLite file located at `data/status.db`
3. **Email Integration**: Connect subscription system to your email provider
4. **Monitoring**: Replace placeholder uptime with real monitoring data

## License

MIT
