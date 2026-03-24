import { Memo } from './db'

export interface SearchResult {
  memo: Memo
  score: number
  matches: string[]
}

export function keywordSearch(memos: Memo[], query: string): SearchResult[] {
  const results: SearchResult[] = []
  const queryTerms = query.toLowerCase().split(/\s+/).filter(t => t.length > 0)

  for (const memo of memos) {
    const titleLower = memo.title.toLowerCase()
    const transcriptLower = memo.transcript.toLowerCase()
    let score = 0
    const matches: string[] = []

    for (const term of queryTerms) {
      const inTitle = titleLower.includes(term)
      const inTranscript = transcriptLower.includes(term)
      
      if (inTitle) {
        score += 3
        matches.push(`title: ${term}`)
      }
      if (inTranscript) {
        score += 1
        const count = (transcriptLower.match(new RegExp(term, 'g')) || []).length
        matches.push(`transcript (${count}x): ${term}`)
      }
    }

    if (score > 0) {
      results.push({ memo, score, matches })
    }
  }

  return results.sort((a, b) => b.score - a.score)
}

export function extractKeywords(text: string): string[] {
  const stopWords = new Set([
    'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
    'of', 'with', 'by', 'from', 'is', 'are', 'was', 'were', 'be', 'been',
    'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
    'could', 'should', 'may', 'might', 'must', 'shall', 'can', 'need',
    'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her',
    'us', 'them', 'my', 'your', 'his', 'its', 'our', 'their', 'this',
    'that', 'these', 'those', 'am', 'im', "i'm", 'dont', "don't", 'just',
  ])

  const words = text.toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter(w => w.length > 2 && !stopWords.has(w))

  const frequency: Record<string, number> = {}
  for (const word of words) {
    frequency[word] = (frequency[word] || 0) + 1
  }

  return Object.entries(frequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([word]) => word)
}

export function semanticMatch(memo: Memo, query: string): boolean {
  const keywords = extractKeywords(memo.transcript)
  const queryKeywords = extractKeywords(query)
  
  for (const qk of queryKeywords) {
    for (const mk of keywords) {
      if (qk === mk || mk.includes(qk) || qk.includes(mk)) {
        return true
      }
    }
  }
  
  return false
}
