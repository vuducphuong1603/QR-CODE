import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { productService } from '../services/api';

const productSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  code: z.string().min(1, 'Product code is required'),
  barcode: z.string().optional(),
});

type ProductFormData = z.infer<typeof productSchema>;

export default function AddProduct() {
  const navigate = useNavigate();
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [saveAndAddAnother, setSaveAndAddAnother] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
  });

  const createMutation = useMutation({
    mutationFn: (formData: FormData) => productService.createProduct(formData),
    onSuccess: (data) => {
      toast.success('Product created successfully!');
      
      if (saveAndAddAnother) {
        reset();
        setPhotoFile(null);
        setPhotoPreview(null);
      } else {
        navigate(`/products/${data.id}`);
      }
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to create product');
    },
  });

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB');
        return;
      }
      
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data: ProductFormData) => {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('code', data.code);
    if (data.barcode) {
      formData.append('barcode', data.barcode);
    }
    if (photoFile) {
      formData.append('photo', photoFile);
    }
    
    createMutation.mutate(formData);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Add New Product</h1>
      
      <form onSubmit={handleSubmit(onSubmit)} className="card">
        <div className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Product Name *
            </label>
            <input
              {...register('name')}
              type="text"
              id="name"
              className="input-field"
              placeholder="Enter product name"
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="code" className="block text-sm font-medium text-gray-700 mb-1">
              Product Code *
            </label>
            <input
              {...register('code')}
              type="text"
              id="code"
              className="input-field"
              placeholder="Enter unique product code"
            />
            {errors.code && (
              <p className="mt-1 text-sm text-red-600">{errors.code.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="barcode" className="block text-sm font-medium text-gray-700 mb-1">
              Barcode (Optional)
            </label>
            <input
              {...register('barcode')}
              type="text"
              id="barcode"
              className="input-field"
              placeholder="Enter existing barcode if available"
            />
          </div>

          <div>
            <label htmlFor="photo" className="block text-sm font-medium text-gray-700 mb-1">
              Product Photo (Optional)
            </label>
            <input
              type="file"
              id="photo"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              onChange={handlePhotoChange}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
            />
            <p className="mt-1 text-xs text-gray-500">
              JPEG, PNG, or WebP. Max 5MB.
            </p>
            
            {photoPreview && (
              <div className="mt-4">
                <img
                  src={photoPreview}
                  alt="Preview"
                  className="h-32 w-32 object-cover rounded-lg"
                />
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={saveAndAddAnother}
              onChange={(e) => setSaveAndAddAnother(e.target.checked)}
              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
            />
            <span className="ml-2 text-sm text-gray-700">Save & Add Another</span>
          </label>
          
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => navigate('/products')}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || createMutation.isPending}
              className="btn-primary"
            >
              {isSubmitting || createMutation.isPending ? 'Saving...' : 'Save Product'}
            </button>
          </div>
        </div>
      </form>
      
      {createMutation.isSuccess && createMutation.data && (
        <div className="mt-6 card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">QR Code Generated!</h3>
          {createMutation.data.qrCodePath && (
            <img
              src={createMutation.data.qrCodePath}
              alt="QR Code"
              className="h-48 w-48 mx-auto"
            />
          )}
          <p className="text-center mt-4 text-sm text-gray-600">
            Product ID: {createMutation.data.id}
          </p>
        </div>
      )}
    </div>
  );
}