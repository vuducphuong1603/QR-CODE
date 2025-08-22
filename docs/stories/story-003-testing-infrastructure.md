# Story 003: Testing Infrastructure Setup

## Status
Draft

## Story
**As a** developer,  
**I want** comprehensive testing infrastructure configured,  
**So that** we can ensure code quality, catch bugs early, and maintain reliable test coverage across the entire codebase

## Acceptance Criteria
1. Vitest configured for both backend and frontend unit testing
2. Supertest configured for API integration testing
3. Playwright installed and configured for E2E testing
4. Test database separate from development database
5. Code coverage reporting with nyc/c8 configured
6. Coverage threshold enforcement at 60% minimum
7. Pre-commit hooks running tests before commits
8. CI pipeline executes all test suites automatically
9. Test fixtures and factories for common data
10. Mock implementations for external services

## Tasks / Subtasks

- [ ] **Backend Testing Setup** (AC: 1, 2, 4)
  - [ ] Install vitest and @vitest/ui for backend
  - [ ] Install supertest for API testing
  - [ ] Configure test database with migrations
  - [ ] Create test environment variables
  - [ ] Setup database cleanup between tests

- [ ] **Frontend Testing Setup** (AC: 1)
  - [ ] Configure vitest for React/TypeScript
  - [ ] Install @testing-library/react and utilities
  - [ ] Setup jsdom environment
  - [ ] Configure module mocking for assets
  - [ ] Create test setup file

- [ ] **E2E Testing Framework** (AC: 3)
  - [ ] Install Playwright and browsers
  - [ ] Create E2E test configuration
  - [ ] Setup test data seeding scripts
  - [ ] Configure screenshot/video on failure
  - [ ] Create basic smoke test suite

- [ ] **Coverage Configuration** (AC: 5, 6)
  - [ ] Install and configure nyc/c8
  - [ ] Setup coverage reporters (text, html, lcov)
  - [ ] Configure coverage thresholds in package.json
  - [ ] Add coverage badges to README
  - [ ] Create coverage ignore patterns

- [ ] **Test Utilities Creation** (AC: 9, 10)
  - [ ] Create factory functions for test data
  - [ ] Build authentication test helpers
  - [ ] Create API request helpers
  - [ ] Mock external services (QR generation, file upload)
  - [ ] Setup test user creation utilities

- [ ] **Git Hooks Setup** (AC: 7)
  - [ ] Install husky for git hooks
  - [ ] Configure pre-commit hook for tests
  - [ ] Add lint-staged for targeted testing
  - [ ] Setup commit message validation
  - [ ] Create pre-push hook for full test suite

- [ ] **CI Integration** (AC: 8)
  - [ ] Create test job in CI workflow
  - [ ] Configure test matrix for different Node versions
  - [ ] Setup parallel test execution
  - [ ] Add coverage upload to codecov/coveralls
  - [ ] Configure test result reporting

- [ ] **Documentation** (AC: All)
  - [ ] Write testing guidelines document
  - [ ] Create test naming conventions
  - [ ] Document test data setup procedures
  - [ ] Add testing section to README
  - [ ] Create troubleshooting guide

## Dev Notes

### Testing Stack
```json
{
  "vitest": "^1.6.0",
  "@vitest/ui": "^1.6.0",
  "@testing-library/react": "^14.0.0",
  "@testing-library/jest-dom": "^6.1.0",
  "@testing-library/user-event": "^14.5.0",
  "@playwright/test": "^1.40.0",
  "supertest": "^6.3.0",
  "c8": "^8.0.0",
  "husky": "^8.0.0",
  "lint-staged": "^15.0.0"
}
```

### Backend Test Configuration
```typescript
// vitest.config.backend.ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    setupFiles: ['./src/test/setup.ts'],
    coverage: {
      provider: 'c8',
      reporter: ['text', 'html', 'lcov'],
      exclude: ['**/node_modules/**', '**/dist/**'],
      thresholds: {
        branches: 60,
        functions: 60,
        lines: 60,
        statements: 60
      }
    }
  }
});
```

### Frontend Test Configuration
```typescript
// vitest.config.frontend.ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: true
  }
});
```

### Test Database Setup
```typescript
// backend/src/test/setup.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

beforeAll(async () => {
  // Run migrations on test database
  await prisma.$executeRaw`DELETE FROM Product`;
  await prisma.$executeRaw`DELETE FROM User`;
});

afterAll(async () => {
  await prisma.$disconnect();
});

beforeEach(async () => {
  // Clean database between tests
  await prisma.product.deleteMany();
  await prisma.user.deleteMany();
});
```

### Test Utilities Example
```typescript
// backend/src/test/factories/user.factory.ts
export const createTestUser = async (overrides = {}) => {
  const defaultUser = {
    email: 'test@example.com',
    password: 'hashedPassword123',
    role: 'USER'
  };
  
  return await prisma.user.create({
    data: { ...defaultUser, ...overrides }
  });
};

// backend/src/test/helpers/auth.helper.ts
export const authenticatedRequest = (app) => {
  const token = generateTestToken();
  return supertest(app)
    .set('Authorization', `Bearer ${token}`);
};
```

### Pre-commit Hook Configuration
```json
// package.json
{
  "husky": {
    "hooks": {
      "pre-commit": "lint-staged"
    }
  },
  "lint-staged": {
    "*.{ts,tsx}": [
      "eslint --fix",
      "vitest related --run"
    ]
  }
}
```

### CI Test Configuration
```yaml
# .github/workflows/test.yml
name: Test Suite
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node-version: [18.x, 20.x]
    
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: ${{ matrix.node-version }}
      
      - run: npm ci
      - run: npm run test:unit
      - run: npm run test:integration
      - run: npm run test:e2e
      
      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          files: ./coverage/lcov.info
```

### Testing Requirements

#### Test File Organization
```
backend/
  src/
    routes/
      __tests__/
        products.test.ts
        auth.test.ts
    services/
      __tests__/
        qrCodeService.test.ts
    middleware/
      __tests__/
        auth.test.ts
        
frontend/
  src/
    components/
      __tests__/
        Scanner.test.tsx
    pages/
      __tests__/
        Products.test.tsx
        
e2e/
  auth.spec.ts
  products.spec.ts
  scanner.spec.ts
```

#### Test Naming Conventions
- Unit tests: `describe('ComponentName')` with `it('should...')`
- Integration tests: `describe('API: /endpoint')`
- E2E tests: `test('User can complete flow')`

#### Coverage Requirements
- Sprint 0: 60% minimum on security code
- Sprint 1: 70% overall coverage
- Sprint 2: 80% target coverage
- Critical paths: 95% coverage required

## Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2025-08-22 | v1.0 | Initial story creation for Sprint 0 | Bob (SM) |

## Dev Agent Record
*To be populated during implementation*

### Agent Model Used
*TBD*

### Debug Log References
*TBD*

### Completion Notes List
*TBD*

### File List
*TBD*

## QA Results
*To be populated after QA review*