# FormAbandonment - Recover Abandoned Form Leads

A complete solution for tracking form abandonment and recovering lost leads through automated email sequences.

## Features

- **Track Form Abandonment**: Capture partial form submissions in real-time
- **Email Recovery Sequences**: Configure automated follow-up emails
- **Analytics Dashboard**: Visual insights into abandonment patterns
- **Lead Export**: Export recovered leads as CSV

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- SQLite (better-sqlite3)
- Recharts (analytics)
- Nodemailer (email)

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Visit `http://localhost:3000`

## Configuration

### Environment Variables

```env
# Email Configuration (optional for dev)
SMTP_HOST=localhost
SMTP_PORT=1025
EMAIL_FROM=noreply@example.com

# Production SMTP
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your-user
SMTP_PASS=your-password
```

## API Endpoints

### Track Abandonment

```bash
POST /api/track
{
  "formId": "form-uuid",
  "data": { "name": "John", "email": "john@example.com" },
  "email": "john@example.com"
}
```

### Get Stats

```bash
GET /api/track?action=stats
```

### Create Form

```bash
POST /api/forms
{
  "name": "Contact Form",
  "fields": ["name", "email", "phone", "message"]
}
```

### Create Recovery Sequence

```bash
POST /api/sequences
{
  "formId": "form-uuid",
  "name": "Initial Follow-up",
  "subject": "Complete your submission",
  "body": "<p>Hi {{name}}, click here to complete...</p>",
  "delayHours": 24
}
```

### Export Leads

```bash
GET /api/export
# Returns CSV file
```

## Usage

### 1. Create a Form

Navigate to `/forms` and create a new form with the fields you want to track.

### 2. Add Tracking Script

Add this script to your form page:

```html
<script>
function debounce(fn, delay) {
  let timeout;
  return function(...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => fn.apply(this, args), delay);
  };
}

document.querySelector('form').addEventListener('input', debounce(e => {
  const formData = new FormData(e.target.form);
  const data = Object.fromEntries(formData);
  fetch('YOUR_DOMAIN/api/track', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      formId: 'YOUR_FORM_ID',
      data,
      email: data.email
    })
  });
}, 1000));
</script>
```

### 3. Configure Recovery Sequences

Set up email sequences to automatically follow up with users who abandoned the form.

Available placeholders in email templates:
- `{{email}}` - User's email
- `{{name}}` - User's name (or email prefix)

### 4. Monitor Dashboard

View abandonment statistics and manage recovered leads from the main dashboard.

## Database Schema

```sql
-- Forms table
CREATE TABLE forms (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  fields TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Abandonments table
CREATE TABLE abandonments (
  id TEXT PRIMARY KEY,
  form_id TEXT NOT NULL,
  data TEXT NOT NULL,
  email TEXT,
  recovered INTEGER DEFAULT 0,
  recovered_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Recovery sequences
CREATE TABLE recovery_sequences (
  id TEXT PRIMARY KEY,
  form_id TEXT NOT NULL,
  name TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  delay_hours INTEGER DEFAULT 24,
  enabled INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Recovery logs
CREATE TABLE recovery_logs (
  id TEXT PRIMARY KEY,
  abandonment_id TEXT NOT NULL,
  sequence_id TEXT NOT NULL,
  sent_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  opened INTEGER DEFAULT 0,
  clicked INTEGER DEFAULT 0
);
```

## Production Deployment

1. Set up SMTP credentials for email sending
2. Configure environment variables
3. Build and deploy:

```bash
npm run build
npm start
```

## License

MIT
