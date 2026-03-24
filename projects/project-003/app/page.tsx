'use client';

import { useState } from 'react';
import TimezoneWheel, { type TeamMember } from '@/components/TimezoneWheel';
import TeamMemberCard from '@/components/TeamMemberCard';

const DEFAULT_MEMBERS: TeamMember[] = [
  {
    id: '1',
    name: 'Sarah Chen',
    avatar: 'SC',
    timezone: 'America/Los_Angeles',
    role: 'Engineering Lead',
    workingHoursStart: 9,
    workingHoursEnd: 17,
  },
  {
    id: '2',
    name: 'James Wilson',
    avatar: 'JW',
    timezone: 'America/New_York',
    role: 'Product Manager',
    workingHoursStart: 9,
    workingHoursEnd: 18,
  },
  {
    id: '3',
    name: 'Emma Schmidt',
    avatar: 'ES',
    timezone: 'Europe/London',
    role: 'Designer',
    workingHoursStart: 10,
    workingHoursEnd: 18,
  },
  {
    id: '4',
    name: 'Yuki Tanaka',
    avatar: 'YT',
    timezone: 'Asia/Tokyo',
    role: 'Frontend Developer',
    workingHoursStart: 10,
    workingHoursEnd: 19,
  },
  {
    id: '5',
    name: 'Raj Patel',
    avatar: 'RP',
    timezone: 'Asia/Kolkata',
    role: 'Backend Developer',
    workingHoursStart: 10,
    workingHoursEnd: 19,
  },
  {
    id: '6',
    name: 'Ana Silva',
    avatar: 'AS',
    timezone: 'America/Sao_Paulo',
    role: 'QA Engineer',
    workingHoursStart: 8,
    workingHoursEnd: 17,
  },
];

const COMMON_TIMEZONES = [
  'America/Los_Angeles',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Asia/Tokyo',
  'Asia/Shanghai',
  'Asia/Singapore',
  'Asia/Kolkata',
  'Australia/Sydney',
  'Pacific/Auckland',
];

export default function Dashboard() {
  const [members, setMembers] = useState<TeamMember[]>(DEFAULT_MEMBERS);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [newMember, setNewMember] = useState({
    name: '',
    role: '',
    timezone: 'America/New_York',
    workingHoursStart: 9,
    workingHoursEnd: 17,
  });

  const handleAddMember = () => {
    if (!newMember.name.trim()) return;

    const member: TeamMember = {
      id: Date.now().toString(),
      name: newMember.name,
      avatar: newMember.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase(),
      timezone: newMember.timezone,
      role: newMember.role || 'Team Member',
      workingHoursStart: newMember.workingHoursStart,
      workingHoursEnd: newMember.workingHoursEnd,
    };

    setMembers([...members, member]);
    setNewMember({
      name: '',
      role: '',
      timezone: 'America/New_York',
      workingHoursStart: 9,
      workingHoursEnd: 17,
    });
    setShowAddModal(false);
  };

  const handleRemoveMember = (id: string) => {
    setMembers(members.filter((m) => m.id !== id));
    setSelectedMember(null);
  };

  return (
    <div className="min-h-screen -m-8 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <header className="border-b border-slate-700/50 px-6 py-4 bg-slate-900/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Handoff</h1>
            <p className="text-sm text-slate-400">Team timezone visualization</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-handoff-600 hover:bg-handoff-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            + Add Member
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex gap-8">
          <div className="flex-1 flex items-center justify-center">
            <TimezoneWheel
              members={members}
              onMemberClick={(member) => setSelectedMember(member)}
            />
          </div>

          <div className="w-80 flex-shrink-0">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white">Team Members</h2>
              <span className="text-sm text-slate-400">{members.length} members</span>
            </div>

            <div className="space-y-3 max-h-[calc(100vh-200px)] overflow-y-auto pr-2">
              {members.map((member) => (
                <TeamMemberCard
                  key={member.id}
                  member={member}
                  onClick={() => setSelectedMember(member)}
                />
              ))}
            </div>
          </div>
        </div>
      </main>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-800 rounded-xl p-6 w-full max-w-md border border-slate-700">
            <h2 className="text-xl font-semibold text-white mb-4">Add Team Member</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-1">Name</label>
                <input
                  type="text"
                  value={newMember.name}
                  onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-handoff-500"
                  placeholder="John Doe"
                />
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-1">Role</label>
                <input
                  type="text"
                  value={newMember.role}
                  onChange={(e) => setNewMember({ ...newMember, role: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-handoff-500"
                  placeholder="Software Engineer"
                />
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-1">Timezone</label>
                <select
                  value={newMember.timezone}
                  onChange={(e) => setNewMember({ ...newMember, timezone: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-handoff-500"
                >
                  {COMMON_TIMEZONES.map((tz) => (
                    <option key={tz} value={tz}>
                      {tz}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Work Start</label>
                  <select
                    value={newMember.workingHoursStart}
                    onChange={(e) =>
                      setNewMember({ ...newMember, workingHoursStart: parseInt(e.target.value) })
                    }
                    className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-handoff-500"
                  >
                    {Array.from({ length: 24 }, (_, i) => (
                      <option key={i} value={i}>
                        {i}:00
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm text-slate-400 mb-1">Work End</label>
                  <select
                    value={newMember.workingHoursEnd}
                    onChange={(e) =>
                      setNewMember({ ...newMember, workingHoursEnd: parseInt(e.target.value) })
                    }
                    className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-handoff-500"
                  >
                    {Array.from({ length: 24 }, (_, i) => (
                      <option key={i} value={i}>
                        {i}:00
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddMember}
                disabled={!newMember.name.trim()}
                className="flex-1 bg-handoff-600 hover:bg-handoff-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg transition-colors"
              >
                Add Member
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedMember && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-800 rounded-xl p-6 w-full max-w-md border border-slate-700">
            <div className="flex items-start gap-4 mb-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-handoff-500 to-purple-600 flex items-center justify-center text-2xl font-bold text-white">
                {selectedMember.avatar}
              </div>
              <div>
                <h2 className="text-xl font-semibold text-white">{selectedMember.name}</h2>
                <p className="text-slate-400">{selectedMember.role}</p>
                <p className="text-sm text-slate-500 mt-1">{selectedMember.timezone}</p>
              </div>
            </div>

            <div className="bg-slate-700/50 rounded-lg p-4 mb-4">
              <div className="text-center">
                <div className="text-4xl font-mono text-white mb-1">
                  {String(
                    new Date().toLocaleTimeString('en-US', {
                      timeZone: selectedMember.timezone,
                      hour: '2-digit',
                      hour12: false,
                    })
                  ).padStart(2, '0')}
                  :
                  {String(
                    new Date().toLocaleTimeString('en-US', {
                      timeZone: selectedMember.timezone,
                      minute: '2-digit',
                    })
                  ).padStart(2, '0')}
                </div>
                <div className="text-sm text-slate-400">Local Time</div>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Working Hours</span>
                <span className="text-white">
                  {selectedMember.workingHoursStart}:00 - {selectedMember.workingHoursEnd}:00
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Status</span>
                <span className="text-green-400">
                  {new Date().getHours() >= selectedMember.workingHoursStart &&
                  new Date().getHours() < selectedMember.workingHoursEnd
                    ? 'Currently Working'
                    : 'Offline'}
                </span>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => handleRemoveMember(selectedMember.id)}
                className="flex-1 bg-red-600/20 hover:bg-red-600/30 text-red-400 px-4 py-2 rounded-lg transition-colors"
              >
                Remove
              </button>
              <button
                onClick={() => setSelectedMember(null)}
                className="flex-1 bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
