# QR Code System - Risk Matrix & Test Implementation Guide

## Comprehensive Risk Assessment Matrix

### Risk Severity Levels
- **Critical (C)**: System failure, data loss, security breach
- **High (H)**: Major functionality broken, performance degraded
- **Medium (M)**: Minor functionality issues, UX problems  
- **Low (L)**: Cosmetic issues, minor inconveniences

### Risk Probability Levels
- **Very Likely (VL)**: >75% chance
- **Likely (L)**: 50-75% chance
- **Possible (P)**: 25-50% chance
- **Unlikely (U)**: <25% chance

## Detailed Risk Matrix

### 🔴 Critical Risks - Immediate Action Required

| Risk ID | Risk Description | Probability | Impact | Risk Score | Mitigation Strategy | Owner |
|---------|-----------------|-------------|---------|------------|-------------------|--------|
| R-001 | **No Authentication System** | VL | C | CRITICAL | Implement JWT auth with roles immediately | Backend Team |
| R-002 | **Zero Test Coverage** | VL | H | CRITICAL | Add unit tests for critical paths | QA Team |
| R-003 | **No Input Sanitization** | L | C | HIGH | Implement DOMPurify and validation | Security Team |
| R-004 | **Missing Backup Strategy** | P | C | HIGH | Implement automated backups | DevOps |
| R-005 | **No Rate Limiting in Prod** | L | H | HIGH | Configure production rate limits | Backend Team |
| R-006 | **Unencrypted Data Storage** | P | C | HIGH | Encrypt sensitive data at rest | Security Team |

### ⚠️ Medium Risks - Plan Mitigation

| Risk ID | Risk Description | Probability | Impact | Risk Score | Mitigation Strategy | Owner |
|---------|-----------------|-------------|---------|------------|-------------------|--------|
| R-007 | **No Monitoring/Alerting** | L | M | MEDIUM | Implement APM and error tracking | DevOps |
| R-008 | **Single Point of Failure** | P | H | MEDIUM | Add redundancy and failover | Architecture |
| R-009 | **Performance Degradation** | P | M | MEDIUM | Add caching and optimization | Performance Team |
| R-010 | **File Storage Limits** | P | M | MEDIUM | Implement cloud storage | Backend Team |
| R-011 | **No CI/CD Pipeline** | L | M | MEDIUM | Setup automated deployment | DevOps |
| R-012 | **Missing API Versioning** | U | H | MEDIUM | Implement versioning strategy | API Team |

### ✅ Low Risks - Monitor

| Risk ID | Risk Description | Probability | Impact | Risk Score | Mitigation Strategy | Owner |
|---------|-----------------|-------------|---------|------------|-------------------|--------|
| R-013 | **Browser Compatibility** | U | L | LOW | Regular cross-browser testing | Frontend Team |
| R-014 | **Documentation Drift** | P | L | LOW | Maintain documentation updates | All Teams |
| R-015 | **UI Inconsistencies** | P | L | LOW | Design system implementation | UX Team |
| R-016 | **Dependency Vulnerabilities** | U | M | LOW | Regular dependency updates | DevOps |

## Risk Heat Map

```
Impact ↑
Critical |  R-001  |  R-003  |  R-004  |  R-006  |
         |   🔴    |   🔴    |   🔴    |   🔴    |
---------|---------|---------|---------|---------|
High     |  R-002  |  R-005  |  R-008  |  R-012  |
         |   🔴    |   🔴    |   🟡    |   🟡    |
---------|---------|---------|---------|---------|
Medium   |  R-007  |  R-009  |  R-010  |  R-011  |
         |   🟡    |   🟡    |   🟡    |   🟡    |
---------|---------|---------|---------|---------|
Low      |  R-013  |  R-014  |  R-015  |  R-016  |
         |   🟢    |   🟢    |   🟢    |   🟢    |
---------|---------|---------|---------|---------|
         | Unlikely| Possible| Likely  |Very Likely
                  Probability →
```

## Test Implementation Examples

### 1. Backend Unit Test Implementation

#### QRCodeService Test Suite

