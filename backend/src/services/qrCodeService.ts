import QRCode from 'qrcode';
import path from 'path';
import fs from 'fs/promises';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger';

export class QRCodeService {
  private static uploadDir = path.join(__dirname, '../../../uploads/qr');

  static async ensureUploadDir(): Promise<void> {
    try {
      await fs.access(this.uploadDir);
    } catch {
      await fs.mkdir(this.uploadDir, { recursive: true });
    }
  }

  static async generateQRCode(productId: string, baseUrl: string): Promise<string> {
    try {
      await this.ensureUploadDir();
      
      const qrData = `${baseUrl}/scan/${productId}`;
      const filename = `${uuidv4()}.png`;
      const filepath = path.join(this.uploadDir, filename);
      
      // Generate QR code with error correction level M (15% damage tolerance)
      await QRCode.toFile(filepath, qrData, {
        errorCorrectionLevel: 'M',
        type: 'png',
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });
      
      logger.info(`QR code generated for product ${productId}: ${filename}`);
      return `/uploads/qr/${filename}`;
    } catch (error) {
      logger.error('Error generating QR code:', error);
      throw new Error('Failed to generate QR code');
    }
  }

  static async regenerateQRCode(productId: string, oldPath: string | null, baseUrl: string): Promise<string> {
    // Delete old QR code if exists
    if (oldPath) {
      try {
        const oldFilePath = path.join(__dirname, '../../../', oldPath);
        await fs.unlink(oldFilePath);
        logger.info(`Deleted old QR code: ${oldPath}`);
      } catch (error) {
        logger.warn(`Failed to delete old QR code: ${oldPath}`, error);
      }
    }
    
    return this.generateQRCode(productId, baseUrl);
  }

  static async deleteQRCode(qrPath: string): Promise<void> {
    if (!qrPath) return;
    
    try {
      const filePath = path.join(__dirname, '../../../', qrPath);
      await fs.unlink(filePath);
      logger.info(`Deleted QR code: ${qrPath}`);
    } catch (error) {
      logger.warn(`Failed to delete QR code: ${qrPath}`, error);
    }
  }
}