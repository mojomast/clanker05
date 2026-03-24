# API Health Monitor

Uptime monitoring for API endpoints with real-time status tracking and alerting.

## Features

- **Endpoint Management**: Add, edit, pause, and delete API endpoints to monitor
- **Automatic Health Checks**: Configurable intervals (1 min to 1 hour)
- **Uptime Tracking**: Calculate and display uptime percentage over 24 hours
- **Response Time Monitoring**: Track and chart API response times
- **Alert History**: Automatic alerts for downtime, critical issues, and recovery
- **Visual Dashboard**: Real-time status with charts and statistics

## Tech Stack

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **SQLite** (better-sqlite3) - Lightweight database
- **Chart.js** + react-chartjs-2 - Data visualization
- **date-fns** - Date formatting

## Getting Started

### Install Dependencies

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the dashboard.

### Build for Production

```bash
npm run build
npm start
```

## Usage

### Adding Endpoints

1. Click "Add Endpoint" on the dashboard
2. Enter a name and URL for the API endpoint
3. Select a check interval
4. Save to start monitoring

### Running Checks

- Checks run automatically based on interval settings
- Click "Run Check Now" to manually trigger all endpoint checks
- Set up a cron job to call `/api/check` for automated monitoring:

```bash
# Example cron (runs every minute)
* * * * * curl -X POST http://localhost:3000/api/check
```

### Alerts

Alerts are automatically generated for:
- **Down**: First detection of endpoint failure
- **Critical**: Multiple consecutive failures
- **Recovered**: Endpoint back online after downtime

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/endpoints | List all endpoints with stats |
| POST | /api/endpoints | Create new endpoint |
| GET | /api/endpoints/[id] | Get single endpoint |
| PUT | /api/endpoints/[id] | Update endpoint |
| DELETE | /api/endpoints/[id] | Delete endpoint |
| GET | /api/endpoints/[id]/uptime | Get uptime chart data |
| GET | /api/endpoints/[id]/response | Get response time data |
| GET/POST | /api/check | Run health checks |
| GET | /api/alerts | Get alert history |

## Database

SQLite database is stored in `data/monitor.db` with three tables:

- **endpoints**: Monitored API endpoints
- **checks**: Health check results
- **alerts**: Alert notifications

## License

MIT
