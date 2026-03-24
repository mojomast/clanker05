import { openDB, DBSchema, IDBPDatabase } from 'idb'

export interface Memo {
  id: string
  title: string
  transcript: string
  audioBlob?: Blob
  createdAt: number
  duration: number
}

interface WhisprDB extends DBSchema {
  memos: {
    key: string
    value: Memo
    indexes: { 'by-date': number }
  }
}

let db: IDBPDatabase<WhisprDB> | null = null

export async function initDB(): Promise<void> {
  db = await openDB<WhisprDB>('whispr-db', 1, {
    upgrade(database) {
      const memoStore = database.createObjectStore('memos', { keyPath: 'id' })
      memoStore.createIndex('by-date', 'createdAt')
    },
  })
}

function getDB(): IDBPDatabase<WhisprDB> {
  if (!db) {
    throw new Error('Database not initialized')
  }
  return db
}

export async function addMemo(memo: Memo): Promise<string> {
  const database = getDB()
  await database.put('memos', memo)
  return memo.id
}

export async function getAllMemos(): Promise<Memo[]> {
  const database = getDB()
  return database.getAll('memos')
}

export async function getMemo(id: string): Promise<Memo | undefined> {
  const database = getDB()
  return database.get('memos', id)
}

export async function deleteMemo(id: string): Promise<void> {
  const database = getDB()
  await database.delete('memos', id)
}

export async function updateMemo(id: string, updates: Partial<Memo>): Promise<void> {
  const database = getDB()
  const memo = await database.get('memos', id)
  if (memo) {
    await database.put('memos', { ...memo, ...updates })
  }
}

export async function searchMemos(query: string): Promise<Memo[]> {
  const database = getDB()
  const allMemos = await database.getAll('memos')
  const lowerQuery = query.toLowerCase()
  
  return allMemos.filter(memo => 
    memo.title.toLowerCase().includes(lowerQuery) ||
    memo.transcript.toLowerCase().includes(lowerQuery)
  )
}
