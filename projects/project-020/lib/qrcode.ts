import QRCode from 'qrcode';

export interface QRCodeOptions {
  content: string;
  foregroundColor: string;
  backgroundColor: string;
  size: number;
  format: 'png' | 'svg';
}

export async function generateQRCode(options: QRCodeOptions): Promise<string> {
  const qrOptions: QRCode.QRCodeToFileOptions = {
    color: {
      dark: options.foregroundColor,
      light: options.backgroundColor,
    },
    width: options.size,
    margin: 2,
    errorCorrectionLevel: 'M',
  };

  if (options.format === 'svg') {
    return await QRCode.toString(options.content, {
      ...qrOptions,
      type: 'svg',
    });
  } else {
    const dataUrl = await QRCode.toDataURL(options.content, qrOptions);
    return dataUrl;
  }
}

export function generateVCard(data: {
  name: string;
  phone?: string;
  email?: string;
  organization?: string;
  url?: string;
}): string {
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${data.name}`,
  ];
  
  if (data.phone) lines.push(`TEL:${data.phone}`);
  if (data.email) lines.push(`EMAIL:${data.email}`);
  if (data.organization) lines.push(`ORG:${data.organization}`);
  if (data.url) lines.push(`URL:${data.url}`);
  
  lines.push('END:VCARD');
  return lines.join('\n');
}

export function generateWiFi(data: {
  ssid: string;
  password: string;
  security: 'WPA' | 'WEP' | 'nopass';
  hidden?: boolean;
}): string {
  const hidden = data.hidden ? 'H:true;' : '';
  return `WIFI:T:${data.security};S:${data.ssid};P:${data.password};${hidden};`;
}

export function validateUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}
