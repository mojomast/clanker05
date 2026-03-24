import matter from 'gray-matter';
import type { ParsedDocument, Link, CodeBlock, Heading } from './types';

export async function fetchContent(url: string): Promise<string> {
  const response = await fetch(url, {
    headers: {
      'Accept': 'text/markdown, text/plain, text/html, */*',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch: ${response.status} ${response.statusText}`);
  }

  return response.text();
}

export function parseMarkdown(content: string): ParsedDocument {
  const { data, content: body } = matter(content);

  return {
    frontmatter: data,
    content: body,
    raw: content,
  };
}

export function extractLinks(content: string): Link[] {
  const links: Link[] = [];
  const lines = content.split('\n');
  const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;

  lines.forEach((line, lineIndex) => {
    let match;
    const regex = new RegExp(linkRegex.source, 'g');
    while ((match = regex.exec(line)) !== null) {
      const url = match[2];
      links.push({
        text: match[1],
        url,
        line: lineIndex + 1,
        isInternal: url.startsWith('/') || url.startsWith('#') || url.startsWith('./'),
      });
    }
  });

  return links;
}

export function extractCodeBlocks(content: string): CodeBlock[] {
  const codeBlocks: CodeBlock[] = [];
  const lines = content.split('\n');
  const codeBlockRegex = /^```(\w*)\s*$/;

  let inCodeBlock = false;
  let currentBlock: { language: string; lines: string[]; startLine: number } | null = null;

  lines.forEach((line, lineIndex) => {
    if (!inCodeBlock) {
      const match = line.match(codeBlockRegex);
      if (match) {
        inCodeBlock = true;
        currentBlock = {
          language: match[1] || '',
          lines: [],
          startLine: lineIndex + 1,
        };
      }
    } else {
      if (line.trim() === '```') {
        if (currentBlock) {
          codeBlocks.push({
            language: currentBlock.language,
            code: currentBlock.lines.join('\n'),
            line: currentBlock.startLine,
          });
        }
        inCodeBlock = false;
        currentBlock = null;
      } else if (currentBlock) {
        currentBlock.lines.push(line);
      }
    }
  });

  return codeBlocks;
}

export function extractHeadings(content: string): Heading[] {
  const headings: Heading[] = [];
  const lines = content.split('\n');
  const headingRegex = /^(#{1,6})\s+(.+)$/;

  lines.forEach((line, lineIndex) => {
    const match = line.match(headingRegex);
    if (match) {
      const level = match[1].length;
      const text = match[2].trim();
      const id = text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

      headings.push({
        level,
        text,
        line: lineIndex + 1,
        id,
      });
    }
  });

  return headings;
}

export async function checkLink(url: string): Promise<{ valid: boolean; status?: number; error?: string }> {
  try {
    if (url.startsWith('#') || url.startsWith('mailto:') || url.startsWith('tel:')) {
      return { valid: true };
    }

    const response = await fetch(url, {
      method: 'HEAD',
      signal: AbortSignal.timeout(5000),
    });

    return {
      valid: response.ok,
      status: response.status,
    };
  } catch (error) {
    return {
      valid: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
