/**
 * Commitlint configuration for conventional commits
 * @see https://commitlint.js.org/#/reference-configuration
 */

module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // Type enum - allowed commit types
    'type-enum': [
      2,
      'always',
      [
        'build',    // Changes that affect the build system or external dependencies
        'ci',       // Changes to CI configuration files and scripts
        'chore',    // Other changes that don't modify src or test files
        'docs',     // Documentation only changes
        'feat',     // A new feature
        'fix',      // A bug fix
        'perf',     // A code change that improves performance
        'refactor', // A code change that neither fixes a bug nor adds a feature
        'revert',   // Reverts a previous commit
        'style',    // Changes that do not affect the meaning of the code
        'test',     // Adding missing tests or correcting existing tests
        'wip',      // Work in progress (for development branches)
        'security', // Security fixes
        'deps',     // Dependency updates
        'config',   // Configuration changes
        'ui',       // UI/UX improvements
        'a11y',     // Accessibility improvements
        'i18n',     // Internationalization and localization
        'api',      // API related changes
        'db',       // Database related changes
        'auth',     // Authentication related changes
        'analytics' // Analytics related changes
      ]
    ],
    
    // Subject case - enforce lowercase
    'subject-case': [2, 'always', 'lower-case'],
    
    // Subject max length
    'subject-max-length': [2, 'always', 100],
    
    // Subject min length
    'subject-min-length': [2, 'always', 3],
    
    // Subject empty - subject cannot be empty
    'subject-empty': [2, 'never'],
    
    // Type empty - type cannot be empty
    'type-empty': [2, 'never'],
    
    // Type case - enforce lowercase
    'type-case': [2, 'always', 'lower-case'],
    
    // Header max length
    'header-max-length': [2, 'always', 120],
    
    // Body leading blank - body must have leading blank line
    'body-leading-blank': [2, 'always'],
    
    // Footer leading blank - footer must have leading blank line
    'footer-leading-blank': [2, 'always'],
    
    // Scope case - enforce kebab-case for scope
    'scope-case': [2, 'always', 'kebab-case'],
    
    // Subject full stop - no trailing period in subject
    'subject-full-stop': [2, 'never', '.'],
    
    // Body max line length
    'body-max-line-length': [2, 'always', 120],
    
    // Footer max line length  
    'footer-max-line-length': [2, 'always', 120]
  },
  
  // Custom prompt configuration
  prompt: {
    settings: {},
    messages: {
      skip: '(press enter to skip)',
      max: 'upper %d chars',
      min: '%d chars at least',
      emptyWarning: 'can not be empty',
      upperLimitWarning: 'over limit',
      lowerLimitWarning: 'below limit'
    },
    questions: {
      type: {
        description: "Select the type of change that you're committing:",
        enum: {
          feat: {
            description: 'A new feature',
            title: 'Features'
          },
          fix: {
            description: 'A bug fix',
            title: 'Bug Fixes'
          },
          docs: {
            description: 'Documentation only changes',
            title: 'Documentation'
          },
          style: {
            description: 'Changes that do not affect the meaning of the code (white-space, formatting, missing semi-colons, etc)',
            title: 'Styles'
          },
          refactor: {
            description: 'A code change that neither fixes a bug nor adds a feature',
            title: 'Code Refactoring'
          },
          test: {
            description: 'Adding missing tests or correcting existing tests',
            title: 'Tests'
          },
          chore: {
            description: 'Other changes that don\'t modify src or test files',
            title: 'Chores'
          }
        }
      },
      scope: {
        description: 'What is the scope of this change (e.g. component or file name)'
      },
      subject: {
        description: 'Write a short, imperative tense description of the change'
      },
      body: {
        description: 'Provide a longer description of the change'
      },
      isBreaking: {
        description: 'Are there any breaking changes?'
      },
      breakingBody: {
        description: 'A BREAKING CHANGE commit requires a body. Please enter a longer description of the commit itself'
      },
      breaking: {
        description: 'Describe the breaking changes'
      },
      isIssueAffected: {
        description: 'Does this change affect any open issues?'
      },
      issuesBody: {
        description: 'If issues are closed, the commit requires a body. Please enter a longer description of the commit itself'
      },
      issues: {
        description: 'Add issue references (e.g. "fix #123", "re #123")'
      }
    }
  }
};