```typescript
// backend/src/services/__tests__/qrCodeService.test.ts
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { QRCodeService } from '../qrCodeService';
import QRCode from 'qrcode';
import fs from 'fs/promises';
import path from 'path';

vi.mock('qrcode');
vi.mock('fs/promises');
vi.mock('uuid', () => ({
  v4: () => 'mock-uuid-1234'
}));

describe('QRCodeService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('generateQRCode', () => {
    it('should generate QR code with correct parameters', async () => {
      // Arrange
      const productId = 'product-123';
      const baseUrl = 'https://example.com';
      const expectedPath = '/uploads/qr/mock-uuid-1234.png';
      
      vi.mocked(fs.access).mockRejectedValue(new Error('Not found'));
      vi.mocked(fs.mkdir).mockResolvedValue(undefined);
      vi.mocked(QRCode.toFile).mockResolvedValue(undefined);

      // Act
      const result = await QRCodeService.generateQRCode(productId, baseUrl);

      // Assert
      expect(result).toBe(expectedPath);
      expect(QRCode.toFile).toHaveBeenCalledWith(
        expect.stringContaining('mock-uuid-1234.png'),
        `${baseUrl}/scan/${productId}`,
        expect.objectContaining({
          errorCorrectionLevel: 'M',
          type: 'png',
          width: 300,
          margin: 2
        })
      );
    });

    it('should handle directory creation', async () => {
      // Arrange
      vi.mocked(fs.access).mockRejectedValue(new Error('Not found'));
      vi.mocked(fs.mkdir).mockResolvedValue(undefined);
      vi.mocked(QRCode.toFile).mockResolvedValue(undefined);

      // Act
      await QRCodeService.generateQRCode('test-id', 'http://localhost');

      // Assert
      expect(fs.mkdir).toHaveBeenCalledWith(
        expect.any(String),
        { recursive: true }
      );
    });

    it('should throw error when QR generation fails', async () => {
      // Arrange
      vi.mocked(fs.access).mockResolvedValue(undefined);
      vi.mocked(QRCode.toFile).mockRejectedValue(new Error('QR generation failed'));

      // Act & Assert
      await expect(
        QRCodeService.generateQRCode('test-id', 'http://localhost')
      ).rejects.toThrow('Failed to generate QR code');
    });
  });

  describe('regenerateQRCode', () => {
    it('should delete old QR code before generating new one', async () => {
      // Arrange
      const productId = 'product-123';
      const oldPath = '/uploads/qr/old-qr.png';
      const baseUrl = 'https://example.com';
      
      vi.mocked(fs.unlink).mockResolvedValue(undefined);
      vi.mocked(fs.access).mockResolvedValue(undefined);
      vi.mocked(QRCode.toFile).mockResolvedValue(undefined);

      // Act
      await QRCodeService.regenerateQRCode(productId, oldPath, baseUrl);

      // Assert
      expect(fs.unlink).toHaveBeenCalledWith(
        expect.stringContaining('old-qr.png')
      );
    });

    it('should continue if old QR deletion fails', async () => {
      // Arrange
      vi.mocked(fs.unlink).mockRejectedValue(new Error('File not found'));
      vi.mocked(fs.access).mockResolvedValue(undefined);
      vi.mocked(QRCode.toFile).mockResolvedValue(undefined);

      // Act & Assert (should not throw)
      await expect(
        QRCodeService.regenerateQRCode('test-id', '/old.png', 'http://localhost')
      ).resolves.toBeDefined();
    });
  });
});
```

#### Product Routes Test Suite

