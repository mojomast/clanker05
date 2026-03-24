import { NextResponse } from 'next/server';
import { getMembers } from '@/lib/db';
import { formatTimeInTimezone, isWorkingHours } from '@/lib/timezones';
import { TeamMemberWithStatus } from '@/lib/types';

export async function GET() {
  try {
    const members = await getMembers();
    
    const membersWithStatus: TeamMemberWithStatus[] = members.map(member => {
      const startHour = parseInt(member.workingHoursStart.split(':')[0], 10);
      const endHour = parseInt(member.workingHoursEnd.split(':')[0], 10);
      
      return {
        ...member,
        isOnline: isWorkingHours(member.timezone, startHour, endHour),
        localTime: formatTimeInTimezone(member.timezone),
      };
    });
    
    return NextResponse.json({ members: membersWithStatus });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch team status' }, { status: 500 });
  }
}
