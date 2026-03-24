'use client';

import { useState, useEffect } from 'react';
import { User, Clock, Mail, Trash2, Edit2, X, Users, Plus } from 'lucide-react';
import AddMemberForm from '@/components/AddMemberForm';
import { TeamMember, TeamMemberWithStatus } from '@/lib/types';
import { getTimezoneLabel, formatTimeInTimezone, isWorkingHours } from '@/lib/timezones';

export default function TeamPage() {
  const [members, setMembers] = useState<TeamMemberWithStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchMembers = async () => {
    try {
      const res = await fetch('/api/team/status');
      const data = await res.json();
      setMembers(data.members || []);
    } catch (error) {
      console.error('Failed to fetch members:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const handleAddMember = async (data: {
    name: string;
    email?: string;
    timezone: string;
    workingHoursStart: string;
    workingHoursEnd: string;
    avatarUrl?: string;
  }) => {
    const res = await fetch('/api/members', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    
    if (res.ok) {
      setShowAddForm(false);
      fetchMembers();
    }
  };

  const handleUpdateMember = async (data: {
    name: string;
    email?: string;
    timezone: string;
    workingHoursStart: string;
    workingHoursEnd: string;
    avatarUrl?: string;
  }) => {
    if (!editingMember) return;
    
    const res = await fetch('/api/members', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: editingMember.id, ...data }),
    });
    
    if (res.ok) {
      setEditingMember(null);
      fetchMembers();
    }
  };

  const handleDeleteMember = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/members?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchMembers();
      }
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-slate-400">Loading team...</div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Team Members</h1>
          <p className="text-slate-400">Manage your team across timezones</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Member
        </button>
      </div>

      {showAddForm && (
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Add New Member</h2>
          <AddMemberForm onSubmit={handleAddMember} onCancel={() => setShowAddForm(false)} />
        </div>
      )}

      {editingMember && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white">Edit Member</h2>
              <button onClick={() => setEditingMember(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <AddMemberForm
              onSubmit={handleUpdateMember}
              onCancel={() => setEditingMember(null)}
              initialData={editingMember}
              submitLabel="Save Changes"
            />
          </div>
        </div>
      )}

      {members.length === 0 ? (
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-12 text-center">
          <Users className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 mb-4">No team members yet</p>
          <button
            onClick={() => setShowAddForm(true)}
            className="text-blue-400 hover:text-blue-300 font-medium"
          >
            Add your first team member
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {members.map((member) => (
            <div
              key={member.id}
              className="bg-slate-800 border border-slate-700 rounded-lg p-4 hover:border-slate-500 transition-colors"
            >
              <div className="flex items-start gap-3">
                <div className="relative">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-lg font-bold text-white overflow-hidden">
                    {member.avatarUrl ? (
                      <img src={member.avatarUrl} alt={member.name} className="w-full h-full object-cover" />
                    ) : (
                      member.name.charAt(0)
                    )}
                  </div>
                  <div
                    className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full border-2 border-slate-800 ${
                      member.isOnline ? 'bg-green-500' : 'bg-slate-500'
                    }`}
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-white truncate">{member.name}</h3>
                    <span
                      className={`text-xs px-2 py-0.5 rounded ${
                        member.isOnline
                          ? 'bg-green-500/20 text-green-400'
                          : 'bg-slate-600/50 text-slate-400'
                      }`}
                    >
                      {member.isOnline ? 'Online' : 'Offline'}
                    </span>
                  </div>
                  <div className="text-sm text-slate-400 mt-1">
                    {member.localTime}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 truncate">{getTimezoneLabel(member.timezone)}</p>
                  {member.email && (
                    <div className="flex items-center gap-1 mt-1 text-xs text-slate-500">
                      <Mail className="w-3 h-3" />
                      <span className="truncate">{member.email}</span>
                    </div>
                  )}
                  <div className="text-xs text-slate-500 mt-1">
                    {member.workingHoursStart} - {member.workingHoursEnd}
                  </div>
                </div>

                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    onClick={() => setEditingMember(member)}
                    className="p-2 text-slate-400 hover:text-blue-400 hover:bg-slate-700 rounded transition-colors"
                    title="Edit"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteMember(member.id)}
                    disabled={deletingId === member.id}
                    className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-700 rounded transition-colors disabled:opacity-50"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
