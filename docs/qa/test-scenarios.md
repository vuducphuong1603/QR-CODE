# QR Code System - Comprehensive Test Scenarios

## Test Suite Overview

This document contains comprehensive test scenarios for the QR Code Product Management System, organized by feature area and priority.

---

## 1. Product Management Test Scenarios

### Test Case: PM-001 - Create Product with All Fields
**Priority:** Critical  
**Type:** Functional, Integration

**Given:**
- User is on Add Product page
- All required services are running

**When:**
1. Enter product name: "Test Product 001"
2. Enter product code: "SKU-TEST-001"
3. Enter description: "This is a test product description"
4. Enter price: "99.99"
5. Enter quantity: "100"
6. Select photo file (JPEG, < 5MB)
7. Click "Create Product"

**Then:**
- Product should be created with UUID
- QR code should be generated automatically
- Photo should be uploaded with UUID filename
- Success toast should appear
- User redirected to product detail page
- Product appears in product list
- All fields display correctly

**Edge Cases:**
- Photo file > 5MB (should reject)
- Invalid file type (should reject)
- Duplicate product code (should show error)
- Network failure during creation (should rollback)
- QR generation failure (should rollback product creation)

---

### Test Case: PM-002 - Update Product Information
**Priority:** High  
**Type:** Functional

**Given:**
- Existing product in database
- User on product detail page

**When:**
1. Click "Edit" button
2. Modify product name
3. Update price and quantity
4. Upload new photo
5. Click "Save Changes"

**Then:**
- Changes persist to database
- Old photo should remain accessible
- QR code remains unchanged
- Update timestamp updated
- Success notification shown

**Validation:**
- Duplicate code validation (if code changed)
- Price must be positive number
- Quantity must be non-negative integer

---

### Test Case: PM-003 - Soft Delete Product
**Priority:** High  
**Type:** Functional

**Given:**
- Existing product with QR code

**When:**
- Click "Delete" button
- Confirm deletion dialog

**Then:**
- Product marked as deleted (soft delete)
- Product hidden from main list
- QR code still accessible
- Can view with "Show Deleted" filter
- Product data retained in database

---

### Test Case: PM-004 - Search Products
**Priority:** Medium  
**Type:** Functional

**Test Data:**
```javascript
products = [
  { name: "Apple iPhone 15", code: "APPL-001" },
  { name: "Samsung Galaxy", code: "SAMS-001" },
  { name: "Apple Watch", code: "APPL-002" }
]
```

**Scenarios:**
1. Search "Apple" → Returns 2 products
2. Search "APPL" → Returns 2 products  
3. Search "001" → Returns 2 products
4. Search "xyz" → Returns 0 products
5. Clear search → Returns all products

**Performance:**
- Search should debounce (300ms)
- Results under 200ms
- Handle 1000+ products efficiently

---

## 2. QR Code Generation Test Scenarios

### Test Case: QR-001 - Generate QR Code on Product Creation
**Priority:** Critical  
**Type:** Integration

**Given:**
- New product being created

**When:**
- Product creation completes

**Then:**
- QR code PNG file created (300x300px)
- Error correction level: M (15% damage tolerance)
- QR contains URL: `{baseUrl}/scan/{productId}`
- File saved with UUID name
- Path stored in database
- QR code accessible via API

**Validation:**
- QR code readable by standard scanners
- File permissions set correctly
- Directory created if not exists

---

### Test Case: QR-002 - Regenerate QR Code
**Priority:** Medium  
**Type:** Functional

**Given:**
- Product with existing QR code

**When:**
1. Click "Regenerate QR Code"
2. Confirm action

**Then:**
- New QR code generated
- Old QR code file deleted
- New path updated in database
- Same product URL encoded
- Success notification shown

**Error Scenarios:**
- Old file deletion fails (log warning, continue)
- Generation fails (show error, keep old QR)

---

### Test Case: QR-003 - QR Code Content Validation
**Priority:** High  
**Type:** Functional

**Test Matrix:**
| Product ID | Expected QR Content | Valid |
|------------|-------------------|--------|
| 123e4567-e89b | http://localhost:3001/scan/123e4567-e89b | ✅ |
| special-chars-!@# | Encoded properly | ✅ |
| very-long-uuid... | Full UUID included | ✅ |

---

## 3. Scanner Test Scenarios

### Test Case: SC-001 - Camera Scanner Success Flow
**Priority:** Critical  
**Type:** E2E, Cross-browser

**Preconditions:**
- Browser with camera support
- Camera permissions granted

**When:**
1. Navigate to Scanner page
2. Click "Start Scanner"
3. Point camera at valid QR code

**Then:**
- Camera preview displays
- QR box overlay shown (250x250)
- Successful scan triggers navigation
- Product details displayed
- Scanner stops automatically

**Browser Matrix:**
- Chrome (Desktop/Mobile) ✅
- Safari (Desktop/Mobile) ✅
- Firefox (Desktop/Mobile) ✅
- Edge ✅

