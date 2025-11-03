# Contributing to Open Hook

Thank you for your interest in contributing to Open Hook! This document provides guidelines and information for contributors.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Making Changes](#making-changes)
- [Pull Request Process](#pull-request-process)
- [Code Style](#code-style)
- [Testing](#testing)
- [Documentation](#documentation)

## Code of Conduct

By participating in this project, you agree to abide by our Code of Conduct. Please treat all contributors and users with respect and maintain a welcoming environment for everyone.

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Git
- Cloudflare account (for testing deployments)
- Wrangler CLI

### Areas for Contribution

We welcome contributions in these areas:

- 🐛 **Bug fixes** - Help us squash bugs
- ✨ **New features** - Add functionality that benefits users
- 📚 **Documentation** - Improve docs, add examples, write tutorials
- 🎨 **UI/UX improvements** - Make the interface better
- ⚡ **Performance** - Optimize code and improve speed
- 🧪 **Testing** - Add tests, improve coverage
- 🛠️ **Tooling** - Improve development experience

## Development Setup

1. **Fork and clone the repository**
   ```bash
   git clone https://github.com/bukanbapakbiasa/open-hook.git
   cd open-hook
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up local database**
   ```bash
   npm run db:migrate
   ```

4. **Start development environment**
   ```bash
   # Terminal 1: Start the Workers dev server
   npm run dev

   # Terminal 2: Build frontend in watch mode
   npm run build:frontend -- --watch
   ```

5. **Verify setup**
   - Open http://localhost:8787
   - Create a test webhook
   - Send a test request using curl or Postman

## Making Changes

### Branch Naming

Use descriptive branch names:
- `feature/add-request-filtering`
- `fix/websocket-connection-issues`
- `docs/update-api-documentation`
- `refactor/cleanup-webhook-service`

### Commit Messages

Follow the [Conventional Commits](https://conventionalcommits.org/) specification:

```
type(scope): description

feat(api): add request filtering endpoint
fix(frontend): resolve websocket reconnection issue
docs(readme): update installation instructions
refactor(services): simplify webhook cleanup logic
test(api): add tests for webhook creation
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `style`: Code style changes
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Maintenance tasks

### Making Changes

1. **Create a new branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes**
   - Write clean, readable code
   - Follow existing code style
   - Add comments for complex logic
   - Update documentation if needed

3. **Test your changes**
   ```bash
   npm run type-check
   npm test
   ```

4. **Commit your changes**
   ```bash
   git add .
   git commit -m "feat(scope): description of changes"
   ```

## Pull Request Process

1. **Before submitting**
   - Ensure your code follows the style guide
   - Run all tests and type checks
   - Update documentation if necessary
   - Rebase your branch on the latest main

2. **Create the pull request**
   - Use a clear, descriptive title
   - Fill out the PR template completely
   - Link related issues
   - Add screenshots for UI changes

3. **PR Template**
   ```markdown
   ## Description
   Brief description of changes

   ## Type of Change
   - [ ] Bug fix
   - [ ] New feature
   - [ ] Documentation update
   - [ ] Performance improvement
   - [ ] Other (specify)

   ## Testing
   - [ ] I have tested these changes locally
   - [ ] I have added/updated tests
   - [ ] All tests pass

   ## Checklist
   - [ ] Code follows project style guidelines
   - [ ] Self-review completed
   - [ ] Documentation updated
   - [ ] No breaking changes (or marked as such)
   ```

4. **Review process**
   - Maintainers will review your PR
   - Address feedback promptly
   - Be open to suggestions and changes
   - CI checks must pass

## Code Style

### TypeScript/JavaScript

- Use TypeScript for all new code
- Follow ESLint and Prettier configurations
- Use meaningful variable and function names
- Prefer const over let, avoid var
- Use async/await over promises when possible

```typescript
// Good
const handleWebhookCreation = async (name: string): Promise<Webhook> => {
  const webhook = await webhookService.create(name);
  return webhook;
};

// Avoid
function createWebhook(name) {
  return webhookService.create(name).then(webhook => {
    return webhook;
  });
}
```

### React Components

- Use functional components with hooks
- Props should be typed with interfaces
- Use descriptive component names
- Extract reusable logic into custom hooks

```tsx
interface WebhookCardProps {
  webhook: Webhook;
  onSelect: (id: string) => void;
  isSelected: boolean;
}

export const WebhookCard: React.FC<WebhookCardProps> = ({
  webhook,
  onSelect,
  isSelected
}) => {
  // Component implementation
};
```

### CSS/Styling

- Use Tailwind CSS classes
- Create reusable component classes
- Follow mobile-first responsive design
- Use semantic color names

## Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run specific test file
npm test -- webhook.test.ts
```

### Writing Tests

- Write tests for new features and bug fixes
- Use descriptive test names
- Test both success and error cases
- Mock external dependencies

```typescript
describe('WebhookService', () => {
  it('should create a webhook with valid name', async () => {
    const name = 'Test Webhook';
    const webhook = await webhookService.create(name);
    
    expect(webhook.name).toBe(name);
    expect(webhook.id).toBeDefined();
    expect(webhook.url_path).toBeDefined();
  });
  
  it('should throw error for invalid name', async () => {
    await expect(webhookService.create('')).rejects.toThrow();
  });
});
```

### Manual Testing

Before submitting:

1. Test webhook creation and deletion
2. Verify request capture works correctly
3. Check real-time updates via WebSocket
4. Test on different browsers/devices
5. Verify database operations
6. Test error handling

## Documentation

### Code Documentation

- Document complex functions and classes
- Use JSDoc for public APIs
- Include examples in documentation
- Keep comments up to date

```typescript
/**
 * Creates a new webhook with the specified name
 * @param name - The name for the webhook
 * @returns Promise that resolves to the created webhook
 * @throws {ValidationError} When name is invalid
 * @example
 * ```typescript
 * const webhook = await webhookService.create('My API Webhook');
 * console.log(webhook.url_path); // Generated URL path
 * ```
 */
async create(name: string): Promise<Webhook> {
  // Implementation
}
```

### Documentation Updates

When making changes that affect:
- API endpoints - Update API documentation
- User interface - Update user guide
- Configuration - Update setup instructions
- Dependencies - Update requirements

## Release Process

Maintainers handle releases, but contributors can help by:
- Updating CHANGELOG.md for significant changes
- Suggesting version bump type (patch/minor/major)
- Testing release candidates

## Getting Help

- 💬 **Discussions**: Use GitHub Discussions for questions
- 🐛 **Issues**: Check existing issues before creating new ones
- 📧 **Direct Contact**: Reach out to maintainers for sensitive issues

## Recognition

Contributors are recognized in:
- README.md contributors section
- Release notes for significant contributions
- Special mentions for first-time contributors

Thank you for contributing to Open Hook! 🎉