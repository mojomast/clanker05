#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import { initCommand } from './commands/init.js';
import { validateCommand } from './commands/validate.js';
import { scanCommand } from './commands/scan.js';

const program = new Command();

program
  .name('contextforge')
  .alias('ctx')
  .description('CLI tool for validating AI context configurations')
  .version('1.0.0', '-v, --version', 'output the current version')
  .helpOption('-h, --help', 'display help for command');

program
  .command('init')
  .description('Initialize ContextForge configuration')
  .option('-y, --yes', 'skip prompts and use defaults')
  .action(initCommand);

program
  .command('validate')
  .description('Validate context file')
  .argument('[file]', 'context file to validate', 'context.md')
  .option('-f, --fix', 'automatically fix issues where possible')
  .option('--strict', 'treat warnings as errors')
  .action(validateCommand);

program
  .command('scan')
  .description('Scan context file for sensitive patterns')
  .argument('[file]', 'context file to scan', 'context.md')
  .option('-o, --output <format>', 'output format (text|json)', 'text')
  .action(scanCommand);

program.on('command:*', () => {
  console.error(chalk.red(`Invalid command: ${program.args.join(' ')}`));
  console.log(chalk.gray(`See --help for available commands`));
  process.exit(1);
});

program.parse();