```typescript
// backend/src/routes/__tests__/products.test.ts
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import request from 'supertest';
import express from 'express';
import { PrismaClient } from '@prisma/client';
import productRoutes from '../products';

const app = express();
app.use(express.json());
app.use('/api/products', productRoutes);

vi.mock('@prisma/client');

describe('Product Routes', () => {
  let prisma: any;

  beforeEach(() => {
    prisma = {
      product: {
        findMany: vi.fn(),
        findUnique: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        count: vi.fn()
      }
    };
  });

  describe('GET /api/products', () => {
    it('should return paginated products', async () => {
      // Arrange
      const mockProducts = [
        { id: '1', name: 'Product 1', code: 'P1' },
        { id: '2', name: 'Product 2', code: 'P2' }
      ];
      
      prisma.product.findMany.mockResolvedValue(mockProducts);
      prisma.product.count.mockResolvedValue(2);

      // Act
      const response = await request(app)
        .get('/api/products')
        .query({ page: 1, limit: 10 });

      // Assert
      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        success: true,
        data: {
          products: mockProducts,
          pagination: {
            page: 1,
            limit: 10,
            total: 2,
            totalPages: 1
          }
        }
      });
    });

    it('should filter products by search term', async () => {
      // Arrange
      prisma.product.findMany.mockResolvedValue([]);
      prisma.product.count.mockResolvedValue(0);

      // Act
      const response = await request(app)
        .get('/api/products')
        .query({ search: 'test' });

      // Assert
      expect(prisma.product.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            OR: expect.arrayContaining([
              { name: { contains: 'test' } },
              { code: { contains: 'test' } }
            ])
          })
        })
      );
    });
  });

  describe('POST /api/products', () => {
    it('should create product with QR code', async () => {
      // Arrange
      const newProduct = {
        name: 'New Product',
        code: 'NEW-001',
        description: 'Test product',
        price: 99.99,
        quantity: 10
      };

      prisma.product.findUnique.mockResolvedValue(null);
      prisma.product.create.mockResolvedValue({
        id: 'generated-id',
        ...newProduct
      });
      prisma.product.update.mockResolvedValue({
        id: 'generated-id',
        ...newProduct,
        qrCodePath: '/uploads/qr/test.png'
      });

      // Act
      const response = await request(app)
        .post('/api/products')
        .send(newProduct);

      // Assert
      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('qrCodePath');
    });

    it('should reject duplicate product code', async () => {
      // Arrange
      prisma.product.findUnique.mockResolvedValue({ id: 'existing' });

      // Act
      const response = await request(app)
        .post('/api/products')
        .send({
          name: 'Product',
          code: 'EXISTING-001',
          price: 10,
          quantity: 1
        });

      // Assert
      expect(response.status).toBe(400);
      expect(response.body.error).toContain('already exists');
    });
  });
});
```

### 2. Frontend Component Tests

#### Scanner Component Test

```typescript
// frontend/src/pages/__tests__/Scanner.test.tsx
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Scanner from '../Scanner';
import { Html5Qrcode } from 'html5-qrcode';

vi.mock('html5-qrcode');
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn()
  };
});

describe('Scanner Component', () => {
  let mockScanner: any;

  beforeEach(() => {
    mockScanner = {
      start: vi.fn().mockResolvedValue(undefined),
      stop: vi.fn().mockResolvedValue(undefined),
      isScanning: false,
      scanFile: vi.fn()
    };
    
    vi.mocked(Html5Qrcode).mockImplementation(() => mockScanner);
  });

  it('should render scanner interface', () => {
    render(
      <BrowserRouter>
        <Scanner />
      </BrowserRouter>
    );

    expect(screen.getByText('Scan QR Code')).toBeInTheDocument();
    expect(screen.getByText('Start Scanner')).toBeInTheDocument();
    expect(screen.getByText('Upload QR Code Image')).toBeInTheDocument();
    expect(screen.getByText('Manual Entry')).toBeInTheDocument();
  });

  it('should start camera scanner when button clicked', async () => {
    render(
      <BrowserRouter>
        <Scanner />
      </BrowserRouter>
    );

    const startButton = screen.getByText('Start Scanner');
    fireEvent.click(startButton);

    await waitFor(() => {
      expect(mockScanner.start).toHaveBeenCalledWith(
        { facingMode: 'environment' },
        expect.objectContaining({
          fps: 10,
          qrbox: { width: 250, height: 250 }
        }),
        expect.any(Function),
        expect.any(Function)
      );
    });
  });

  it('should handle QR code file upload', async () => {
    render(
      <BrowserRouter>
        <Scanner />
      </BrowserRouter>
    );

    const file = new File(['qr-content'], 'qr.png', { type: 'image/png' });
    const input = screen.getByLabelText(/upload/i);
    
    mockScanner.scanFile.mockResolvedValue('http://example.com/scan/product-123');

    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => {
      expect(mockScanner.scanFile).toHaveBeenCalledWith(file, true);
    });
  });

  it('should handle manual product ID entry', () => {
    const navigate = vi.fn();
    vi.mocked(useNavigate).mockReturnValue(navigate);

    render(
      <BrowserRouter>
        <Scanner />
      </BrowserRouter>
    );

    const input = screen.getByPlaceholderText('Enter product ID or code');
    const searchButton = screen.getByText('Search');

    fireEvent.change(input, { target: { value: 'product-123' } });
    fireEvent.click(searchButton);

    expect(navigate).toHaveBeenCalledWith('/products/product-123');
  });
});
```

