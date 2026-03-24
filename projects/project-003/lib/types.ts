export interface TeamMember {
  id: string;
  name: string;
  email?: string;
  timezone: string;
  workingHoursStart: string;
  workingHoursEnd: string;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TeamMemberInput {
  name: string;
  email?: string;
  timezone: string;
  workingHoursStart: string;
  workingHoursEnd: string;
  avatarUrl?: string;
}

export interface TeamMemberWithStatus extends TeamMember {
  isOnline: boolean;
  localTime: string;
}

export type HandoffStatus = 'pending' | 'acknowledged' | 'completed';

export interface Handoff {
  id: string;
  title: string;
  content: string;
  isBlocking: boolean;
  authorId: string;
  recipientId?: string;
  status: HandoffStatus;
  createdAt: string;
  updatedAt: string;
  author?: TeamMember;
  recipient?: TeamMember | null;
}

export interface HandoffInput {
  title: string;
  content: string;
  isBlocking?: boolean;
  authorId: string;
  recipientId?: string;
}
