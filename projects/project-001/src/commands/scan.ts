import chalk from 'chalk';
import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';
import { output, success, header } from '../utils/output.js';

interface ScanOptions {
  output?: string;
}

interface Finding {
  line: number;
  type: string;
  pattern: string;
  severity: 'high' | 'medium' | 'low';
}

const SENSITIVE_PATTERNS = [
  {
    type: 'API Key',
    pattern: /(?:api[_-]?key|apikey)\s*[:=]\s*['"]?([a-zA-Z0-9_-]{20,})['"]?/gi,
    severity: 'high' as const
  },
  {
    type: 'AWS Access Key',
    pattern: /(?:A3T[A-Z0-9]|AKIA|AGPA|AIDA|AROA|AIPA|ANPA|ANVA|ASIA)[0-9A-Z]{16}/g,
    severity: 'high' as const
  },
  {
    type: 'AWS Secret Key',
    pattern: /(?:aws[_-]?secret[_-]?key|secret[_-]?access[_-]?key)\s*[:=]\s*['"]?([a-zA-Z0-9/+=]{40})['"]?/gi,
    severity: 'high' as const
  },
  {
    type: 'GitHub Token',
    pattern: /ghp_[a-zA-Z0-9]{36}|github[_-]?token\s*[:=]\s*['"]?([a-zA-Z0-9_-]+)['"]?/gi,
    severity: 'high' as const
  },
  {
    type: 'Bearer Token',
    pattern: /bearer\s+[a-zA-Z0-9._-]+/gi,
    severity: 'high' as const
  },
  {
    type: 'Private Key',
    pattern: /-----BEGIN\s+(?:RSA\s+)?PRIVATE\s+KEY-----/g,
    severity: 'high' as const
  },
  {
    type: 'Password',
    pattern: /(?:password|passwd|pwd)\s*[:=]\s*['"]?([^'"\s]{8,})['"]?/gi,
    severity: 'high' as const
  },
  {
    type: 'Database URL',
    pattern: /(?:mysql|postgres|mongodb|redis):\/\/[^\s]+:[^\s]+@[^\s]+/gi,
    severity: 'medium' as const
  },
  {
    type: 'JWT',
    pattern: /eyJ[a-zA-Z0-9_-]*\.eyJ[a-zA-Z0-9_-]*\.[a-zA-Z0-9_-]*/g,
    severity: 'medium' as const
  },
  {
    type: 'Slack Token',
    pattern: /xox[baprs]-[0-9]{10,13}-[0-9]{10,13}-[a-zA-Z0-9]{24}/g,
    severity: 'high' as const
  },
  {
    type: 'Generic Secret',
    pattern: /(?:secret|token|key)\s*[:=]\s*['"]?([a-zA-Z0-9_-]{16,})['"]?/gi,
    severity: 'medium' as const
  },
  {
    type: 'Email in Code',
    pattern: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
    severity: 'low' as const
  }
];

function scanContent(content: string): Finding[] {
  const findings: Finding[] = [];
  const lines = content.split('\n');

  lines.forEach((lineContent, lineIndex) => {
    SENSITIVE_PATTERNS.forEach(({ type, pattern, severity }) => {
      const regex = new RegExp(pattern.source, pattern.flags);
      let match;

      while ((match = regex.exec(lineContent)) !== null) {
        findings.push({
          line: lineIndex + 1,
          type,
          pattern: match[0].substring(0, 30) + (match[0].length > 30 ? '...' : ''),
          severity
        });
      }
    });
  });

  return findings;
}

function outputJson(findings: Finding[], filePath: string): void {
  const outputData = {
    file: filePath,
    scannedAt: new Date().toISOString(),
    totalFindings: findings.length,
    findings: findings.map(f => ({
      line: f.line,
      type: f.type,
      severity: f.severity,
      snippet: f.pattern
    }))
  };
  console.log(JSON.stringify(outputData, null, 2));
}

export function scanCommand(file: string, options: ScanOptions) {
  header('Security Scan');

  const filePath = resolve(file);

  if (!existsSync(filePath)) {
    output.error(`File not found: ${file}`);
    process.exit(1);
  }

  const content = readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');

  if (options.output === 'json') {
    const findings = scanContent(content);
    outputJson(findings, file);
    return;
  }

  console.log(chalk.gray(`  File: ${file}`));
  console.log(chalk.gray(`  Lines: ${lines.length}`));
  console.log(chalk.gray(`  Patterns: ${SENSITIVE_PATTERNS.length}`));
  console.log();

  const findings = scanContent(content);

  if (findings.length === 0) {
    success('No sensitive patterns detected');
    return;
  }

  const highSeverity = findings.filter(f => f.severity === 'high');
  const mediumSeverity = findings.filter(f => f.severity === 'medium');
  const lowSeverity = findings.filter(f => f.severity === 'low');

  console.log(chalk.bold.red(`  Found ${findings.length} potential issue(s):`));
  console.log();

  highSeverity.forEach(f => {
    console.log(chalk.red(`  ✗ Line ${f.line}: [${f.severity.toUpperCase()}] ${f.type}`));
    console.log(chalk.gray(`    ${f.pattern}`));
  });

  mediumSeverity.forEach(f => {
    console.log(chalk.yellow(`  ⚠ Line ${f.line}: [${f.severity.toUpperCase()}] ${f.type}`));
    console.log(chalk.gray(`    ${f.pattern}`));
  });

  lowSeverity.forEach(f => {
    console.log(chalk.blue(`  ℹ Line ${f.line}: [${f.severity.toUpperCase()}] ${f.type}`));
    console.log(chalk.gray(`    ${f.pattern}`));
  });

  console.log();
  console.log(chalk.bold('  Summary:'));
  console.log(chalk.red(`    High: ${highSeverity.length}`));
  console.log(chalk.yellow(`    Medium: ${mediumSeverity.length}`));
  console.log(chalk.blue(`    Low: ${lowSeverity.length}`));

  if (highSeverity.length > 0) {
    console.log();
    output.error('Critical secrets detected. Review and remove before committing.');
    process.exit(1);
  }
}