#### Products List Component Test

```typescript
// frontend/src/pages/__tests__/Products.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import Products from '../Products';
import { api } from '../../lib/api';

vi.mock('../../lib/api');

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
  },
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      {children}
    </BrowserRouter>
  </QueryClientProvider>
);

describe('Products Component', () => {
  it('should display products list', async () => {
    // Arrange
    const mockProducts = {
      data: {
        products: [
          { id: '1', name: 'Product 1', code: 'P1', price: 10 },
          { id: '2', name: 'Product 2', code: 'P2', price: 20 }
        ],
        pagination: { total: 2, totalPages: 1 }
      }
    };

    vi.mocked(api.get).mockResolvedValue(mockProducts);

    // Act
    render(<Products />, { wrapper });

    // Assert
    await waitFor(() => {
      expect(screen.getByText('Product 1')).toBeInTheDocument();
      expect(screen.getByText('Product 2')).toBeInTheDocument();
    });
  });

  it('should handle search functionality', async () => {
    // Arrange
    vi.mocked(api.get).mockResolvedValue({
      data: { products: [], pagination: { total: 0 } }
    });

    // Act
    render(<Products />, { wrapper });
    
    const searchInput = screen.getByPlaceholderText(/search/i);
    fireEvent.change(searchInput, { target: { value: 'test' } });

    // Assert
    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith(
        expect.stringContaining('search=test')
      );
    });
  });

  it('should handle product deletion', async () => {
    // Arrange
    const mockProducts = {
      data: {
        products: [
          { id: '1', name: 'Product 1', code: 'P1' }
        ]
      }
    };

    vi.mocked(api.get).mockResolvedValue(mockProducts);
    vi.mocked(api.delete).mockResolvedValue({ success: true });

    // Act
    render(<Products />, { wrapper });

    await waitFor(() => {
      const deleteButton = screen.getByRole('button', { name: /delete/i });
      fireEvent.click(deleteButton);
    });

    // Confirm deletion
    const confirmButton = screen.getByRole('button', { name: /confirm/i });
    fireEvent.click(confirmButton);

    // Assert
    await waitFor(() => {
      expect(api.delete).toHaveBeenCalledWith('/products/1');
    });
  });
});
```

### 3. Integration Test Examples

```typescript
// backend/src/__tests__/integration/product-flow.test.ts
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { PrismaClient } from '@prisma/client';
import request from 'supertest';
import app from '../../index';
import fs from 'fs/promises';
import path from 'path';

const prisma = new PrismaClient();

describe('Product Creation Flow Integration', () => {
  beforeAll(async () => {
    // Clean database
    await prisma.product.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should complete full product creation flow', async () => {
    // Step 1: Create product
    const productData = {
      name: 'Integration Test Product',
      code: 'INT-TEST-001',
      description: 'Test product for integration testing',
      price: 99.99,
      quantity: 10
    };

    const createResponse = await request(app)
      .post('/api/products')
      .send(productData)
      .expect(201);

    const productId = createResponse.body.data.id;
    expect(productId).toBeDefined();

    // Step 2: Verify QR code was generated
    const qrCodePath = createResponse.body.data.qrCodePath;
    expect(qrCodePath).toBeDefined();
    
    const qrFilePath = path.join(__dirname, '../../../../', qrCodePath);
    const qrFileExists = await fs.access(qrFilePath)
      .then(() => true)
      .catch(() => false);
    expect(qrFileExists).toBe(true);

    // Step 3: Verify product can be retrieved
    const getResponse = await request(app)
      .get(`/api/products/${productId}`)
      .expect(200);

    expect(getResponse.body.data.name).toBe(productData.name);

    // Step 4: Verify QR code can be regenerated
    const regenerateResponse = await request(app)
      .post(`/api/products/${productId}/qr/regenerate`)
      .expect(200);

    expect(regenerateResponse.body.data.qrCodePath).toBeDefined();
    expect(regenerateResponse.body.data.qrCodePath).not.toBe(qrCodePath);

    // Step 5: Verify product can be updated
    const updateData = {
      name: 'Updated Product Name',
      price: 149.99
    };

    const updateResponse = await request(app)
      .put(`/api/products/${productId}`)
      .send(updateData)
      .expect(200);

    expect(updateResponse.body.data.name).toBe(updateData.name);
    expect(updateResponse.body.data.price).toBe(updateData.price);

    // Step 6: Verify soft delete
    await request(app)
      .delete(`/api/products/${productId}`)
      .expect(200);

    // Product should still exist but be marked as deleted
    const deletedProduct = await prisma.product.findUnique({
      where: { id: productId }
    });

    expect(deletedProduct).toBeDefined();
    expect(deletedProduct?.deleted).toBe(true);
  });
});
```

