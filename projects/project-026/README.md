# Timezone Converter

A modern timezone conversion app built with Next.js 14, TypeScript, Tailwind CSS, and date-fns.

## Features

### Timezone Converter
- Convert time between any two timezones
- Swap timezones with one click
- Save favorite timezone pairs for quick access
- Shows UTC offset for each timezone

### World Clock
- Display multiple world clocks simultaneously
- Real-time updates every second
- Visual indicators for day/night time
- Time-of-day gradients (morning, afternoon, evening, night)
- Toggle between 12-hour and 24-hour format
- Add/remove timezones dynamically

### Meeting Planner
- Find overlapping work hours across multiple timezones
- Customize work hours (default: 9 AM - 5 PM)
- Set meeting duration
- Shows availability for the next 7 days
- Save timezone groups for recurring meetings
- Displays local times for all participants

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Date/Time**: date-fns + date-fns-tz
- **State**: React useState/useEffect

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## Project Structure

```
├── app/
│   ├── globals.css        # Global styles + Tailwind
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Main page with tab navigation
├── components/
│   ├── TimezoneConverter.tsx  # Convert time between zones
│   ├── WorldClock.tsx         # Multiple world clocks
│   └── MeetingPlanner.tsx     # Find meeting overlaps
├── lib/
│   └── timezones.ts       # Timezone utilities and data
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── README.md
```

## Supported Timezones

Includes 22 common timezones covering:
- Americas (US time zones, Anchorage, Honolulu)
- Europe (London, Paris, Berlin, Moscow)
- Asia (Dubai, Mumbai, Bangkok, Singapore, Hong Kong, Shanghai, Tokyo, Seoul)
- Australia (Sydney, Perth)
- Pacific (Auckland)

## Local Storage

The app uses localStorage to persist:
- Favorite timezone conversions
- Saved meeting groups
