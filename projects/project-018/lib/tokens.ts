import { encode, decode } from 'gpt-tokenizer'

export function countTokens(text: string): number {
  if (!text) return 0
  return encode(text).length
}

export function getTokenSavings(original: string, compressed: string): {
  originalTokens: number
  compressedTokens: number
  savedTokens: number
  percentageSaved: number
} {
  const originalTokens = countTokens(original)
  const compressedTokens = countTokens(compressed)
  const savedTokens = originalTokens - compressedTokens
  const percentageSaved = originalTokens > 0 
    ? Math.round((savedTokens / originalTokens) * 100) 
    : 0

  return {
    originalTokens,
    compressedTokens,
    savedTokens,
    percentageSaved
  }
}
