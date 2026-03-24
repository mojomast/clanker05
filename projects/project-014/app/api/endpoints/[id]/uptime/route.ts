import { NextResponse } from 'next/server';
import { getUptimeData } from '@/lib/monitor';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const id = parseInt(params.id);
  const data = getUptimeData(id, 24);
  return NextResponse.json(data);
}