---

### Test Case: SC-002 - Scanner Permission Denied
**Priority:** High  
**Type:** Functional

**Given:**
- Camera permissions denied

**When:**
- Attempt to start scanner

**Then:**
- Error message about permissions
- Alternative input methods highlighted
- File upload option available
- Manual entry option available

---

### Test Case: SC-003 - File Upload Scanning
**Priority:** Medium  
**Type:** Functional

**Test Files:**
- Valid QR code image (PNG)
- Valid QR code image (JPEG)
- Blurry QR code image
- Non-QR image
- Corrupted file

**Expected Results:**
| File Type | Expected Result |
|-----------|----------------|
| Valid PNG | Product found ✅ |
| Valid JPEG | Product found ✅ |
| Blurry QR | Error message ❌ |
| Non-QR | Error message ❌ |
| Corrupted | Error message ❌ |

---

### Test Case: SC-004 - Manual Entry Fallback
**Priority:** Medium  
**Type:** Functional

**Scenarios:**
1. Enter valid product ID → Navigate to product
2. Enter valid product code → Navigate to product
3. Enter invalid ID → Show "Not Found"
4. Enter empty → Disable submit button
5. SQL injection attempt → Sanitized, no effect

---

## 4. Public Scan Interface Tests

### Test Case: PS-001 - Public QR Scan Access
**Priority:** Critical  
**Type:** Functional, Security

**Given:**
- Public user (no auth)
- Valid QR code URL

**When:**
- Navigate to /scan/{productId}

**Then:**
- Product information displayed
- No edit capabilities
- No delete options
- No admin functions visible
- View count incremented

**Security Validation:**
- Cannot access admin routes
- Cannot modify data
- Rate limiting applied

---

## 5. Bulk Operations Test Scenarios

### Test Case: BO-001 - CSV Import Products
**Priority:** High  
**Type:** Integration

**Test Files:**
```csv
name,code,description,price,quantity
Product 1,CODE-001,Description 1,10.99,100
Product 2,CODE-002,Description 2,20.99,50
Product 3,CODE-001,Duplicate code,30.99,25
```

**Expected Results:**
- 2 products imported successfully
- 1 product rejected (duplicate code)
- Import report generated
- QR codes generated for imported products
- Rollback on critical errors

**File Size Limits:**
- < 10MB: Process normally
- > 10MB: Reject with error

---

### Test Case: BO-002 - Export Products
**Priority:** Medium  
**Type:** Functional

**Export Formats:**
- CSV
- Excel (.xlsx)
- JSON

**Scenarios:**
1. Export all products
2. Export filtered products
3. Export with deleted products
4. Export > 10,000 products

**Validation:**
- Headers included
- UTF-8 encoding
- Special characters handled
- File downloadable

---

## 6. Progressive Web App Tests

### Test Case: PWA-001 - Installation Flow
**Priority:** High  
**Type:** E2E

**Platforms:**
- Android Chrome
- iOS Safari
- Desktop Chrome/Edge

**When:**
1. Visit app in browser
2. See install prompt
3. Click "Install"
4. Accept installation

**Then:**
- App icon on home screen
- Opens in standalone mode
- No browser UI visible
- Splash screen displays

---

### Test Case: PWA-002 - Offline Functionality
**Priority:** Critical  
**Type:** Integration

**Given:**
- App installed as PWA
- Previously loaded data cached

**When:**
1. Disconnect network
2. Open app
3. Navigate between pages
4. Attempt scanner

**Then:**
- Cached pages load
- Offline indicator shown
- Scanner works (local QR)
- Write operations queued

**When Reconnected:**
- Queued operations sync
- UI updates with server data
- Conflicts resolved

---

### Test Case: PWA-003 - Cache Strategy
**Priority:** Medium  
**Type:** Performance

**Cache Rules:**
- Static assets: Cache first
- API calls: Network first, 24hr cache
- Images: Cache with 7-day expiry
- QR codes: Always cached

**Validation:**
- Monitor cache size
- Verify expiration
- Test cache invalidation

---

## 7. Performance Test Scenarios

### Test Case: PERF-001 - Load Testing
**Priority:** High  
**Type:** Performance

**Scenarios:**
1. Load 1000 products in list
2. Search across 10,000 products
3. Generate 100 QR codes concurrently
4. Upload 50 photos simultaneously

**Acceptance Criteria:**
- Page load < 3 seconds
- Search response < 200ms
- No memory leaks
- CPU usage < 70%

---

### Test Case: PERF-002 - Stress Testing
**Priority:** Medium  
**Type:** Performance

**Load Profile:**
- 100 concurrent users
- 1000 requests/minute
- 8 hour sustained load

**Monitoring:**
- Response times
- Error rates
- Database connections
- Memory usage
- Disk I/O

---

## 8. Security Test Scenarios

### Test Case: SEC-001 - Input Validation
**Priority:** Critical  
**Type:** Security

