# Contributing to SuiKart

Thank you for your interest in contributing to SuiKart! This document provides guidelines and instructions for contributing.

## 🎯 Code of Conduct

- Be respectful and inclusive
- Welcome newcomers and help them get started
- Focus on constructive feedback
- Respect different viewpoints and experiences

## 🚀 Getting Started

1. **Fork the repository** on GitHub
2. **Clone your fork** locally:
   ```bash
   git clone https://github.com/yourusername/suikart.git
   cd suikart
   ```
3. **Install dependencies**:
   ```bash
   npm run install:all
   ```
4. **Set up your development environment** (see README.md)

## 🌿 Branch Naming Convention

- `feature/description` - New features
- `fix/description` - Bug fixes
- `docs/description` - Documentation updates
- `refactor/description` - Code refactoring
- `test/description` - Test additions or modifications

## 📝 Commit Message Format

Follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

**Types:**
- `feat`: A new feature
- `fix`: A bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples:**
```
feat(game): add drift mechanics
fix(multiplayer): resolve race desync issue
docs(readme): update installation instructions
```

## 🧪 Testing Requirements

All contributions must include appropriate tests:

- **Features**: Unit tests + integration tests
- **Bug fixes**: Regression test
- **Refactoring**: Existing tests must pass

Run tests before submitting:
```bash
npm run test
npm run lint
npm run format:check
```

## 📋 Pull Request Process

1. **Create a feature branch** from `main`:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes** and commit with clear messages

3. **Push to your fork**:
   ```bash
   git push origin feature/your-feature-name
   ```

4. **Open a Pull Request** on GitHub with:
   - Clear title and description
   - Reference to related issues
   - Screenshots/videos for UI changes
   - Test results

5. **Address review feedback** promptly

6. **Wait for approval** from maintainers

### PR Checklist

- [ ] Code follows project style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex logic
- [ ] Documentation updated (if needed)
- [ ] Tests added/updated and passing
- [ ] No new warnings or errors
- [ ] Build succeeds locally
- [ ] Linked to related issues

## 🎨 Code Style Guidelines

### TypeScript/JavaScript

- Use TypeScript for all new code
- Follow ESLint and Prettier configurations
- Use meaningful variable names
- Add JSDoc comments for public APIs
- Prefer functional programming patterns

### React/Next.js

- Use functional components with hooks
- Keep components small and focused
- Use TypeScript interfaces for props
- Follow Next.js App Router conventions

### Move (Sui Smart Contracts)

- Follow Sui Move style guide
- Add comprehensive comments
- Write unit tests for all public functions
- Use descriptive function and variable names

## 🐛 Bug Reports

Use the GitHub issue template and include:

- Clear, descriptive title
- Steps to reproduce
- Expected vs actual behavior
- Screenshots/videos
- Environment details (OS, browser, Node version)
- Error messages and logs

## 💡 Feature Requests

Submit feature requests as GitHub issues with:

- Clear use case description
- Expected behavior
- Benefits to users
- Potential implementation approach (optional)

## 🔍 Code Review Guidelines

When reviewing PRs:

- Be constructive and respectful
- Focus on code quality and maintainability
- Test the changes locally
- Check for edge cases
- Verify tests are comprehensive

## 📚 Documentation

- Update relevant documentation with code changes
- Use clear, concise language
- Include code examples where helpful
- Keep API docs in sync with implementation

## 🎓 Learning Resources

- [Sui Documentation](https://docs.sui.io/)
- [Next.js Documentation](https://nextjs.org/docs)
- [Babylon.js Documentation](https://doc.babylonjs.com/)
- [Colyseus Documentation](https://docs.colyseus.io/)

## 📞 Getting Help

- **Discord**: Join our community server
- **GitHub Discussions**: Ask questions or share ideas
- **Issues**: Search existing issues first

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to SuiKart! 🏎️💨
