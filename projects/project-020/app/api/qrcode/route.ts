import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { createQRCode, getQRCodeById, QRCode } from '@/lib/db';
import { generateQRCode, generateVCard, generateWiFi } from '@/lib/qrcode';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      type,
      content,
      name,
      foregroundColor = '#000000',
      backgroundColor = '#FFFFFF',
      size = 256,
      format = 'png',
      vcardData,
      wifiData,
    } = body;

    let finalContent = content;

    if (type === 'vcard' && vcardData) {
      finalContent = generateVCard(vcardData);
    } else if (type === 'wifi' && wifiData) {
      finalContent = generateWiFi(wifiData);
    }

    if (!finalContent) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 });
    }

    const id = uuidv4();

    const qrCode = createQRCode({
      id,
      type,
      content: finalContent,
      name,
      foreground_color: foregroundColor,
      background_color: backgroundColor,
      size,
    });

    const qrImage = await generateQRCode({
      content: finalContent,
      foregroundColor,
      backgroundColor,
      size,
      format,
    });

    return NextResponse.json({
      ...qrCode,
      qrImage,
      format,
    });
  } catch (error) {
    console.error('Error generating QR code:', error);
    return NextResponse.json({ error: 'Failed to generate QR code' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    const qrCode = getQRCodeById(id);
    if (!qrCode) {
      return NextResponse.json({ error: 'QR code not found' }, { status: 404 });
    }

    const format = searchParams.get('format') || 'png';
    const qrImage = await generateQRCode({
      content: qrCode.content,
      foregroundColor: qrCode.foreground_color,
      backgroundColor: qrCode.background_color,
      size: qrCode.size,
      format: format as 'png' | 'svg',
    });

    return NextResponse.json({
      ...qrCode,
      qrImage,
      format,
    });
  } catch (error) {
    console.error('Error fetching QR code:', error);
    return NextResponse.json({ error: 'Failed to fetch QR code' }, { status: 500 });
  }
}
