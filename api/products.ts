import type { VercelRequest, VercelResponse } from '@vercel/node';
import { PrismaClient } from '@prisma/client';
import QRCode from 'qrcode';

const prisma = new PrismaClient();

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  try {
    if (req.method === 'GET') {
      const products = await prisma.product.findMany({
        orderBy: { createdAt: 'desc' }
      });
      return res.status(200).json(products);
    }

    if (req.method === 'POST') {
      const { name, description, price, category, sku } = req.body;
      
      const product = await prisma.product.create({
        data: {
          name,
          description,
          price: parseFloat(price),
          category,
          sku,
          qrCode: ''
        }
      });

      const qrCodeData = JSON.stringify({
        id: product.id,
        name: product.name,
        sku: product.sku
      });

      const qrCodeUrl = await QRCode.toDataURL(qrCodeData);
      
      const updatedProduct = await prisma.product.update({
        where: { id: product.id },
        data: { qrCode: qrCodeUrl }
      });

      return res.status(201).json(updatedProduct);
    }

    if (req.method === 'DELETE') {
      const { id } = req.query;
      await prisma.product.delete({
        where: { id: String(id) }
      });
      return res.status(200).json({ message: 'Product deleted successfully' });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}