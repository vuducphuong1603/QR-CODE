import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { prisma } from '../index';
import { QRCodeService } from '../services/qrCodeService';
import { AppError } from '../middleware/errorHandler';
import { 
  createProductSchema, 
  updateProductSchema, 
  productQuerySchema 
} from '../types/product';
import { logger } from '../utils/logger';

const router = Router();

// Configure multer for photo uploads
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    cb(null, path.join(__dirname, '../../../uploads/products'));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only JPEG, PNG, and WebP images are allowed'));
    }
  }
});

// GET /api/products - Get all products with pagination
router.get('/', async (req, res, next) => {
  try {
    const query = productQuerySchema.parse(req.query);
    const { page, limit, search, includeDeleted } = query;
    const skip = (page - 1) * limit;
    
    const where = {
      deleted: includeDeleted ? undefined : false,
      ...(search && {
        OR: [
          { name: { contains: search } },
          { code: { contains: search } }
        ]
      })
    };
    
    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' }
      }),
      prisma.product.count({ where })
    ]);
    
    res.json({
      success: true,
      data: {
        products,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/products/:id - Get single product
router.get('/:id', async (req, res, next) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id }
    });
    
    if (!product) {
      throw new AppError(404, 'Product not found');
    }
    
    res.json({
      success: true,
      data: product
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/products - Create new product
router.post('/', upload.single('photo'), async (req, res, next) => {
  try {
    const data = createProductSchema.parse(req.body);
    
    // Check for duplicate product code
    const existing = await prisma.product.findUnique({
      where: { code: data.code }
    });
    
    if (existing) {
      throw new AppError(400, 'Product code already exists');
    }
    
    const photoPath = req.file ? `/uploads/products/${req.file.filename}` : null;
    
    // Create product
    const product = await prisma.product.create({
      data: {
        ...data,
        photoPath
      }
    });
    
    // Generate QR code
    const baseUrl = process.env.API_BASE_URL || 'http://localhost:3001';
    const qrCodePath = await QRCodeService.generateQRCode(product.id, baseUrl);
    
    // Update product with QR code path
    const updatedProduct = await prisma.product.update({
      where: { id: product.id },
      data: { qrCodePath }
    });
    
    logger.info(`Product created: ${product.id}`);
    
    res.status(201).json({
      success: true,
      data: updatedProduct
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/products/:id - Update product
router.put('/:id', upload.single('photo'), async (req, res, next) => {
  try {
    const data = updateProductSchema.parse(req.body);
    
    const product = await prisma.product.findUnique({
      where: { id: req.params.id }
    });
    
    if (!product) {
      throw new AppError(404, 'Product not found');
    }
    
    // Check for duplicate code if updating
    if (data.code && data.code !== product.code) {
      const existing = await prisma.product.findUnique({
        where: { code: data.code }
      });
      
      if (existing) {
        throw new AppError(400, 'Product code already exists');
      }
    }
    
    const photoPath = req.file ? `/uploads/products/${req.file.filename}` : product.photoPath;
    
    const updatedProduct = await prisma.product.update({
      where: { id: req.params.id },
      data: {
        ...data,
        photoPath
      }
    });
    
    logger.info(`Product updated: ${product.id}`);
    
    res.json({
      success: true,
      data: updatedProduct
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/products/:id - Soft delete product
router.delete('/:id', async (req, res, next) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id }
    });
    
    if (!product) {
      throw new AppError(404, 'Product not found');
    }
    
    await prisma.product.update({
      where: { id: req.params.id },
      data: { deleted: true }
    });
    
    logger.info(`Product soft deleted: ${product.id}`);
    
    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/products/:id/qr - Get QR code for product
router.get('/:id/qr', async (req, res, next) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id }
    });
    
    if (!product) {
      throw new AppError(404, 'Product not found');
    }
    
    if (!product.qrCodePath) {
      throw new AppError(404, 'QR code not found for this product');
    }
    
    res.json({
      success: true,
      data: {
        qrCodePath: product.qrCodePath,
        productId: product.id
      }
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/products/:id/qr/regenerate - Regenerate QR code
router.post('/:id/qr/regenerate', async (req, res, next) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id }
    });
    
    if (!product) {
      throw new AppError(404, 'Product not found');
    }
    
    const baseUrl = process.env.API_BASE_URL || 'http://localhost:3001';
    const qrCodePath = await QRCodeService.regenerateQRCode(
      product.id, 
      product.qrCodePath,
      baseUrl
    );
    
    const updatedProduct = await prisma.product.update({
      where: { id: req.params.id },
      data: { qrCodePath }
    });
    
    logger.info(`QR code regenerated for product: ${product.id}`);
    
    res.json({
      success: true,
      data: updatedProduct
    });
  } catch (error) {
    next(error);
  }
});

export default router;