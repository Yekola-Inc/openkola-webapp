/**
 * Lint-staged configuration
 * Run linting and formatting on staged files before commit
 */

module.exports = {
  // TypeScript and JavaScript files
  '*.{ts,tsx,js,jsx}': [
    'eslint --fix',
    'prettier --write',
    'git add'
  ],
  
  // JSON files
  '*.json': [
    'prettier --write',
    'git add'
  ],
  
  // Markdown files
  '*.md': [
    'prettier --write',
    'git add'
  ],
  
  // CSS and SCSS files
  '*.{css,scss}': [
    'prettier --write',
    'git add'
  ],
  
  // YAML files
  '*.{yml,yaml}': [
    'prettier --write',
    'git add'
  ],
  
  // Package.json - run npm audit on changes
  'package.json': [
    'npm audit --audit-level moderate',
    'prettier --write',
    'git add'
  ],
  
  // TypeScript files - additional type checking
  '*.{ts,tsx}': [
    () => 'tsc --noEmit'
  ],
  
  // Prisma schema
  'prisma/schema.prisma': [
    'npx prisma format',
    'git add'
  ]
};