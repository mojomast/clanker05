'use client'

import { useState, useEffect, useCallback } from 'react'
import MarkdownEditor from '@/components/MarkdownEditor'
import PreviewPane from '@/components/PreviewPane'
import Toolbar from '@/components/Toolbar'
import { saveToLocal, loadFromLocal, getSavedDocuments, deleteDocument } from '@/lib/markdown'

const DEFAULT_MARKDOWN = `# Welcome to Markdown Editor

This is a **modern markdown editor** with live preview.

## Features

- 📝 Split-pane editing
- 👁️ Live preview
- 🎨 Syntax highlighting
- 💾 Save documents locally
- 📤 Export to HTML/PDF

## Code Example

\`\`\`javascript
function greet(name) {
  return \`Hello, \${name}!\`;
}

console.log(greet('World'));
\`\`\`

## Lists

### Unordered List
- First item
- Second item
- Third item

### Ordered List
1. Step one
2. Step two
3. Step three

## Blockquote

> "The best way to predict the future is to invent it."
> — Alan Kay

## Table

| Feature | Status |
|---------|--------|
| Editor | ✅ |
| Preview | ✅ |
| Export | ✅ |

---

Happy writing! 🚀
`

export default function Home() {
  const [markdown, setMarkdown] = useState(DEFAULT_MARKDOWN)
  const [currentDoc, setCurrentDoc] = useState<string | null>(null)
  const [savedDocs, setSavedDocs] = useState<string[]>([])
  const [splitRatio, setSplitRatio] = useState(50)

  useEffect(() => {
    const docs = getSavedDocuments()
    setSavedDocs(docs)
  }, [])

  const handleSave = useCallback(() => {
    const name = currentDoc || `document-${Date.now()}`
    saveToLocal(name, markdown)
    setCurrentDoc(name)
    setSavedDocs(getSavedDocuments())
  }, [markdown, currentDoc])

  const handleLoad = useCallback((name: string) => {
    const content = loadFromLocal(name)
    if (content !== null) {
      setMarkdown(content)
      setCurrentDoc(name)
    }
  }, [])

  const handleDelete = useCallback((name: string) => {
    deleteDocument(name)
    setSavedDocs(getSavedDocuments())
    if (currentDoc === name) {
      setCurrentDoc(null)
    }
  }, [currentDoc])

  const handleNew = useCallback(() => {
    setMarkdown('')
    setCurrentDoc(null)
  }, [])

  return (
    <main className="h-screen flex flex-col">
      <Toolbar
        markdown={markdown}
        currentDoc={currentDoc}
        savedDocs={savedDocs}
        onSave={handleSave}
        onLoad={handleLoad}
        onDelete={handleDelete}
        onNew={handleNew}
        splitRatio={splitRatio}
        onSplitRatioChange={setSplitRatio}
      />
      <div className="flex-1 flex overflow-hidden">
        <div style={{ width: `${splitRatio}%` }} className="h-full">
          <MarkdownEditor value={markdown} onChange={setMarkdown} />
        </div>
        <div
          style={{ width: `${100 - splitRatio}%` }}
          className="h-full border-l border-editor-border"
        >
          <PreviewPane markdown={markdown} />
        </div>
      </div>
    </main>
  )
}
