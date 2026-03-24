export type Severity = 'error' | 'warning' | 'info';

export interface Issue {
  id: string;
  rule: string;
  severity: Severity;
  message: string;
  line?: number;
  column?: number;
  suggestion?: string;
}

export interface HealthScore {
  overall: number;
  breakdown: {
    freshness: number;
    links: number;
    structure: number;
    code: number;
    completeness: number;
  };
}

export interface ScanResult {
  url?: string;
  content?: string;
  healthScore: HealthScore;
  issues: Issue[];
  metadata: {
    scannedAt: string;
    lastModified?: string;
    wordCount: number;
    sectionCount: number;
    linkCount: number;
    codeBlockCount: number;
  };
}

export interface ParsedDocument {
  frontmatter: Record<string, unknown>;
  content: string;
  raw: string;
}

export interface Link {
  url: string;
  text: string;
  line: number;
  isInternal: boolean;
}

export interface CodeBlock {
  language: string;
  code: string;
  line: number;
}

export interface Heading {
  level: number;
  text: string;
  line: number;
  id?: string;
}

export interface RuleContext {
  document: ParsedDocument;
  links: Link[];
  codeBlocks: CodeBlock[];
  headings: Heading[];
  url?: string;
  lastModified?: Date;
}

export interface RuleResult {
  issues: Issue[];
  score: number;
}

export interface Rule {
  id: string;
  name: string;
  description: string;
  check(context: RuleContext): Promise<RuleResult>;
}
