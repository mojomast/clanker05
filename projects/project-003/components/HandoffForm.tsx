'use client';

import { useState, useEffect } from 'react';

interface Member {
  id: string;
  name: string;
  email?: string;
}

interface HandoffFormProps {
  onSubmit: (data: {
    title: string;
    content: string;
    isBlocking: boolean;
    recipientId?: string;
  }) => Promise<void>;
}

export default function HandoffForm({ onSubmit }: HandoffFormProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isBlocking, setIsBlocking] = useState(false);
  const [recipientId, setRecipientId] = useState<string>('');
  const [members, setMembers] = useState<Member[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetch('/api/members')
      .then(res => res.json())
      .then(data => setMembers(data.members || []))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        content: content.trim(),
        isBlocking,
        recipientId: recipientId || undefined
      });
      setTitle('');
      setContent('');
      setIsBlocking(false);
      setRecipientId('');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Title
        </label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-handoff-500 dark:bg-gray-800 dark:text-white"
          placeholder="Enter handoff title..."
          required
        />
      </div>

      <div>
        <label htmlFor="content" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Content
        </label>
        <textarea
          id="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-handoff-500 min-h-[120px] dark:bg-gray-800 dark:text-white"
          placeholder="Enter handoff details..."
          required
        />
      </div>

      <div className="flex items-center">
        <input
          id="blocking"
          type="checkbox"
          checked={isBlocking}
          onChange={(e) => setIsBlocking(e.target.checked)}
          className="h-4 w-4 text-handoff-600 focus:ring-handoff-500 border-gray-300 rounded"
        />
        <label htmlFor="blocking" className="ml-2 text-sm text-gray-700 dark:text-gray-300">
          Blocking?
        </label>
      </div>

      <div>
        <label htmlFor="recipient" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          For whom?
        </label>
        <select
          id="recipient"
          value={recipientId}
          onChange={(e) => setRecipientId(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-handoff-500 dark:bg-gray-800 dark:text-white"
        >
          <option value="">Select a team member (optional)</option>
          {members.map((member) => (
            <option key={member.id} value={member.id}>
              {member.name}
            </option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-handoff-600 text-white py-2 px-4 rounded-md hover:bg-handoff-700 focus:outline-none focus:ring-2 focus:ring-handoff-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isSubmitting ? 'Submitting...' : 'Submit Handoff'}
      </button>
    </form>
  );
}
