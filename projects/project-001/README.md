# ContextForge CLI

[![npm version](https://badge.fury.io/js/@contextforge/cli.svg)](https://badge.fury.io/js/@contextforge/cli)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A CLI tool for building and validating AI context configurations (.cursorrules, CLAUDE.md, AGENTS.md). Part of the emerging "context engineering" discipline for optimizing AI assistant behavior.

## Features

- **Multi-format support**: Validates .cursorrules, CLAUDE.md, AGENTS.md, and custom context files
- **Security scanning**: Detects API keys, tokens, and secrets before they leak into AI context
- **Validation rules**: Checks for MCP compliance, file size, valid paths, specificity, and conflicts
- **Template generation**: Built-in templates for common project types

## Installation

```bash
npm install -g @contextforge/cli
```

Or use directly with npx:

```bash
npx @contextforge/cli --help
```

## Quick Start

```bash
# Initialize a new context configuration
ctx init

# Validate a context file
ctx validate CLAUDE.md

# Scan for sensitive patterns
ctx scan context.md

# Run with strict mode (warnings become errors)
ctx validate CLAUDE.md --strict
```

## Commands

### `ctx init`

Initialize ContextForge configuration with an interactive wizard.

```bash
ctx init              # Interactive mode
ctx init --yes        # Use defaults
```

Creates:
- `.contextforge/config.yaml` - Configuration file
- `context.md` - Starter context file

### `ctx validate [file]`

Validate a context file for syntax, structure, and best practices.

```bash
ctx validate                    # Validate default context.md
ctx validate CLAUDE.md          # Validate specific file
ctx validate --strict           # Treat warnings as errors
ctx validate --fix              # Auto-fix issues (coming soon)
```

Validation checks:
- Markdown/YAML syntax
- Unclosed code blocks
- Missing sections
- File length recommendations

### `ctx scan [file]`

Scan context files for sensitive patterns (API keys, tokens, secrets).

```bash
ctx scan context.md             # Scan single file
ctx scan --json                 # Output as JSON
```

Detects:
- OpenAI API keys (`sk-*`)
- Stripe keys (`sk_live_*`)
- GitHub tokens (`ghp_*`, `gho_*`, etc.)
- AWS keys (`AKIA*`)
- JWT tokens
- Generic secrets

## Configuration

`.contextforge/config.yaml`:

```yaml
project:
  name: my-project
  type: web-app

assistant:
  type: claude  # claude | cursor | copilot | universal

validation:
  strict: false
  rules:
    - mcp-compliance
    - file-size
    - valid-paths
    - no-secrets
    - specificity
    - conflict

templates:
  default: claude-basic
```

## Development

```bash
git clone https://github.com/contextforge/cli
cd cli
npm install
npm run build
npm test
```

## Roadmap

- [ ] Auto-fix for validation issues
- [ ] MCP server integration
- [ ] Team sync (paid tier)
- [ ] Template marketplace
- [ ] VS Code extension
- [ ] GitHub Action

## License

MIT © ContextForge
