# clanker05

A collection of 29 production-ready software projects built with AI assistance. Each project is a complete, working MVP with documentation.

---

## Quick Start

```bash
# Clone the repository
git clone https://github.com/mojomast/clanker05.git
cd clanker05

# Run any project
cd projects/project-XXX
npm install
npm run dev
```

---

## Project Index

### Session 1: AI & Developer Tools

| # | Project | Description | Tech Stack |
|---|---------|-------------|------------|
| [001](./projects/project-001) | **ContextForge** | CLI tool for building and validating AI context configurations (.cursorrules, CLAUDE.md, AGENTS.md). Validates MCP compliance, detects secrets, and checks for conflicting instructions. | Node.js, TypeScript, Commander.js |
| [002](./projects/project-002) | **RepurposeFlow** | Transform one piece of content into multiple platform-optimized formats (Twitter, LinkedIn, Instagram, TikTok, Newsletter, YouTube). AI-powered content repurposing. | Next.js 14, OpenAI API |
| [003](./projects/project-003) | **Handoff** | Async collaboration hub with circular timezone visualization. See team availability, leave context-rich handoffs for distributed teams. | Next.js 14, SQLite |
| [004](./projects/project-004) | **DocPulse** | Documentation health monitoring tool. Scan docs for staleness, broken links, missing sections, and compliance issues. | Next.js 14, Tesseract.js |

---

### Session 2: Productivity & Privacy Tools

| # | Project | Description | Tech Stack |
|---|---------|-------------|------------|
| [005](./projects/project-005) | **FlowState** | Deep work guardian app. Track focus sessions, monitor deep work hours, and build streaks. Calendar integration for smart scheduling. | Next.js 14, SQLite |
| [006](./projects/project-006) | **Whispr** | Private voice memo app with on-device transcription. Record, transcribe, and search voice notes locally. Privacy-first design. | Next.js 14, OpenAI Whisper, IndexedDB |
| [007](./projects/project-007) | **ShadowGuard** | Shadow AI discovery tool. Detect AI tools being used in your organization, classify risk levels, and provide governance recommendations. | Next.js 14, Chart.js, SQLite |
| [008](./projects/project-008) | **EdgeLens** | Privacy-first document scanner. OCR extraction with client-side PII detection and redaction. Nothing leaves your device. | Next.js 14, Tesseract.js |
| [009](./projects/project-009) | **AgentMesh** | No-code AI agent workflow builder. Drag-and-drop interface to create agent pipelines with triggers, actions, and outputs. | Next.js 14, React Flow, SQLite |

---

### Session 3: Developer Utilities

| # | Project | Description | Tech Stack |
|---|---------|-------------|------------|
| [010](./projects/project-010) | **WebhookTester** | Real-time webhook debugging tool. Create temporary webhook URLs, inspect payloads, headers, and replay webhooks. | Next.js 14, SQLite |
| [011](./projects/project-011) | **PromptVault** | Team prompt library management. Store, organize, search, and share AI prompts across your team. | Next.js 14, SQLite |
| [012](./projects/project-012) | **MeetingSummarizer** | Auto-transcribe and summarize meetings. Upload audio/video, get AI-generated summaries and action items. | Next.js 14, OpenAI Whisper |
| [013](./projects/project-013) | **StatusPageBuilder** | Self-hosted status page builder. Create status pages, manage incidents, and notify subscribers. | Next.js 14, SQLite |
| [014](./projects/project-014) | **APIHealthMonitor** | API endpoint uptime monitoring. Track response times, uptime percentage, and get alerts. | Next.js 14, Chart.js, SQLite |
| [015](./projects/project-015) | **TestimonialWidget** | Embeddable testimonial collection. Collect text/video testimonials, moderate, and display on your site. | Next.js 14, SQLite |
| [016](./projects/project-016) | **FormAbandonment** | Recover abandoned form leads. Track partial submissions, send recovery emails, and export leads. | Next.js 14, Recharts |
| [017](./projects/project-017) | **InvoiceReminder** | Automated overdue invoice follow-ups. Track invoices, schedule reminders, and customize email templates. | Next.js 14, SQLite |
| [018](./projects/project-018) | **ContextOptimizer** | Compress code context for AI token limits. Remove comments, minimize whitespace, summarize functions. | Next.js 14, js-tiktoken |
| [019](./projects/project-019) | **CodeReviewAI** | Automated PR review suggestions. Paste code diff, get AI-powered review with security and performance checks. | Next.js 14, OpenAI API |

---

### Session 4: Essential Developer Tools

