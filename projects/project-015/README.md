# TestimonialWidget

Embeddable testimonial collection widget for your website.

## Features

- **Testimonial Collection** - Collect testimonials via customizable public forms
- **Widget Display** - Display approved testimonials in an embeddable widget
- **Video Support** - Support for video testimonials via YouTube/Loom links
- **Moderation** - Approve, reject, or delete testimonials from the dashboard
- **Embed Codes** - Generate JavaScript and iframe embed codes

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- SQLite (better-sqlite3)

## Getting Started

### Installation

```bash
cd projects/project-015
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the dashboard.

## Usage

### 1. Create a Widget

From the dashboard, click "New Widget" and enter a name for your testimonial collection.

### 2. Share the Collection Form

Each widget gets a unique URL like `/your-widget-slug` where customers can submit testimonials.

### 3. Moderate Testimonials

Review pending testimonials from the dashboard and approve/reject them.

### 4. Embed on Your Website

Use the generated embed code to display testimonials on your site:

**JavaScript Embed:**
```html
<script src="http://localhost:3000/embed.js" data-widget="your-slug" async></script>
<div id="testimonial-widget-your-slug"></div>
```

**iframe Embed:**
```html
<iframe 
  src="http://localhost:3000/widget/your-slug" 
  width="100%" 
  height="500" 
  frameborder="0">
</iframe>
```

## API Endpoints

### Widgets

- `GET /api/widgets` - List all widgets
- `POST /api/widgets` - Create a new widget
- `GET /api/widgets/slug?slug=xxx` - Get widget by slug

### Testimonials

- `GET /api/testimonials?widgetId=xxx` - List testimonials for a widget
- `POST /api/testimonials` - Create a new testimonial
- `PATCH /api/testimonials?id=xxx&action=approve|reject` - Moderate testimonial
- `DELETE /api/testimonials?id=xxx` - Delete a testimonial

## Database

SQLite database is automatically created at `data/testimonials.db` on first run.

### Tables

**widgets**
- id, name, slug, created_at

**testimonials**
- id, widget_id, name, email, company, role, content, rating, video_url, approved, created_at

## Project Structure

```
project-015/
├── app/
│   ├── page.tsx              # Dashboard
│   ├── [slug]/page.tsx       # Public collection form
│   ├── api/
│   │   ├── testimonials/route.ts
│   │   └── widgets/
│   │       ├── route.ts
│   │       └── slug/route.ts
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── TestimonialCard.tsx   # Display testimonial
│   ├── WidgetPreview.tsx     # Preview widget
│   └── EmbedCode.tsx         # Generate embed codes
├── lib/
│   ├── db.ts                 # SQLite setup
│   └── testimonials.ts       # Data operations
└── README.md
```

## License

MIT
