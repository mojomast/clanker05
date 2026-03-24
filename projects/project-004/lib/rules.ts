import type { Rule, RuleContext, RuleResult, Issue } from './types';
import { checkLink } from './scanner';

export class StaleDocRule implements Rule {
  id = 'stale-doc';
  name = 'Stale Documentation';
  description = 'Checks if documentation is outdated based on lastModified date';

  private maxAgeDays: number;

  constructor(maxAgeDays = 90) {
    this.maxAgeDays = maxAgeDays;
  }

  async check(context: RuleContext): Promise<RuleResult> {
    const issues: Issue[] = [];
    let score = 100;

    const lastModified = context.document.frontmatter.lastModified as string | undefined ||
                        context.document.frontmatter.date as string | undefined ||
                        context.document.frontmatter.updated as string | undefined;

    if (!lastModified) {
      issues.push({
        id: `${this.id}-missing-date`,
        rule: this.id,
        severity: 'warning',
        message: 'No lastModified date found in frontmatter',
        suggestion: 'Add a lastModified field to track document freshness',
      });
      score -= 20;
    } else {
      const modifiedDate = new Date(lastModified);
      const now = new Date();
      const ageDays = Math.floor((now.getTime() - modifiedDate.getTime()) / (1000 * 60 * 60 * 24));

      if (ageDays > this.maxAgeDays) {
        const severity = ageDays > this.maxAgeDays * 2 ? 'error' : 'warning';
        issues.push({
          id: `${this.id}-outdated`,
          rule: this.id,
          severity,
          message: `Document is ${ageDays} days old (max: ${this.maxAgeDays})`,
          suggestion: 'Review and update the documentation',
        });
        score -= Math.min(50, Math.floor(ageDays / this.maxAgeDays) * 10);
      }
    }

    return { issues, score: Math.max(0, score) };
  }
}

export class BrokenLinksRule implements Rule {
  id = 'broken-links';
  name = 'Broken Links';
  description = 'Checks for broken or invalid links';

  private checkExternal: boolean;

  constructor(checkExternal = true) {
    this.checkExternal = checkExternal;
  }

  async check(context: RuleContext): Promise<RuleResult> {
    const issues: Issue[] = [];
    let score = 100;

    const externalLinks = context.links.filter(l => !l.isInternal);

    if (externalLinks.length === 0) {
      return { issues, score };
    }

    const linkChecks = await Promise.all(
      (this.checkExternal ? externalLinks : []).map(async (link) => {
        const result = await checkLink(link.url);
        return { link, ...result };
      })
    );

    let brokenCount = 0;
    for (const check of linkChecks) {
      if (!check.valid) {
        brokenCount++;
        issues.push({
          id: `${this.id}-broken-${check.link.url}`,
          rule: this.id,
          severity: 'error',
          message: `Broken link: ${check.link.url}`,
          line: check.link.line,
          suggestion: check.error || `Status: ${check.status}`,
        });
      }
    }

    if (externalLinks.length > 0) {
      score = Math.max(0, 100 - (brokenCount / externalLinks.length) * 100);
    }

    return { issues, score };
  }
}

export class MissingSectionsRule implements Rule {
  id = 'missing-sections';
  name = 'Missing Sections';
  description = 'Checks for required documentation sections';

  private requiredSections: string[];

  constructor(requiredSections: string[] = ['Introduction', 'Getting Started', 'Usage', 'API']) {
    this.requiredSections = requiredSections;
  }

  async check(context: RuleContext): Promise<RuleResult> {
    const issues: Issue[] = [];
    let score = 100;

    const headingTexts = context.headings.map(h => h.text.toLowerCase());
    const requiredLower = this.requiredSections.map(s => s.toLowerCase());

    const missingSections = requiredLower.filter(
      required => !headingTexts.some(heading =>
        heading.includes(required) || required.includes(heading)
      )
    );

    for (const missing of missingSections) {
      issues.push({
        id: `${this.id}-missing-${missing.replace(/\s+/g, '-')}`,
        rule: this.id,
        severity: 'warning',
        message: `Missing recommended section: "${missing}"`,
        suggestion: `Add a "${missing}" section to improve documentation structure`,
      });
    }

    if (this.requiredSections.length > 0) {
      score = ((this.requiredSections.length - missingSections.length) / this.requiredSections.length) * 100;
    }

    return { issues, score: Math.max(0, score) };
  }
}

export class CodeExampleRule implements Rule {
  id = 'code-examples';
  name = 'Code Examples';
  description = 'Verifies code examples are present and valid';

