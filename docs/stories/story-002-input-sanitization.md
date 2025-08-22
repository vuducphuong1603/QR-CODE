# Story 002: Input Sanitization & Security Headers

## Status
Draft

## Story
**As a** security engineer,  
**I want** comprehensive input sanitization and security headers implemented,  
**so that** the application is protected from XSS, injection attacks, and other common web vulnerabilities

## Acceptance Criteria
1. DOMPurify implemented for all user inputs on frontend
2. Zod validation schemas enforced on ALL API endpoints (no unvalidated routes)
3. Security headers configured via Helmet (CSP, HSTS, X-Frame-Options, X-Content-Type-Options)
4. CSRF protection implemented using csurf middleware
5. SQL injection prevention verified through Prisma parameterized queries
6. File upload validation includes content verification, not just extension checking
7. Production rate limiting configured (100 requests per 15 minutes per IP)
8. Error messages sanitized to prevent information leakage
9. All user inputs HTML-encoded before display
10. Security headers achieve A+ rating on securityheaders.com

## Tasks / Subtasks

- [ ] **Backend Security Package Installation** (AC: 3, 4, 7)
  - [ ] Install helmet and configure security headers
  - [ ] Install express-rate-limit for API protection
  - [ ] Install csurf for CSRF token management
  - [ ] Update package.json with exact versions

- [ ] **Frontend Sanitization Setup** (AC: 1, 9)
  - [ ] Install DOMPurify and @types/dompurify
  - [ ] Create sanitization utility module
  - [ ] Audit all user input points in components
  - [ ] Wrap all dynamic content rendering with sanitization

- [ ] **API Endpoint Validation** (AC: 2, 5)
  - [ ] Audit all Express routes for missing validation
  - [ ] Create Zod schemas for each endpoint
  - [ ] Add validation middleware to all routes
  - [ ] Test with malformed requests

- [ ] **Security Headers Configuration** (AC: 3, 10)
  - [ ] Configure Helmet with appropriate CSP policy
  - [ ] Set HSTS with includeSubDomains and preload
  - [ ] Configure X-Frame-Options to DENY
  - [ ] Add X-Content-Type-Options: nosniff
  - [ ] Test headers with online tools

- [ ] **CSRF Protection Implementation** (AC: 4)
  - [ ] Configure csurf middleware in Express
  - [ ] Add CSRF token to all forms
  - [ ] Update API client to include CSRF token
  - [ ] Test CSRF protection with Postman

- [ ] **File Upload Security** (AC: 6)
  - [ ] Implement file content verification using file-type library
  - [ ] Add virus scanning stub (ready for ClamAV integration)
  - [ ] Validate image dimensions and file size
  - [ ] Test with malicious file attempts

- [ ] **Rate Limiting Setup** (AC: 7)
  - [ ] Configure different limits for different endpoints
  - [ ] Implement IP-based limiting for production
  - [ ] Add rate limit headers to responses
  - [ ] Test with load testing tools

- [ ] **Error Message Sanitization** (AC: 8)
  - [ ] Audit all error responses
  - [ ] Create generic error messages for production
  - [ ] Log detailed errors server-side only
  - [ ] Test error responses don't leak stack traces

## Dev Notes

### Security Package Versions
```json
{
  "helmet": "^7.1.0",
  "express-rate-limit": "^7.2.0", 
  "csurf": "^1.11.0",
  "dompurify": "^3.0.0",
  "file-type": "^18.0.0"
}
```

### Helmet Configuration
```typescript
// backend/src/middleware/security.ts
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "blob:"],
    }
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));
```

### Rate Limiting Configuration
```typescript
// Different limits for different operations
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per window
  message: 'Too many authentication attempts'
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100, // 100 requests per window
  standardHeaders: true,
  legacyHeaders: false,
});
```

### Frontend Sanitization Pattern
```typescript
// frontend/src/utils/sanitize.ts
import DOMPurify from 'dompurify';

export const sanitizeHTML = (dirty: string): string => {
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a'],
    ALLOWED_ATTR: ['href']
  });
};

// Usage in components
<div dangerouslySetInnerHTML={{ __html: sanitizeHTML(userContent) }} />
```

### File Structure Impact
- backend/src/middleware/security.ts (NEW)
- backend/src/middleware/validation.ts (UPDATE)
- backend/src/schemas/*.schema.ts (NEW for each route)
- frontend/src/utils/sanitize.ts (NEW)
- frontend/src/hooks/useCSRF.ts (NEW)

### Testing Requirements
- **Security Scanner:** Run OWASP ZAP against all endpoints
- **XSS Testing:** Test with XSS payloads from OWASP
- **SQL Injection:** Test with SQLMap tool
- **CSRF Testing:** Verify token requirement on state-changing operations
- **Rate Limiting:** Use Apache Bench (ab) to verify limits
- **File Upload:** Test with EICAR test file and polyglot files

### Testing

#### Test Standards from Architecture
- Use Vitest for unit testing
- Place tests in `__tests__` directories next to source files
- Achieve minimum 80% coverage for security modules
- Include security-specific test cases

#### Required Test Files
```
backend/src/middleware/__tests__/security.test.ts
backend/src/middleware/__tests__/validation.test.ts
frontend/src/utils/__tests__/sanitize.test.ts
e2e/security.spec.ts (Playwright security tests)
```

#### Security Test Scenarios
1. XSS payload injection in all input fields
2. SQL injection attempts in search/filter parameters
3. CSRF token validation on all POST/PUT/DELETE
4. Rate limit enforcement verification
5. File upload with malicious content
6. Header injection attempts
7. Path traversal attempts in file operations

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