# Invoice Reminder

Automated overdue invoice follow-ups built with Next.js 14, Tailwind CSS, TypeScript, and SQLite.

## Features

- **Invoice Management**: Add, view, update, and delete invoices with due dates
- **Automated Reminders**: Configurable reminder schedule (first, second, final notices)
- **Email Templates**: Customizable templates with placeholders
- **Payment Tracking**: Track pending, overdue, and paid invoices
- **Dashboard Overview**: Quick stats and revenue summary

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **Language**: TypeScript
- **Database**: SQLite (better-sqlite3)
- **Utilities**: date-fns, uuid

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Project Structure

```
├── app/
│   ├── api/
│   │   ├── invoices/route.ts    # Invoice CRUD API
│   │   ├── remind/route.ts      # Send reminders API
│   │   └── stats/route.ts       # Dashboard stats API
│   ├── invoices/page.tsx        # Invoice management page
│   ├── layout.tsx               # Root layout with navigation
│   ├── page.tsx                 # Dashboard page
│   └── globals.css              # Tailwind styles
├── components/
│   ├── EmailTemplate.tsx        # Email template editor
│   ├── InvoiceList.tsx          # Invoice table component
│   └── ReminderSchedule.tsx     # Reminder configuration
├── lib/
│   ├── db.ts                    # SQLite database setup
│   ├── invoices.ts              # Invoice operations
│   └── reminders.ts             # Reminder operations
└── package.json
```

## Usage

### Dashboard
- View invoice statistics and revenue summary
- See overdue invoices at a glance
- Send reminders with one click

### Invoices
- Create new invoices with client details and due dates
- Update payment status (pending/paid/overdue)
- Delete invoices

### Email Templates
- Customize subject lines and body text
- Use placeholders: `{clientName}`, `{invoiceId}`, `{amount}`, `{dueDate}`
- Preview templates with sample data

### Reminder Schedule
- Configure days after due date for each reminder type
- Enable/disable individual reminders
- View upcoming scheduled reminders

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/invoices | Get all invoices (filter by status) |
| POST | /api/invoices | Create new invoice |
| PUT | /api/invoices | Update invoice status |
| DELETE | /api/invoices?id= | Delete invoice |
| GET | /api/stats | Get dashboard statistics |
| POST | /api/remind | Send reminders |
| GET | /api/remind | Get pending reminders |

## Database Schema

### invoices
- id, client_name, client_email, amount, due_date, status, created_at, paid_at

### reminders
- id, invoice_id, sent_at, type

### email_templates
- id, name, subject, body, type, created_at
