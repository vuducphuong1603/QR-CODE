# QR Code Product Management System

A streamlined solution for managing products using QR code technology. This system enables businesses to create, manage, and track products through QR codes, providing instant access to product information via smartphone scanning.

## Features

- **QR Code Generation**: Automatic QR code creation for each product
- **Product Management**: Add, edit, delete, and search products
- **Camera Scanning**: Scan QR codes using device cameras
- **Bulk Import/Export**: Import products from CSV/Excel files
- **Label Printing**: Generate printable QR code labels
- **Progressive Web App**: Install as an app with offline support
- **Public Scanning**: Customers can scan products without authentication

## Tech Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS
- **Backend**: Node.js, Express, TypeScript
- **Database**: SQLite with Prisma ORM
- **QR Generation**: qrcode library
- **Camera Access**: html5-qrcode

## Prerequisites

- Node.js 18+ 
- npm 9+

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd QR-CODE
```

2. Install dependencies:
```bash
npm install
cd backend && npm install
cd ../frontend && npm install
cd ..
```

3. Set up the database:
```bash
cd backend
npx prisma db push
cd ..
```

## Development

Run both frontend and backend in development mode:

```bash
npm run dev
```

This will start:
- Backend API server on http://localhost:3001
- Frontend dev server on http://localhost:5173

## Building for Production

```bash
npm run build
```

## Project Structure

```
QR-CODE/
├── backend/           # Express API server
│   ├── src/
│   │   ├── routes/    # API routes
│   │   ├── services/  # Business logic
│   │   ├── middleware/# Express middleware
│   │   └── utils/     # Utilities
│   └── prisma/        # Database schema
├── frontend/          # React application
│   ├── src/
│   │   ├── components/# React components
│   │   ├── pages/     # Page components
│   │   ├── services/  # API services
│   │   └── hooks/     # Custom hooks
│   └── public/        # Static assets
├── shared/            # Shared types and utilities
└── uploads/           # Uploaded files storage
```

## API Endpoints

- `GET /api/products` - Get all products (paginated)
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create new product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Soft delete product
- `GET /api/products/:id/qr` - Get QR code for product
- `POST /api/products/:id/qr/regenerate` - Regenerate QR code

## Usage

1. **Adding Products**: Navigate to "Add Product" to create new products with automatic QR code generation
2. **Scanning**: Use the "Scanner" feature to scan QR codes and view product details
3. **Bulk Import**: Use "Import" to upload CSV/Excel files with product data
4. **Public Access**: Share the `/scan` URL for public product scanning

## License

MIT