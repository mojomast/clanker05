const STORAGE_PREFIX = 'md-doc-'

export function saveToLocal(name: string, content: string): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_PREFIX + name, content)
}

export function loadFromLocal(name: string): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem(STORAGE_PREFIX + name)
}

export function getSavedDocuments(): string[] {
  if (typeof window === 'undefined') return []
  const docs: string[] = []
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (key && key.startsWith(STORAGE_PREFIX)) {
      docs.push(key.replace(STORAGE_PREFIX, ''))
    }
  }
  return docs.sort()
}

export function deleteDocument(name: string): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem(STORAGE_PREFIX + name)
}

export function exportToHtml(markdown: string): void {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Markdown Export</title>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/atom-one-dark.min.css">
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      max-width: 800px;
      margin: 0 auto;
      padding: 2rem;
      line-height: 1.6;
      color: #333;
    }
    h1, h2 { border-bottom: 1px solid #eee; padding-bottom: 0.3em; }
    code { background: #f4f4f4; padding: 0.2em 0.4em; border-radius: 3px; }
    pre { background: #282c34; padding: 1em; border-radius: 6px; overflow-x: auto; }
    pre code { background: none; color: #abb2bf; }
    blockquote { border-left: 4px solid #007acc; margin: 1em 0; padding: 0.5em 1em; background: #f9f9f9; }
    table { border-collapse: collapse; width: 100%; }
    th, td { border: 1px solid #ddd; padding: 0.5em 1em; }
    th { background: #f4f4f4; }
    img { max-width: 100%; }
  </style>
</head>
<body>
  <div id="content"></div>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/marked/12.0.0/marked.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/highlight.min.js"></script>
  <script>
    marked.setOptions({
      highlight: function(code, lang) {
        if (lang && hljs.getLanguage(lang)) {
          return hljs.highlight(code, { language: lang }).value;
        }
        return hljs.highlightAuto(code).value;
      },
      breaks: true,
      gfm: true
    });
    document.getElementById('content').innerHTML = marked.parse(${JSON.stringify(markdown)});
  </script>
</body>
</html>`

  downloadFile(html, 'document.html', 'text/html')
}

export function exportToPdf(markdown: string): void {
  if (typeof window === 'undefined') return

  const html = `
    <html>
    <head>
      <meta charset="UTF-8">
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/github-markdown-css/5.5.0/github-markdown.min.css">
      <style>
        body { padding: 20px; background: #fff; }
        .markdown-body { max-width: 100%; }
        pre { background: #f6f8fa; padding: 1em; border-radius: 6px; overflow-x: auto; }
        code { background: #f6f8fa; padding: 0.2em 0.4em; border-radius: 3px; }
      </style>
    </head>
    <body class="markdown-body">
      <div id="content"></div>
      <script src="https://cdnjs.cloudflare.com/ajax/libs/marked/12.0.0/marked.min.js"></script>
      <script>
        marked.setOptions({ breaks: true, gfm: true });
        document.getElementById('content').innerHTML = marked.parse(${JSON.stringify(markdown)});
      </script>
    </body>
    </html>
  `

  const printWindow = window.open('', '_blank')
  if (printWindow) {
    printWindow.document.write(html)
    printWindow.document.close()
    
    printWindow.onload = () => {
      printWindow.print()
    }
  }
}

function downloadFile(content: string, filename: string, mimeType: string): void {
  if (typeof window === 'undefined') return

  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