| # | Project | Description | Tech Stack |
|---|---------|-------------|------------|
| [020](./projects/project-020) | **QR Code Generator** | Generate QR codes for URLs, vCard, WiFi. Customize colors, download as PNG/SVG, track scans. | Next.js 14, qrcode |
| [021](./projects/project-021) | **Color Palette Generator** | Generate color palettes, extract colors from images, check WCAG contrast ratios. | Next.js 14, SQLite |
| [022](./projects/project-022) | **JSON to TypeScript** | Convert JSON to TypeScript interfaces. Handle nested objects, arrays, customize names. | Next.js 14 |
| [023](./projects/project-023) | **Markdown Editor** | Split-pane markdown editor with live preview, syntax highlighting, export to HTML/PDF. | Next.js 14, react-markdown |
| [024](./projects/project-024) | **Regex Tester** | Test regex patterns with real-time highlighting. Explain patterns, save common regexes. | Next.js 14, SQLite |
| [025](./projects/project-025) | **Cron Builder** | Visual cron expression builder. Generate, explain, and preview next run times. | Next.js 14, cron-parser |
| [026](./projects/project-026) | **Timezone Converter** | Convert time between timezones, world clock, meeting planner for distributed teams. | Next.js 14, date-fns |
| [027](./projects/project-027) | **UUID Generator** | Generate UUIDs (v1, v4, v5), bulk generation, validate UUIDs. | Next.js 14, uuid |
| [028](./projects/project-028) | **Diff Checker** | Compare text side-by-side with highlighted differences. Export diffs, syntax highlighting. | Next.js 14, diff |
| [029](./projects/project-029) | **Base64 Encoder** | Encode/decode Base64, image conversion, URL-safe encoding, bulk operations. | Next.js 14 |

---

## By Category

### AI Tools
- [ContextForge](./projects/project-001) - AI context validation
- [RepurposeFlow](./projects/project-002) - Content repurposing
- [PromptVault](./projects/project-011) - Prompt library
- [MeetingSummarizer](./projects/project-012) - Meeting transcription
- [ContextOptimizer](./projects/project-018) - Code compression for AI
- [CodeReviewAI](./projects/project-019) - AI code review

### Collaboration
- [Handoff](./projects/project-003) - Async team handoffs
- [AgentMesh](./projects/project-009) - Workflow builder

### Developer Utilities
- [WebhookTester](./projects/project-010) - Webhook debugging
- [JSON to TypeScript](./projects/project-022) - Type generation
- [Regex Tester](./projects/project-024) - Pattern testing
- [Cron Builder](./projects/project-025) - Cron expressions
- [UUID Generator](./projects/project-027) - UUID generation
- [Diff Checker](./projects/project-028) - Text comparison
- [Base64 Encoder](./projects/project-029) - Encoding/decoding

### Documentation & Content
- [DocPulse](./projects/project-004) - Doc health monitoring
- [Markdown Editor](./projects/project-023) - MD editor

### Productivity
- [FlowState](./projects/project-005) - Deep work tracking
- [Timezone Converter](./projects/project-026) - Time zone tools

### Privacy & Security
- [ShadowGuard](./projects/project-007) - AI tool discovery
- [EdgeLens](./projects/project-008) - Private document scanning

### Business Tools
- [StatusPageBuilder](./projects/project-013) - Status pages
- [TestimonialWidget](./projects/project-015) - Testimonial collection
- [FormAbandonment](./projects/project-016) - Lead recovery
- [InvoiceReminder](./projects/project-017) - Invoice tracking

### Design Tools
- [QR Code Generator](./projects/project-020) - QR creation
- [Color Palette Generator](./projects/project-021) - Color tools

### Monitoring
- [APIHealthMonitor](./projects/project-014) - Uptime monitoring

---

## Statistics

| Metric | Count |
|--------|-------|
| Total Projects | 29 |
| Total Files Created | ~400+ |
| Technologies Used | Next.js, TypeScript, Tailwind, SQLite, OpenAI API, React Flow, Chart.js, Tesseract.js, and more |
| Build Time | ~3 hours total |

---

## Technology Stack

Most projects use:
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: SQLite (libsql)
- **Icons**: Lucide React
- **Deployment**: Vercel-ready

---

## Requirements

- Node.js 18+
- npm or pnpm
- Some projects require OpenAI API key (002, 006, 012, 019)

---

## License

MIT

---

## Contributing

Each project is self-contained in its own directory. Feel free to improve, extend, or use as a starting point for your own projects.

---

Built with AI assistance using a multi-agent orchestration workflow.
