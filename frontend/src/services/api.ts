import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface Product {
  id: string;
  name: string;
  code: string;
  barcode?: string | null;
  dateAdded: string;
  photoPath?: string | null;
  qrCodePath?: string | null;
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResponse<T> {
  products: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}

export const productService = {
  // Get all products with pagination
  getProducts: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    includeDeleted?: boolean;
  }): Promise<PaginatedResponse<Product>> => {
    const response = await api.get<ApiResponse<PaginatedResponse<Product>>>('/products', { params });
    return response.data.data;
  },

  // Get single product
  getProduct: async (id: string): Promise<Product> => {
    const response = await api.get<ApiResponse<Product>>(`/products/${id}`);
    return response.data.data;
  },

  // Create product
  createProduct: async (data: FormData): Promise<Product> => {
    const response = await api.post<ApiResponse<Product>>('/products', data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.data;
  },

  // Update product
  updateProduct: async (id: string, data: FormData): Promise<Product> => {
    const response = await api.put<ApiResponse<Product>>(`/products/${id}`, data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.data;
  },

  // Delete product
  deleteProduct: async (id: string): Promise<void> => {
    await api.delete(`/products/${id}`);
  },

  // Regenerate QR code
  regenerateQR: async (id: string): Promise<Product> => {
    const response = await api.post<ApiResponse<Product>>(`/products/${id}/qr/regenerate`);
    return response.data.data;
  },

  // Bulk import products
  importProducts: async (file: File): Promise<{ imported: number; failed: number; errors: any[] }> => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.post<ApiResponse<any>>('/products/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.data;
  },

  // Export products
  exportProducts: async (format: 'csv' | 'excel'): Promise<Blob> => {
    const response = await api.get(`/products/export`, {
      params: { format },
      responseType: 'blob',
    });
    return response.data;
  },
};