  private minCodeBlocks: number;
  private requiredLanguages: string[];

  constructor(minCodeBlocks = 1, requiredLanguages: string[] = []) {
    this.minCodeBlocks = minCodeBlocks;
    this.requiredLanguages = requiredLanguages;
  }

  async check(context: RuleContext): Promise<RuleResult> {
    const issues: Issue[] = [];
    let score = 100;

    if (context.codeBlocks.length === 0) {
      issues.push({
        id: `${this.id}-missing`,
        rule: this.id,
        severity: 'info',
        message: 'No code examples found',
        suggestion: 'Add code examples to improve documentation clarity',
      });
      score -= 30;
    } else if (context.codeBlocks.length < this.minCodeBlocks) {
      issues.push({
        id: `${this.id}-insufficient`,
        rule: this.id,
        severity: 'info',
        message: `Only ${context.codeBlocks.length} code block(s) found (recommended: ${this.minCodeBlocks})`,
        suggestion: 'Consider adding more code examples',
      });
      score -= 10;
    }

    for (const requiredLang of this.requiredLanguages) {
      const hasLanguage = context.codeBlocks.some(
        block => block.language.toLowerCase() === requiredLang.toLowerCase()
      );

      if (!hasLanguage) {
        issues.push({
          id: `${this.id}-missing-lang-${requiredLang}`,
          rule: this.id,
          severity: 'info',
          message: `Missing code example in ${requiredLang}`,
          suggestion: `Add a ${requiredLang} code example`,
        });
        score -= 5;
      }
    }

    for (const block of context.codeBlocks) {
      if (!block.language) {
        issues.push({
          id: `${this.id}-no-lang`,
          rule: this.id,
          severity: 'warning',
          message: 'Code block missing language specification',
          line: block.line,
          suggestion: 'Add a language identifier after the opening ```',
        });
        score -= 5;
      }

      if (block.code.trim().length === 0) {
        issues.push({
          id: `${this.id}-empty`,
          rule: this.id,
          severity: 'warning',
          message: 'Empty code block found',
          line: block.line,
          suggestion: 'Remove empty code blocks or add content',
        });
        score -= 5;
      }
    }

    return { issues, score: Math.max(0, score) };
  }
}

export class TOCRule implements Rule {
  id = 'toc';
  name = 'Table of Contents';
  description = 'Checks for table of contents presence';

  private minHeadings: number;

  constructor(minHeadings = 3) {
    this.minHeadings = minHeadings;
  }

  async check(context: RuleContext): Promise<RuleResult> {
    const issues: Issue[] = [];
    let score = 100;

    const hasTOC = this.detectTOC(context.document.content, context.headings);
    const needsTOC = context.headings.length >= this.minHeadings;

    if (needsTOC && !hasTOC) {
      issues.push({
        id: `${this.id}-missing`,
        rule: this.id,
        severity: 'info',
        message: `No table of contents found (document has ${context.headings.length} headings)`,
        suggestion: 'Add a table of contents for better navigation',
      });
      score -= 20;
    }

    return { issues, score };
  }

  private detectTOC(content: string, headings: { level: number; text: string }[]): boolean {
    const tocPatterns = [
      /##?\s*table of contents/i,
      /##?\s*toc\b/i,
      /\[toc\]/i,
      /<!--\s*toc\s*-->/i,
      /\{\{\s*toc\s*\}\}/,
    ];

    for (const pattern of tocPatterns) {
      if (pattern.test(content)) return true;
    }

    const lines = content.split('\n');
    let consecutiveLinks = 0;

    for (const line of lines) {
      const linkPattern = new RegExp(`\\[[^\\]]+\\]\\([^)]+\\)`, 'g');
      const matches = line.match(linkPattern);

      if (matches && matches.length >= 2) {
        const linkTexts = matches.map(m => {
          const textMatch = m.match(/\[([^\]]+)\]/);
          return textMatch ? textMatch[1].toLowerCase() : '';
        });

        const matchesHeadings = linkTexts.some(text =>
          headings.some(h => h.text.toLowerCase().includes(text))
        );

        if (matchesHeadings) {
          consecutiveLinks++;
          if (consecutiveLinks >= 2) return true;
        }
      } else {
        consecutiveLinks = 0;
      }
    }

    return false;
  }
}

export function createDefaultRules(): Rule[] {
  return [
    new StaleDocRule(),
    new BrokenLinksRule(),
    new MissingSectionsRule(),
    new CodeExampleRule(),
    new TOCRule(),
  ];
}
