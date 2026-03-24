import { select, input } from '@inquirer/prompts';
import chalk from 'chalk';
import { writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import { stringify } from 'yaml';
import { output, success, header } from '../utils/output.js';

interface InitOptions {
  yes?: boolean;
}

interface Config {
  version: string;
  project: {
    type: string;
    name: string;
  };
  ai: {
    assistant: string;
  };
  context: {
    file: string;
    format: string;
  };
}

const PROJECT_TYPES = [
  { value: 'nodejs', name: 'Node.js / TypeScript' },
  { value: 'python', name: 'Python' },
  { value: 'go', name: 'Go' },
  { value: 'rust', name: 'Rust' },
  { value: 'other', name: 'Other' }
];

const AI_ASSISTANTS = [
  { value: 'claude', name: 'Claude' },
  { value: 'cursor', name: 'Cursor' },
  { value: 'copilot', name: 'GitHub Copilot' }
];

function getStarterContext(projectType: string, assistant: string): string {
  const templates: Record<string, string> = {
    claude: `# Project Context

## Overview
Brief description of your project.

## Architecture
- Key components and their responsibilities
- Data flow between modules

## Conventions
- Code style guidelines
- Naming conventions
- File organization

## Dependencies
- Core libraries and their purposes

## Getting Started
\`\`\`bash
npm install
npm run dev
\`\`\`

## Testing
\`\`\`bash
npm test
\`\`\`
`,
    cursor: `# Project Context

> This file provides context for Cursor AI assistant.

## Project Structure
\`\`\`
src/
├── components/
├── services/
├── utils/
└── index.ts
\`\`\`

## Tech Stack
- Language: TypeScript
- Framework: Node.js
- Testing: Jest

## Code Conventions
- Use functional components
- Prefer composition over inheritance
- Write tests for new features

## Commands
- Build: \`npm run build\`
- Test: \`npm test\`
- Lint: \`npm run lint\`
`,
    copilot: `# Project Context for GitHub Copilot

## Project Type
${projectType.toUpperCase()} Application

## Description
[Add your project description here]

## Key Files
- \`src/index.ts\` - Main entry point
- \`src/config.ts\` - Configuration management

## Coding Standards
- Follow existing patterns in the codebase
- Use TypeScript strict mode
- Document public APIs

## Build & Run
\`\`\`bash
npm install
npm run build
npm start
\`\`\`
`
  };

  return templates[assistant] || templates.claude;
}

export async function initCommand(options: InitOptions) {
  header('ContextForge Initializer');

  const cwd = process.cwd();
  const configDir = join(cwd, '.contextforge');

  if (existsSync(configDir)) {
    output.warn('ContextForge already initialized.');
    console.log(chalk.gray(`  Run 'ctx validate' to check your configuration.`));
    return;
  }

  let answers;

  if (options.yes) {
    answers = {
      projectType: 'nodejs',
      assistant: 'claude',
      projectName: cwd.split('/').pop() || 'my-project'
    };
  } else {
    answers = {
      projectType: await select({
        message: 'Select project type:',
        choices: PROJECT_TYPES
      }),
      assistant: await select({
        message: 'Select AI assistant:',
        choices: AI_ASSISTANTS
      }),
      projectName: await input({
        message: 'Project name:',
        default: cwd.split('/').pop() || 'my-project'
      })
    };
  }

  if (!answers.projectType || !answers.assistant) {
    console.log(chalk.gray('Initialization cancelled.'));
    return;
  }

  mkdirSync(configDir, { recursive: true });

  const config: Config = {
    version: '1.0.0',
    project: {
      type: answers.projectType,
      name: answers.projectName
    },
    ai: {
      assistant: answers.assistant
    },
    context: {
      file: 'context.md',
      format: 'markdown'
    }
  };

  const configPath = join(configDir, 'config.yaml');
  writeFileSync(configPath, stringify(config), 'utf-8');

  const contextPath = join(cwd, 'context.md');
  if (!existsSync(contextPath)) {
    const starterContext = getStarterContext(answers.projectType, answers.assistant);
    writeFileSync(contextPath, starterContext, 'utf-8');
    success(`Created starter context file: context.md`);
  }

  success('Initialized ContextForge configuration');
  console.log();
  console.log(chalk.bold('  Next steps:'));
  console.log(chalk.gray('  1. Edit context.md with your project details'));
  console.log(chalk.gray('  2. Run `ctx validate` to check your configuration'));
  console.log(chalk.gray('  3. Run `ctx scan` to check for sensitive data'));
  console.log();
}
