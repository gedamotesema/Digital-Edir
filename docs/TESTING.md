# Edir Platform - Testing Guide

## Overview

This project uses a comprehensive testing strategy with three levels:
1. **Unit Tests** - Test individual functions, classes, and components
2. **Integration Tests** - Test API endpoints and service interactions
3. **E2E Tests** - Test complete user flows in a real browser

---

## Testing Stack

### Backend
- **Jest** - Test runner and assertion library
- **Supertest** - HTTP assertions for API testing
- **MongoDB Memory Server** - In-memory database for tests
- **ts-jest** - TypeScript support for Jest

### Frontend
- **Vitest** - Fast unit test runner (Vite-native)
- **Testing Library** - Component testing utilities
  - `@testing-library/react` - React component testing
  - `@testing-library/jest-dom` - DOM assertions
  - `@testing-library/user-event` - User interaction simulation
- **Playwright** - End-to-end browser testing

---

## Project Structure

```
edirapp/
├── backend/
│   ├── tests/
│   │   ├── setup.ts              # Jest setup and configuration
│   │   ├── types.d.ts            # Global test type declarations
│   │   ├── unit/                 # Unit tests
│   │   │   ├── domain/           # Domain entity tests
│   │   │   │   ├── Member.test.ts
│   │   │   │   └── FuneralCase.test.ts
│   │   │   └── services/         # Service layer tests
│   │   │       ├── MemberService.test.ts
│   │   │       ├── FuneralCaseService.test.ts
│   │   │       └── AuthService.test.ts
│   │   ├── integration/          # API integration tests
│   │   │   └── api/
│   │   │       ├── auth.api.test.ts
│   │   │       └── members.api.test.ts
│   │   └── e2e/                  # End-to-end tests
│   └── jest.config.cjs           # Jest configuration
│
├── frontend/
│   ├── tests/
│   │   ├── setup.ts              # Vitest setup
│   │   ├── unit/                 # Unit tests
│   │   │   └── components/
│   │   │       ├── Button.test.tsx
│   │   │       └── Input.test.tsx
│   │   └── e2e/                  # Playwright E2E tests
│   │       ├── auth.spec.ts
│   │       ├── members.spec.ts
│   │       └── funeral-cases.spec.ts
│   ├── vitest.config.ts          # Vitest configuration
│   └── playwright.config.ts      # Playwright configuration
│
└── docs/
    └── TESTING.md               # This file
```

---

## Running Tests

### Backend Tests

```bash
cd backend

# Run all tests
npm test

# Run unit tests only
npm run test:unit

# Run integration tests only
npm run test:integration

# Run with coverage
npm run test:coverage

# Run in watch mode (for development)
npm run test:watch
```

### Frontend Tests

```bash
cd frontend

# Install test dependencies first
npm install

# Run unit tests
npm test

# Run E2E tests
npm run test:e2e

# Run E2E tests with UI
npm run test:e2e:ui

# Run with coverage
npm run test:coverage

# Run in watch mode
npm run test:watch
```

### All Tests (Root)

```bash
# Run all tests from root
make test

# Run specific backend tests
make test-backend

# Run specific frontend tests
make test-frontend

# Run tests with coverage
make test-coverage
```

---

## Writing Tests

### Backend Unit Test Example

```typescript
// tests/unit/services/MemberService.test.ts
import { MemberService } from '../../../src/services/MemberService.js';
import { Member } from '../../../src/domain/Member.js';

describe('MemberService', () => {
  let memberService: MemberService;
  let mockRepository: any;

  beforeEach(() => {
    mockRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
    };
    memberService = new MemberService(mockRepository);
  });

  it('should create a new member', async () => {
    const memberData = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
    };

    mockRepository.create.mockResolvedValue({
      id: 'new-id',
      ...memberData,
    });

    const result = await memberService.createMember(memberData);

    expect(result).toBeDefined();
    expect(result.firstName).toBe('John');
    expect(mockRepository.create).toHaveBeenCalled();
  });
});
```

### Frontend Unit Test Example

```typescript
// tests/unit/components/Button.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from '../../../src/components/Button';

describe('Button', () => {
  it('should handle click events', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click me</Button>);
    
    fireEvent.click(screen.getByText('Click me'));
    
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
```

### E2E Test Example

```typescript
// tests/e2e/auth.spec.ts
import { test, expect } from '@playwright/test';

test('should login user', async ({ page }) => {
  await page.goto('/login');
  
  await page.fill('[name="email"]', 'user@example.com');
  await page.fill('[name="password"]', 'password123');
  await page.click('button[type="submit"]');
  
  await expect(page).toHaveURL(/.*dashboard/);
});
```

---

## Test Coverage

### Coverage Reports

Coverage reports are generated automatically when running:
- `npm run test:coverage` (both backend and frontend)
- `make test-coverage` (from root)

Reports are available in:
- Backend: `backend/coverage/` (HTML, LCOV, JSON)
- Frontend: `frontend/coverage/` (HTML, LCOV, JSON)

### Coverage Goals

| Layer | Target Coverage |
|-------|----------------|
| Domain Models | 90%+ |
| Services | 80%+ |
| Controllers | 70%+ |
| Components | 70%+ |
| E2E Critical Flows | 100% |

---

## Best Practices

### 1. Test Structure (AAA Pattern)
```typescript
it('should do something', () => {
  // Arrange - Setup
  const input = 'test';
  
  // Act - Execute
  const result = process(input);
  
  // Assert - Verify
  expect(result).toBe('TEST');
});
```

### 2. Test Independence
- Each test should be independent
- Clean up state between tests
- Use `beforeEach` to reset mocks

### 3. Descriptive Test Names
```typescript
// Good
it('should return 404 when member not found', () => {
  // ...
});

// Bad
it('test member', () => {
  // ...
});
```

### 4. Mock External Dependencies
- Database calls
- API requests
- File system operations
- Random values

### 5. Test Edge Cases
- Empty inputs
- Null/undefined values
- Boundary conditions
- Error scenarios

---

## Continuous Integration

Tests run automatically on:
- Every Pull Request (via GitHub Actions)
- Before deployment to staging
- Before deployment to production

See `.github/workflows/ci.yml` for CI configuration.

---

## Troubleshooting

### Common Issues

**1. MongoDB Connection Errors**
```bash
# Solution: Check MongoDB Memory Server
cd backend
npm test -- --testTimeout=30000
```

**2. Port Already in Use**
```bash
# Solution: Kill processes on ports 5000/5173
taskkill /F /IM node.exe
```

**3. Type Errors in Tests**
```bash
# Solution: Rebuild TypeScript
cd backend
npm run build
```

**4. Playwright Browser Not Found**
```bash
# Solution: Install Playwright browsers
cd frontend
npx playwright install
```

---

## Additional Resources

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [Vitest Documentation](https://vitest.dev/guide/)
- [Playwright Documentation](https://playwright.dev/docs/intro)
- [Testing Library Documentation](https://testing-library.com/docs/)

---

## Contact

For questions or issues with testing, contact the development team.
