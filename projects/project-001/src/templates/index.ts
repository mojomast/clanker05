import { stringify } from 'yaml';

interface ConfigOptions {
  name: string;
  description: string;
  includeTests: boolean;
}

export function generateDefaultConfig(options: ConfigOptions): string {
  const config = {
    name: options.name,
    version: '1.0.0',
    description: options.description,
    context: {
      files: [
        {
          path: 'README.md',
          description: 'Project documentation',
        },
        {
          path: 'package.json',
          description: 'Project dependencies and scripts',
        },
      ],
      directories: [
        {
          path: 'src',
          pattern: '**/*.ts',
        },
      ],
    },
  };

  if (options.includeTests) {
    config.context.directories.push({
      path: 'tests',
      pattern: '**/*.test.ts',
    });
  }

  return stringify(config);
}
