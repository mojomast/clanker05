'use client'

import { useMemo } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import rehypeRaw from 'rehype-raw'

interface PreviewPaneProps {
  markdown: string
}

export default function PreviewPane({ markdown }: PreviewPaneProps) {
  const components = useMemo(
    () => ({
      pre: ({ children, ...props }: React.HTMLAttributes<HTMLPreElement>) => (
        <pre {...props}>{children}</pre>
      ),
      code: ({ className, children, ...props }: React.HTMLAttributes<HTMLElement>) => {
        return (
          <code className={className} {...props}>
            {children}
          </code>
        )
      },
    }),
    []
  )

  return (
    <div className="h-full flex flex-col bg-editor-bg">
      <div className="px-3 py-2 bg-editor-sidebar border-b border-editor-border text-xs text-gray-400 uppercase tracking-wide">
        Preview
      </div>
      <div className="flex-1 overflow-auto p-4">
        <div className="markdown-preview max-w-none">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeHighlight, rehypeRaw]}
            components={components}
          >
            {markdown}
          </ReactMarkdown>
        </div>
      </div>
    </div>
  )
}
