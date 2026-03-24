export interface TimezoneInfo {
  name: string;
  offset: number;
  label: string;
  abbreviation: string;
}

export const timezones = [
  { value: 'Pacific/Midway', label: 'Midway Island (UTC-11)', offset: -11 },
  { value: 'Pacific/Honolulu', label: 'Honolulu (UTC-10)', offset: -10 },
  { value: 'America/Anchorage', label: 'Anchorage (UTC-9)', offset: -9 },
  { value: 'America/Los_Angeles', label: 'Los Angeles (UTC-8)', offset: -8 },
  { value: 'America/Denver', label: 'Denver (UTC-7)', offset: -7 },
  { value: 'America/Chicago', label: 'Chicago (UTC-6)', offset: -6 },
  { value: 'America/New_York', label: 'New York (UTC-5)', offset: -5 },
  { value: 'America/Caracas', label: 'Caracas (UTC-4)', offset: -4 },
  { value: 'America/Sao_Paulo', label: 'Sao Paulo (UTC-3)', offset: -3 },
  { value: 'Atlantic/South_Georgia', label: 'South Georgia (UTC-2)', offset: -2 },
  { value: 'Atlantic/Azores', label: 'Azores (UTC-1)', offset: -1 },
  { value: 'UTC', label: 'UTC (UTC+0)', offset: 0 },
  { value: 'Europe/London', label: 'London (UTC+0/+1)', offset: 0 },
  { value: 'Europe/Paris', label: 'Paris (UTC+1/+2)', offset: 1 },
  { value: 'Europe/Berlin', label: 'Berlin (UTC+1/+2)', offset: 1 },
  { value: 'Africa/Cairo', label: 'Cairo (UTC+2)', offset: 2 },
  { value: 'Europe/Moscow', label: 'Moscow (UTC+3)', offset: 3 },
  { value: 'Asia/Dubai', label: 'Dubai (UTC+4)', offset: 4 },
  { value: 'Asia/Karachi', label: 'Karachi (UTC+5)', offset: 5 },
  { value: 'Asia/Kolkata', label: 'Kolkata (UTC+5:30)', offset: 5.5 },
  { value: 'Asia/Dhaka', label: 'Dhaka (UTC+6)', offset: 6 },
  { value: 'Asia/Bangkok', label: 'Bangkok (UTC+7)', offset: 7 },
  { value: 'Asia/Singapore', label: 'Singapore (UTC+8)', offset: 8 },
  { value: 'Asia/Tokyo', label: 'Tokyo (UTC+9)', offset: 9 },
  { value: 'Australia/Sydney', label: 'Sydney (UTC+10/+11)', offset: 10 },
  { value: 'Pacific/Noumea', label: 'Noumea (UTC+11)', offset: 11 },
  { value: 'Pacific/Auckland', label: 'Auckland (UTC+12/+13)', offset: 12 },
]

export function getTimezoneOffset(timezone: string): number {
  const now = new Date();
  const utcDate = new Date(now.toLocaleString('en-US', { timeZone: 'UTC' }));
  const tzDate = new Date(now.toLocaleString('en-US', { timeZone: timezone }));
  return (tzDate.getTime() - utcDate.getTime()) / (1000 * 60 * 60);
}

export function formatTimeInTimezone(
  timezone: string,
  format: '12h' | '24h' = '12h'
): string {
  const now = new Date();
  const options: Intl.DateTimeFormatOptions = {
    timeZone: timezone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: format === '12h',
  };
  return now.toLocaleTimeString('en-US', options);
}

export function getTimezoneLabel(timezone: string): string {
  const parts = timezone.split('/');
  const city = parts[parts.length - 1].replace(/_/g, ' ');
  const offset = getTimezoneOffset(timezone);
  const sign = offset >= 0 ? '+' : '';
  const hours = Math.floor(Math.abs(offset));
  const minutes = Math.round((Math.abs(offset) % 1) * 60);
  const offsetStr = minutes > 0 ? `${hours}:${minutes.toString().padStart(2, '0')}` : `${hours}`;
  return `${city} (UTC${sign}${offset > 0 ? '' : '-'}${offsetStr})`;
}

export function getTimezoneAbbreviation(timezone: string): string {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    timeZoneName: 'short',
  });
  const parts = formatter.formatToParts(now);
  const tzPart = parts.find((p) => p.type === 'timeZoneName');
  return tzPart?.value || timezone;
}

export function isWorkingHours(
  timezone: string,
  startHour: number = 9,
  endHour: number = 17
): boolean {
  const now = new Date();
  const localHour = parseInt(
    now.toLocaleTimeString('en-US', {
      timeZone: timezone,
      hour: '2-digit',
      hour12: false,
    })
  );
  
  if (startHour <= endHour) {
    return localHour >= startHour && localHour < endHour;
  }
  return localHour >= startHour || localHour < endHour;
}

export function getHourInTimezone(timezone: string): number {
  const now = new Date();
  return parseInt(
    now.toLocaleTimeString('en-US', {
      timeZone: timezone,
      hour: '2-digit',
      hour12: false,
    })
  );
}

export function getMinuteInTimezone(timezone: string): number {
  const now = new Date();
  return parseInt(
    now.toLocaleTimeString('en-US', {
      timeZone: timezone,
      minute: '2-digit',
    })
  );
}

export function getLocalDateTime(timezone: string): Date {
  const now = new Date();
  const tzString = now.toLocaleString('en-US', { timeZone: timezone });
  return new Date(tzString);
}

export function formatWorkingHours(startHour: number, endHour: number): string {
  const formatHour = (h: number) => {
    if (h === 0) return '12 AM';
    if (h === 12) return '12 PM';
    return h > 12 ? `${h - 12} PM` : `${h} AM`;
  };
  return `${formatHour(startHour)} - ${formatHour(endHour)}`;
}

export function isOnlineInTimezone(
  timezone: string,
  workingHoursStart: string,
  workingHoursEnd: string
): boolean {
  const startHour = parseInt(workingHoursStart.split(':')[0] || workingHoursStart);
  const endHour = parseInt(workingHoursEnd.split(':')[0] || workingHoursEnd);
  return isWorkingHours(timezone, startHour, endHour);
}

export function getLocalTime(timezone: string): string {
  return formatTimeInTimezone(timezone, '24h');
}
