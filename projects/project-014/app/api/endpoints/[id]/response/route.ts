import { NextResponse } from 'next/server';
import { getResponseTimeData } from '@/lib/monitor';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const id = parseInt(params.id);
  const data = getResponseTimeData(id, 24);
  return NextResponse.json(data);
}
