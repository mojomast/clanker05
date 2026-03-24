import chalk from 'chalk';

export const output = {
  success(message: string): void {
    console.log(`${chalk.green('✓')} ${message}`);
  },

  error(message: string): void {
    console.error(`${chalk.red('✗')} ${message}`);
  },

  warn(message: string): void {
    console.log(`${chalk.yellow('⚠')} ${message}`);
  },

  info(message: string): void {
    console.log(`${chalk.blue('ℹ')} ${message}`);
  },
};

export function success(message: string): void {
  console.log(chalk.green('✓'), message);
}

export function warning(message: string): void {
  console.log(chalk.yellow('⚠'), message);
}

export function error(message: string): void {
  console.log(chalk.red('✗'), message);
}

export function info(message: string): void {
  console.log(chalk.blue('ℹ'), message);
}

export function header(title: string): void {
  console.log();
  console.log(chalk.bold.cyan(`  ${title}`));
  console.log(chalk.gray('  ' + '─'.repeat(title.length)));
}

export function line(LineNumber: number, message: string, status: 'success' | 'warning' | 'error'): void {
  const prefix = {
    success: chalk.green('✓'),
    warning: chalk.yellow('⚠'),
    error: chalk.red('✗')
  };
  console.log(`  ${prefix[status]} Line ${LineNumber}: ${message}`);
}
