# Git Hooks Configuration

This directory contains Git hooks managed by Husky to ensure code quality and security.

## Available Hooks

### 🔒 Security Hooks

#### `pre-commit`
- **Branch Protection**: Prevents direct commits to `main` and `staging` branches
- **File Size Validation**: Blocks files larger than 5MB
- **Sensitive Data Detection**: Scans for potential secrets/passwords
- **Dependency Security**: Audits package.json changes for vulnerabilities
- **Code Quality**: Runs ESLint, Prettier, and TypeScript checks

#### `post-merge`
- **Dependency Sync**: Auto-installs updated dependencies after merge
- **Security Audit**: Scans new dependencies for vulnerabilities
- **Environment Validation**: Checks for .env template changes
- **Database Migration Detection**: Alerts for Prisma schema/migration changes
- **Secret Scanning**: Checks new files for hardcoded credentials

#### `post-checkout`
- **Branch Environment**: Validates dependencies when switching branches
- **Protected Branch Warning**: Reminds about branch restrictions
- **Environment Sync**: Alerts for .env template differences
- **Database Schema**: Warns about Prisma changes between branches
- **Branch-specific Reminders**: Context-aware tips per branch type

### 📝 Commit Quality Hooks

#### `commit-msg`
- **Conventional Commits**: Validates commit message format
- **Format**: `type(scope): description`
- **Allowed Types**: feat, fix, docs, style, refactor, test, chore, perf, build, ci, security, deps, etc.

#### `prepare-commit-msg`
- **Auto-templates**: Generates commit message templates based on:
  - Branch naming convention (feature/auth → feat(auth):)
  - Changed files (package.json → chore:)
  - Directory structure (app/ → feat(app):)
- **Context Information**: Shows current branch and modified files

#### `pre-push`
- **Build Validation**: Ensures project builds successfully
- **Type Checking**: Runs TypeScript compiler checks
- **Final Quality Gate**: Last validation before code reaches remote

## Hook Workflow

```
📝 Developer commits
    ↓
🔒 pre-commit: Security & Quality checks
    ↓ (if passed)
📋 prepare-commit-msg: Generate template
    ↓
✅ commit-msg: Validate format
    ↓ (commit created)
🔄 post-commit: Generate reports
    ↓
🚀 Developer pushes
    ↓
🏗️ pre-push: Build validation
    ↓ (if passed)
📤 Code pushed to remote
```

## Branch Protection Rules

### 🚫 Blocked Actions
- Direct commits to `main` branch
- Direct commits to `staging` branch  
- Pushing files larger than 5MB
- Commits with potential secrets
- Commits with security vulnerabilities (with warnings)

### ✅ Allowed Workflows
```bash
# ✅ Correct workflow
git checkout develop
git checkout -b feature/new-feature
# ... make changes ...
git commit -m "feat: add new feature"
git push
# Create PR to develop

# ❌ Blocked workflow  
git checkout main
git commit -m "fix: quick fix"  # ← BLOCKED
```

## Security Features

### 🔍 Automated Scans
- **Secrets Detection**: Regex patterns for API keys, passwords, tokens
- **File Size Limits**: Prevents accidentally committing large files
- **Dependency Audit**: npm audit on package.json changes
- **Branch Validation**: Enforces GitFlow methodology

### 🚨 Security Alerts
- Sensitive data patterns in staged changes
- New dependencies with known vulnerabilities  
- Large files that should use Git LFS
- Direct commits to protected branches

## Customization

### Bypass Hooks (Emergency Only)
```bash
# Bypass pre-commit (USE WITH CAUTION)
git commit --no-verify -m "emergency fix"

# Bypass pre-push (USE WITH CAUTION)  
git push --no-verify
```

### Configure Protected Branches
Edit `.husky/pre-commit` and modify:
```bash
PROTECTED_BRANCHES="^(main|staging|production)$"
```

### Adjust File Size Limits
Edit `.husky/pre-commit` and modify:
```bash
# Change 5M to desired size (e.g., 10M, 1M)
large_files=$(git diff --cached --name-only | xargs -I {} find . -name {} -size +5M 2>/dev/null | head -5)
```

### Add Custom Security Patterns
Edit `.husky/pre-commit` and modify:
```bash
sensitive_patterns="(password|secret|key|token|api_key|private_key|credential|your_custom_pattern)"
```

## Troubleshooting

### Common Issues

1. **Hook not running**: Ensure hooks are executable
   ```bash
   chmod +x .husky/*
   ```

2. **False positive security alert**: Review the pattern and either:
   - Move secret to .env file
   - Use `git commit` interactively and choose to continue

3. **Build fails on pre-push**: Fix TypeScript errors or build issues before pushing

4. **Commit message rejected**: Follow conventional commit format:
   ```bash
   git commit -m "feat(scope): description"
   ```

### Getting Help

- Check hook output messages for specific guidance
- Review this README for configuration options
- Use `git commit --no-verify` only for emergency situations
- Consult team lead for security-related questions

## Maintenance

### Update Dependencies
```bash
npm update husky lint-staged @commitlint/cli @commitlint/config-conventional
```

### Test Hooks Locally
```bash
# Test pre-commit
git add . && git commit -m "test: hook validation"

# Test commit message validation
git commit -m "invalid message format"  # Should fail
```