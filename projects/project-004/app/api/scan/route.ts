import { NextRequest, NextResponse } from 'next/server';
import {
  fetchContent,
  parseMarkdown,
  extractLinks,
  extractCodeBlocks,
  extractHeadings,
} from '@/lib/scanner';
import { createDefaultRules } from '@/lib/rules';
import type { ScanResult, RuleContext, HealthScore } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url, content: inputContent } = body;

    if (!url && !inputContent) {
      return NextResponse.json(
        { error: 'Either url or content is required' },
        { status: 400 }
      );
    }

    let content: string;
    let lastModified: Date | undefined;

    if (url) {
      try {
        content = await fetchContent(url);
      } catch (error) {
        return NextResponse.json(
          { error: `Failed to fetch URL: ${error instanceof Error ? error.message : 'Unknown error'}` },
          { status: 400 }
        );
      }
    } else {
      content = inputContent;
    }

    const document = parseMarkdown(content);
    const links = extractLinks(document.content);
    const codeBlocks = extractCodeBlocks(document.content);
    const headings = extractHeadings(document.content);

    const rules = createDefaultRules();

    const context: RuleContext = {
      document,
      links,
      codeBlocks,
      headings,
      url,
      lastModified,
    };

    const ruleResults = await Promise.all(
      rules.map(rule => rule.check(context))
    );

    const allIssues = ruleResults.flatMap(r => r.issues);

    const healthScore: HealthScore = {
      overall: 0,
      breakdown: {
        freshness: 100,
        links: 100,
        structure: 100,
        code: 100,
        completeness: 100,
      },
    };

    const scoreMap: Record<string, keyof HealthScore['breakdown']> = {
      'stale-doc': 'freshness',
      'broken-links': 'links',
      'missing-sections': 'structure',
      'code-examples': 'code',
      'toc': 'completeness',
    };

    rules.forEach((rule, index) => {
      const breakdownKey = scoreMap[rule.id];
      if (breakdownKey) {
        healthScore.breakdown[breakdownKey] = ruleResults[index].score;
      }
    });

    const breakdownValues = Object.values(healthScore.breakdown);
    healthScore.overall = Math.round(
      breakdownValues.reduce((a, b) => a + b, 0) / breakdownValues.length
    );

    const result: ScanResult = {
      url,
      content: inputContent,
      healthScore,
      issues: allIssues,
      metadata: {
        scannedAt: new Date().toISOString(),
        lastModified: lastModified?.toISOString(),
        wordCount: countWords(document.content),
        sectionCount: headings.length,
        linkCount: links.length,
        codeBlockCount: codeBlocks.length,
      },
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error('Scan error:', error);
    return NextResponse.json(
      { error: 'Internal server error during scan' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    name: 'DocPulse Scanner API',
    version: '1.0.0',
    endpoints: {
      'POST /api/scan': {
        description: 'Scan documentation for health issues',
        body: {
          url: 'string (optional) - URL to fetch and scan',
          content: 'string (optional) - Markdown content to scan directly',
        },
      },
    },
    rules: [
      { id: 'stale-doc', name: 'Stale Documentation' },
      { id: 'broken-links', name: 'Broken Links' },
      { id: 'missing-sections', name: 'Missing Sections' },
      { id: 'code-examples', name: 'Code Examples' },
      { id: 'toc', name: 'Table of Contents' },
    ],
  });
}

function countWords(content: string): number {
  const text = content
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`[^`]+`/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[#*_~>`-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!text) return 0;
  return text.split(/\s+/).filter(Boolean).length;
}
