# Story 001: JWT Authentication Implementation

**Epic:** Epic 0 - Security & Infrastructure Foundation  
**Sprint:** Sprint 0 (Week 1)  
**Priority:** P0 - CRITICAL BLOCKER  
**Status:** NOT STARTED  
**Estimate:** 3 days  
**Assigned:** Backend Team + Frontend Team

## User Story

**As a** system administrator  
**I want** JWT-based authentication with role management  
**So that** the system is protected from unauthorized access and we can control who can perform which actions

## Acceptance Criteria

### Backend Requirements
1. ✅ JWT tokens generated with proper claims (user id, email, role, exp)
2. ✅ Refresh token mechanism with 7-day expiration
3. ✅ Access tokens expire after 1 hour
4. ✅ Three roles defined: ADMIN, USER, PUBLIC
5. ✅ Password hashing using bcrypt (min 10 rounds)
6. ✅ Token validation middleware for protected routes
7. ✅ Blacklist mechanism for revoked tokens
8. ✅ Rate limiting on auth endpoints (5 attempts per 15 min)

### API Endpoints
1. ✅ POST /api/auth/register - Create new user account
2. ✅ POST /api/auth/login - Authenticate and receive tokens
3. ✅ POST /api/auth/refresh - Exchange refresh token for new access token
4. ✅ POST /api/auth/logout - Revoke refresh token
5. ✅ GET /api/auth/me - Get current user profile
6. ✅ POST /api/auth/change-password - Update password

### Frontend Requirements
1. ✅ Login page with email/password form
2. ✅ Registration page with validation
3. ✅ Token storage in httpOnly cookies
4. ✅ Automatic token refresh before expiration
5. ✅ Redirect to login on 401 responses
6. ✅ Role-based component rendering
7. ✅ Logout clears tokens and redirects
8. ✅ Protected route wrapper component

## Technical Implementation

### Database Schema Updates

```prisma
model User {
  id        String    @id @default(uuid())
  email     String    @unique
  password  String
  role      UserRole  @default(USER)
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
  
  refreshTokens RefreshToken[]
  products      Product[]
}

model RefreshToken {
  id        String   @id @default(uuid())
  token     String   @unique
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  expiresAt DateTime
  revoked   Boolean  @default(false)
  createdAt DateTime @default(now())
}

enum UserRole {
  ADMIN
  USER
  PUBLIC
}

model Product {
  // ... existing fields
  createdBy   String?
  creator     User?    @relation(fields: [createdBy], references: [id])
}
```

### Backend Implementation Tasks

```typescript
// 1. Install packages
npm install jsonwebtoken bcrypt cookie-parser
npm install --save-dev @types/jsonwebtoken @types/bcrypt @types/cookie-parser

// 2. Create auth service (backend/src/services/authService.ts)
- generateAccessToken(user)
- generateRefreshToken(user)
- validateAccessToken(token)
- validateRefreshToken(token)
- hashPassword(password)
- comparePassword(password, hash)
- createUser(email, password, role)
- blacklistToken(token)

// 3. Create auth middleware (backend/src/middleware/auth.ts)
- authenticate() - Validates JWT token
- authorize(roles) - Checks user role
- refreshTokenMiddleware() - Handles token refresh

// 4. Create auth routes (backend/src/routes/auth.ts)
- Implement all endpoints with validation
- Use Zod schemas for request validation
- Proper error handling with status codes

// 5. Update existing routes
- Add authenticate middleware to all product routes
- Add authorize(['ADMIN', 'USER']) to create/update/delete
- Public scan endpoint remains open
```

### Frontend Implementation Tasks

```typescript
// 1. Install packages
npm install js-cookie axios-auth-refresh
npm install --save-dev @types/js-cookie

// 2. Create auth context (frontend/src/contexts/AuthContext.tsx)
- User state management
- Login/logout methods
- Token refresh logic
- Role checking utilities

// 3. Create auth components
- LoginPage.tsx with form validation
- RegisterPage.tsx with password requirements
- ProtectedRoute.tsx wrapper component

// 4. Update API client (frontend/src/lib/api.ts)
- Add request interceptor for auth headers
- Add response interceptor for 401 handling
- Implement automatic token refresh

// 5. Update existing components
- Add role-based rendering
- Show/hide admin features
- Add user info to header
```

## Testing Requirements

### Unit Tests
```typescript
// Backend auth service tests
describe('AuthService', () => {
  test('generates valid JWT token')
  test('validates correct token')
  test('rejects expired token')
  test('hashes password correctly')
  test('compares password correctly')
  test('creates user with hashed password')
})

// Backend auth middleware tests
describe('Auth Middleware', () => {
  test('allows valid token through')
  test('rejects invalid token')
  test('rejects expired token')
  test('checks role authorization')
  test('handles missing token')
})
```

### Integration Tests
```typescript
describe('Auth Flow', () => {
  test('user can register new account')
  test('user can login with credentials')
  test('receives access and refresh tokens')
  test('can access protected routes with token')
  test('cannot access admin routes as user')
  test('token refresh works correctly')
  test('logout revokes tokens')
})
```

### Security Tests
```typescript
describe('Security', () => {
  test('rate limiting blocks after 5 attempts')
  test('SQL injection attempts are blocked')
  test('XSS in login form is sanitized')
  test('passwords are properly hashed')
  test('tokens expire at correct time')
  test('revoked tokens are rejected')
})
```

## Definition of Done

- [ ] All acceptance criteria met
- [ ] Unit tests written and passing (>90% coverage)
- [ ] Integration tests passing
- [ ] Security tests passing
- [ ] Code reviewed by security team
- [ ] Documentation updated
- [ ] No console errors or warnings
- [ ] Performance: Login < 500ms
- [ ] Tested on Chrome, Firefox, Safari
- [ ] Mobile responsive

## Dependencies

- Prisma schema must be updated first
- Database migrations must be run
- Environment variables configured (JWT_SECRET, etc.)

## Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| JWT secret exposure | HIGH | Use strong secret, store in env vars, rotate regularly |
| Brute force attacks | HIGH | Implement rate limiting and account lockout |
| Token theft | HIGH | Use httpOnly cookies, short expiration, refresh tokens |
| Weak passwords | MEDIUM | Enforce password complexity requirements |

## Notes

- This is THE most critical story - system is completely vulnerable without it
- Must be completed before ANY other feature work
- Consider using established library like Passport.js to reduce implementation time
- Ensure compatibility with future OAuth integration

## Related Documents

- [OWASP Authentication Cheatsheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)
- QA Assessment: docs/qa/qa-comprehensive-assessment.md

## Change Log

| Date | Author | Changes |
|------|--------|---------|
| 2025-08-22 | Sarah (PO) | Initial story creation based on QA findings |