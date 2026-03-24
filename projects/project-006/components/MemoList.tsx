'use client'

import { Memo } from '@/lib/db'
import MemoCard from './MemoCard'

interface MemoListProps {
  memos: Memo[]
  onUpdate: () => void
}

export default function MemoList({ memos, onUpdate }: MemoListProps) {
  if (memos.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No memos yet. Start recording!</p>
      </div>
    )
  }

  return (
    <div className="grid gap-4">
      {memos.map((memo) => (
        <MemoCard key={memo.id} memo={memo} onUpdate={onUpdate} />
      ))}
    </div>
  )
}