### 4. E2E Test Example with Playwright

```typescript
// e2e/product-management.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Product Management E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173');
  });

  test('complete product lifecycle', async ({ page }) => {
    // Navigate to Add Product
    await page.click('text=Add Product');
    
    // Fill in product details
    await page.fill('input[name="name"]', 'E2E Test Product');
    await page.fill('input[name="code"]', 'E2E-001');
    await page.fill('textarea[name="description"]', 'This is an E2E test product');
    await page.fill('input[name="price"]', '99.99');
    await page.fill('input[name="quantity"]', '100');
    
    // Upload photo
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles('test-assets/product.jpg');
    
    // Submit form
    await page.click('button[type="submit"]');
    
    // Verify success
    await expect(page.locator('text=Product created successfully')).toBeVisible();
    
    // Verify QR code is displayed
    await expect(page.locator('img[alt="QR Code"]')).toBeVisible();
    
    // Test QR code scanning
    await page.click('text=Scanner');
    await page.click('text=Manual Entry');
    await page.fill('input[placeholder*="product ID"]', 'E2E-001');
    await page.click('text=Search');
    
    // Verify product details are shown
    await expect(page.locator('text=E2E Test Product')).toBeVisible();
    
    // Test product update
    await page.click('text=Edit');
    await page.fill('input[name="price"]', '149.99');
    await page.click('text=Save Changes');
    await expect(page.locator('text=Product updated successfully')).toBeVisible();
    
    // Test product deletion
    await page.click('text=Delete');
    await page.click('text=Confirm');
    await expect(page.locator('text=Product deleted successfully')).toBeVisible();
  });

  test('PWA installation and offline mode', async ({ page, context }) => {
    // Wait for PWA prompt
    const installPrompt = page.waitForEvent('beforeinstallprompt');
    
    // Trigger installation
    await page.evaluate(() => {
      window.dispatchEvent(new Event('beforeinstallprompt'));
    });
    
    await installPrompt;
    
    // Test offline mode
    await context.setOffline(true);
    
    // Verify cached pages work
    await page.goto('http://localhost:5173');
    await expect(page.locator('text=Products')).toBeVisible();
    
    // Verify offline indicator
    await expect(page.locator('[data-testid="offline-indicator"]')).toBeVisible();
    
    // Go back online
    await context.setOffline(false);
    
    // Verify sync
    await expect(page.locator('[data-testid="offline-indicator"]')).not.toBeVisible();
  });
});
```

### 5. Performance Test with K6

