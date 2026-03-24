import { NextResponse } from 'next/server';
import { getAlerts } from '@/lib/db';

export async function GET() {
  const alerts = getAlerts(50);
  return NextResponse.json(alerts);
}