**Attack Vectors:**
```javascript
// XSS attempts
"<script>alert('XSS')</script>"
"javascript:alert('XSS')"
"<img src=x onerror=alert('XSS')>"

// SQL Injection
"'; DROP TABLE products; --"
"1' OR '1'='1"
"UNION SELECT * FROM users"

// Path Traversal
"../../../etc/passwd"
"..\\..\\..\\windows\\system32"

// Command Injection
"; ls -la"
"| cat /etc/passwd"
"& net user"
```

**Expected:** All inputs sanitized, attacks prevented

---

### Test Case: SEC-002 - File Upload Security
**Priority:** Critical  
**Type:** Security

**Test Files:**
- Malicious JavaScript file renamed to .jpg
- PHP shell script as image
- Oversized file (> 5MB)
- SVG with embedded JavaScript
- Zip bomb

**Validation:**
- File content verified
- True MIME type checked
- File size enforced
- Malicious content rejected

---

### Test Case: SEC-003 - API Security
**Priority:** High  
**Type:** Security

**Tests:**
- Rate limiting (100 req/15min)
- CORS validation
- Missing auth headers
- Invalid tokens
- Expired sessions
- CSRF attempts

---

## 9. Integration Test Scenarios

### Test Case: INT-001 - Database Transactions
**Priority:** Critical  
**Type:** Integration

**Scenario:**
1. Start product creation
2. Save to database
3. Generate QR code (force failure)
4. Verify rollback

**Validation:**
- No orphaned records
- Consistent state
- Error logged

---

### Test Case: INT-002 - File System Operations
**Priority:** High  
**Type:** Integration

**Tests:**
- Directory creation
- File permissions
- Disk space handling
- Concurrent writes
- File locking

---

## 10. Accessibility Test Scenarios

### Test Case: A11Y-001 - Keyboard Navigation
**Priority:** High  
**Type:** Accessibility

**Requirements:**
- All interactive elements reachable via Tab
- Esc key closes modals
- Enter key submits forms
- Arrow keys navigate lists

---

### Test Case: A11Y-002 - Screen Reader Support
**Priority:** High  
**Type:** Accessibility

**Requirements:**
- ARIA labels present
- Alt text for images
- Form labels associated
- Error messages announced
- Loading states announced

---

## Test Execution Priority

### Priority 1 - Critical Path (Must Pass)
1. PM-001: Create Product
2. QR-001: Generate QR Code
3. SC-001: Camera Scanner
4. PS-001: Public Access
5. SEC-001: Input Validation

### Priority 2 - Core Features
1. PM-002: Update Product
2. PM-003: Delete Product
3. PM-004: Search
4. PWA-002: Offline Mode
5. INT-001: Transactions

### Priority 3 - Extended Features
1. BO-001: Import
2. BO-002: Export
3. PWA-001: Installation
4. PERF-001: Load Testing
5. A11Y-001: Keyboard Nav

---

## Test Data Requirements

### Sample Products Dataset
```json
{
  "products": [
    {
      "name": "Sample Product A",
      "code": "SAMPLE-001",
      "description": "Test product with all fields",
      "price": 99.99,
      "quantity": 100,
      "hasPhoto": true,
      "hasQR": true
    },
    {
      "name": "Minimal Product B",
      "code": "SAMPLE-002",
      "description": "",
      "price": 0,
      "quantity": 0,
      "hasPhoto": false,
      "hasQR": true
    },
    {
      "name": "Special Chars Product ñáéíóú",
      "code": "SAMPLE-!@#$",
      "description": "Testing special characters",
      "price": 123.45,
      "quantity": 999,
      "hasPhoto": true,
      "hasQR": true
    }
  ]
}
```

### Test User Personas
1. **Admin User**: Full access, all operations
2. **Read-Only User**: View products, scan QR
3. **Public User**: Only scan/view via QR
4. **Mobile User**: PWA installed, offline capable

---

## Regression Test Suite

### After Each Release:
1. ✅ Create new product with photo
2. ✅ Scan QR code successfully
3. ✅ Search for products
4. ✅ Update product information
5. ✅ Delete product (soft)
6. ✅ Import CSV file
7. ✅ Export to Excel
8. ✅ Install as PWA
9. ✅ Work offline
10. ✅ Sync when online

---

## Test Automation Strategy

### Tools Recommended:
- **Unit Tests**: Vitest (already configured)
- **Integration**: Supertest + Vitest
- **E2E**: Playwright or Cypress
- **Performance**: K6 or Artillery
- **Security**: OWASP ZAP
- **Accessibility**: axe-core

### Coverage Goals:
- Unit: 80% coverage
- Integration: All API endpoints
- E2E: Critical user journeys
- Performance: Load & stress scenarios
- Security: OWASP Top 10

---

**Document Version:** 1.0  
**Last Updated:** 2025-08-22  
**Maintained By:** QA Team