```javascript
// performance/load-test.js
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

const errorRate = new Rate('errors');

export const options = {
  stages: [
    { duration: '2m', target: 10 },  // Ramp up to 10 users
    { duration: '5m', target: 10 },  // Stay at 10 users
    { duration: '2m', target: 50 },  // Ramp up to 50 users
    { duration: '5m', target: 50 },  // Stay at 50 users
    { duration: '2m', target: 100 }, // Ramp up to 100 users
    { duration: '5m', target: 100 }, // Stay at 100 users
    { duration: '2m', target: 0 },   // Ramp down to 0 users
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% of requests under 500ms
    errors: ['rate<0.1'],              // Error rate under 10%
  },
};

const BASE_URL = 'http://localhost:3001';

export default function () {
  // Test 1: Get products list
  const listResponse = http.get(`${BASE_URL}/api/products?page=1&limit=20`);
  check(listResponse, {
    'products list status 200': (r) => r.status === 200,
    'products list response time < 200ms': (r) => r.timings.duration < 200,
  });
  errorRate.add(listResponse.status !== 200);

  sleep(1);

  // Test 2: Create product
  const payload = JSON.stringify({
    name: `Product ${Date.now()}`,
    code: `CODE-${Date.now()}`,
    price: Math.random() * 100,
    quantity: Math.floor(Math.random() * 100),
  });

  const headers = { 'Content-Type': 'application/json' };
  const createResponse = http.post(`${BASE_URL}/api/products`, payload, { headers });
  
  check(createResponse, {
    'create product status 201': (r) => r.status === 201,
    'create product has QR code': (r) => {
      const body = JSON.parse(r.body);
      return body.data && body.data.qrCodePath;
    },
  });
  errorRate.add(createResponse.status !== 201);

  // Test 3: Search products
  const searchResponse = http.get(`${BASE_URL}/api/products?search=Product`);
  check(searchResponse, {
    'search status 200': (r) => r.status === 200,
    'search response time < 300ms': (r) => r.timings.duration < 300,
  });

  sleep(2);
}
```

### 6. Security Test Script

```bash
#!/bin/bash
# security-test.sh

echo "Running Security Tests..."

# Test 1: SQL Injection
echo "Testing SQL Injection..."
curl -X POST http://localhost:3001/api/products \
  -H "Content-Type: application/json" \
  -d '{"name": "Test", "code": "TEST\"; DROP TABLE products; --", "price": 10}'

# Test 2: XSS Attack
echo "Testing XSS..."
curl -X POST http://localhost:3001/api/products \
  -H "Content-Type: application/json" \
  -d '{"name": "<script>alert(\"XSS\")</script>", "code": "XSS-TEST", "price": 10}'

# Test 3: Path Traversal
echo "Testing Path Traversal..."
curl http://localhost:3001/uploads/../../../../etc/passwd

# Test 4: Rate Limiting
echo "Testing Rate Limiting..."
for i in {1..150}; do
  curl -s -o /dev/null -w "%{http_code}" http://localhost:3001/api/products
  echo -n " "
done

# Test 5: CORS Headers
echo -e "\nTesting CORS..."
curl -H "Origin: http://evil.com" \
  -H "Access-Control-Request-Method: GET" \
  -H "Access-Control-Request-Headers: X-Requested-With" \
  -X OPTIONS http://localhost:3001/api/products \
  -v 2>&1 | grep -i "access-control"

echo "Security tests completed!"
```

## Test Coverage Requirements

### Minimum Coverage Targets

```yaml
Overall Coverage: 80%

By Category:
  Critical Paths: 95%
    - Product creation
    - QR generation
    - Scanner functionality
    
  Core Features: 85%
    - CRUD operations
    - Search/filter
    - File uploads
    
  Utilities: 75%
    - Validators
    - Formatters
    - Helpers
    
  UI Components: 70%
    - Forms
    - Lists
    - Navigation
```

## Continuous Testing Strategy

### Pre-Commit Hooks

```json
// .husky/pre-commit
{
  "hooks": {
    "pre-commit": "npm run lint && npm run test:unit",
    "pre-push": "npm run test:integration && npm run test:e2e"
  }
}
```

### CI/CD Pipeline

```yaml
# .github/workflows/ci.yml
name: CI Pipeline

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Node
        uses: actions/setup-node@v2
        with:
          node-version: '18'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Run linting
        run: npm run lint
        
      - name: Run unit tests
        run: npm run test:unit
        
      - name: Run integration tests
        run: npm run test:integration
        
      - name: Generate coverage report
        run: npm run test:coverage
        
      - name: Upload coverage
        uses: codecov/codecov-action@v2
        
      - name: Run E2E tests
        run: npm run test:e2e
        
      - name: Security scan
        run: npm audit
        
      - name: Performance test
        run: npm run test:performance
```

---

**Document Version:** 1.0  
**Last Updated:** 2025-08-22  
**Next Review:** After implementation of P0 items