import chalk from 'chalk';
import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';
import { parse } from 'yaml';
import { output, success, header, line } from '../utils/output.js';

interface ValidateOptions {
  fix?: boolean;
  strict?: boolean;
}

interface ValidationResult {
  valid: boolean;
  errors: Array<{ line: number; message: string }>;
  warnings: Array<{ line: number; message: string }>;
}

function parseContextFile(filePath: string): { content: string; lines: string[] } {
  const content = readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');
  return { content, lines };
}

function validateMarkdown(lines: string[]): ValidationResult {
  const errors: Array<{ line: number; message: string }> = [];
  const warnings: Array<{ line: number; message: string }> = [];

  if (lines.length === 0) {
    errors.push({ line: 1, message: 'File is empty' });
    return { valid: false, errors, warnings };
  }

  const firstLine = lines[0].trim();
  if (!firstLine.startsWith('# ')) {
    warnings.push({ line: 1, message: 'Missing top-level heading (H1)' });
  }

  const codeBlockRegex = /^```/;
  let inCodeBlock = false;
  let codeBlockStart = 0;

  lines.forEach((line, index) => {
    if (codeBlockRegex.test(line)) {
      if (!inCodeBlock) {
        inCodeBlock = true;
        codeBlockStart = index + 1;
      } else {
        inCodeBlock = false;
      }
    }
  });

  if (inCodeBlock) {
    errors.push({ line: codeBlockStart, message: 'Unclosed code block' });
  }

  if (lines.length < 10) {
    warnings.push({ line: 1, message: 'Context file may be too brief for effective AI assistance' });
  }

  const hasOverview = lines.some(l => /##\s*(overview|description|about)/i.test(l));
  if (!hasOverview) {
    warnings.push({ line: 1, message: 'Consider adding an Overview section' });
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings
  };
}

function validateYaml(content: string): ValidationResult {
  const errors: Array<{ line: number; message: string }> = [];
  const warnings: Array<{ line: number; message: string }> = [];

  try {
    const parsed = parse(content);
    
    if (!parsed || typeof parsed !== 'object') {
      errors.push({ line: 1, message: 'Invalid YAML structure' });
    }
  } catch (e) {
    const yamlError = e as { pos?: number; message?: string };
    const lineNum = yamlError.pos ? content.substring(0, yamlError.pos).split('\n').length : 1;
    errors.push({ line: lineNum, message: yamlError.message || 'YAML parse error' });
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings
  };
}

export function validateCommand(file: string, options: ValidateOptions) {
  header('Context Validation');

  const filePath = resolve(file);

  if (!existsSync(filePath)) {
    output.error(`File not found: ${file}`);
    process.exit(1);
  }

  const ext = file.split('.').pop()?.toLowerCase();
  const { content, lines } = parseContextFile(filePath);

  let result: ValidationResult;

  if (ext === 'yaml' || ext === 'yml') {
    result = validateYaml(content);
  } else {
    result = validateMarkdown(lines);
  }

  console.log(chalk.gray(`  File: ${file}`));
  console.log(chalk.gray(`  Lines: ${lines.length}`));
  console.log();

  if (result.errors.length > 0) {
    result.errors.forEach(e => line(e.line, e.message, 'error'));
  }

  if (result.warnings.length > 0) {
    result.warnings.forEach(w => line(w.line, w.message, 'warning'));
  }

  if (result.errors.length === 0 && result.warnings.length === 0) {
    success('All validation checks passed');
  }

  if (options.fix) {
    console.log(chalk.gray('  --fix flag: Auto-fix not yet implemented'));
  }

  if (options.strict && result.warnings.length > 0) {
    output.error('Validation failed (strict mode)');
    process.exit(1);
  }

  if (!result.valid) {
    output.error('Validation failed');
    process.exit(1);
  }
}
