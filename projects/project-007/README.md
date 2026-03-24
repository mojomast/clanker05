# ShadowGuard - Shadow AI Discovery Tool

A comprehensive tool for discovering, tracking, and governing AI tools used within your organization.

## Features

- **Manual Tool Entry**: Add AI tools manually with automatic risk classification
- **Risk Assessment**: Automatic risk level classification (Low, Medium, High, Critical)
- **Dashboard**: Visual overview of AI tool usage across the organization
- **Usage Tracking**: Monitor tool adoption by department and category
- **Governance Recommendations**: Get actionable recommendations based on risk levels

## Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS
- **Database**: SQLite via @libsql/client
- **Charts**: Chart.js with react-chartjs-2
- **Icons**: Lucide React

## Getting Started

### Installation

```bash
cd projects/project-007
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
├── app/
│   ├── api/tools/route.ts    # CRUD API for tools
│   ├── tools/page.tsx        # Tool detail view
│   ├── layout.tsx            # Root layout
│   ├── page.tsx              # Main dashboard
│   └── globals.css           # Global styles
├── components/
│   ├── RiskBadge.tsx         # Risk level badge
│   ├── RiskDashboard.tsx     # Risk distribution chart
│   ├── UsageChart.tsx        # Usage statistics chart
│   ├── ToolList.tsx          # Tools table
│   └── AddToolForm.tsx       # Add tool form
├── lib/
│   ├── db.ts                 # Database operations
│   └── classify.ts           # Risk classification logic
└── package.json
```

## Risk Classification

Tools are automatically classified into risk levels based on:

- **Category**: API and ML Platform tools are higher risk, productivity tools are lower
- **Known Tools**: Pre-configured risk levels for common AI tools (ChatGPT, Copilot, etc.)
- **Risk Factors**: Data access, external APIs, authentication, compliance

### Risk Levels

| Level | Description |
|-------|-------------|
| **Low** | Minimal risk, productivity tools with limited data access |
| **Medium** | Standard risk, common AI tools with controlled data handling |
| **High** | Elevated risk, tools with external APIs or significant data access |
| **Critical** | Immediate attention required, potential compliance violations |

## API Endpoints

### GET /api/tools
Returns all discovered AI tools.

### GET /api/tools?action=stats
Returns statistics for dashboard.

### POST /api/tools
Create a new tool entry.

```json
{
  "name": "ChatGPT",
  "category": "Chatbot",
  "description": "AI chatbot",
  "url": "https://chat.openai.com",
  "dataAccess": "Limited write access",
  "usersCount": 50,
  "department": "Engineering"
}
```

### PUT /api/tools
Update an existing tool.

### DELETE /api/tools?id={id}
Delete a tool by ID.

## Future Enhancements

- [ ] Auto-discovery via network scanning
- [ ] Browser extension for automatic detection
- [ ] SSO integration
- [ ] Automated compliance reports
- [ ] Alert system for new tool detection
- [ ] Integration with Slack/Teams for notifications

## License

MIT
