import * as Diff from 'diff'

export interface DiffLine {
  content: string
  type: 'added' | 'removed' | 'unchanged'
  lineNumber?: number
}

export interface DiffResult {
  lines: DiffLine[]
  additions: number
  deletions: number
  unchanged: number
}

export function computeDiff(original: string, modified: string): DiffResult {
  const changes = Diff.diffLines(original, modified)
  const lines: DiffLine[] = []
  let originalLine = 1
  let modifiedLine = 1
  let additions = 0
  let deletions = 0
  let unchanged = 0

  changes.forEach((change) => {
    const contentLines = change.value.split('\n')
    
    if (change.value.endsWith('\n')) {
      contentLines.pop()
    }

    contentLines.forEach((content) => {
      if (change.added) {
        lines.push({
          content,
          type: 'added',
          lineNumber: modifiedLine++,
        })
        additions++
      } else if (change.removed) {
        lines.push({
          content,
          type: 'removed',
          lineNumber: originalLine++,
        })
        deletions++
      } else {
        lines.push({
          content,
          type: 'unchanged',
          lineNumber: originalLine++,
        })
        modifiedLine++
        unchanged++
      }
    })
  })

  return { lines, additions, deletions, unchanged }
}

export function exportDiff(diff: DiffResult, filename: string): void {
  let content = '=== Diff Export ===\n\n'
  
  diff.lines.forEach((line) => {
    const prefix = line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' '
    content += `${prefix}${line.content}\n`
  })

  content += '\n=== Summary ===\n'
  content += `Additions: ${diff.additions}\n`
  content += `Deletions: ${diff.deletions}\n`
  content += `Unchanged: ${diff.unchanged}\n`

  const blob = new Blob([content], { type: 'text/plain' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function computeWordDiff(original: string, modified: string): DiffLine[] {
  const changes = Diff.diffWords(original, modified)
  const result: DiffLine[] = []

  changes.forEach((change) => {
    if (change.added) {
      result.push({ content: change.value, type: 'added' })
    } else if (change.removed) {
      result.push({ content: change.value, type: 'removed' })
    } else {
      result.push({ content: change.value, type: 'unchanged' })
    }
  })

  return result
}

export function computeCharDiff(original: string, modified: string): DiffLine[] {
  const changes = Diff.diffChars(original, modified)
  const result: DiffLine[] = []

  changes.forEach((change) => {
    if (change.added) {
      result.push({ content: change.value, type: 'added' })
    } else if (change.removed) {
      result.push({ content: change.value, type: 'removed' })
    } else {
      result.push({ content: change.value, type: 'unchanged' })
    }
  })

  return result
}
