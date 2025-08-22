import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { productService } from '../services/api';

interface ProductDetailProps {
  isPublic?: boolean;
}

export default function ProductDetail({ isPublic = false }: ProductDetailProps) {
  const { id, productId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const actualId = id || productId;

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', actualId],
    queryFn: () => productService.getProduct(actualId!),
    enabled: !!actualId,
  });

  const deleteMutation = useMutation({
    mutationFn: () => productService.deleteProduct(actualId!),
    onSuccess: () => {
      toast.success('Product deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['products'] });
      navigate('/products');
    },
    onError: () => {
      toast.error('Failed to delete product');
    },
  });

  const regenerateQRMutation = useMutation({
    mutationFn: () => productService.regenerateQR(actualId!),
    onSuccess: () => {
      toast.success('QR code regenerated successfully');
      queryClient.invalidateQueries({ queryKey: ['product', actualId] });
    },
    onError: () => {
      toast.error('Failed to regenerate QR code');
    },
  });

  const handlePrint = () => {
    window.print();
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      deleteMutation.mutate();
    }
  };

  if (isLoading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  if (!product) {
    return (
      <div className="card text-center py-8">
        <p className="text-gray-500 mb-4">Product not found</p>
        {!isPublic && (
          <Link to="/products" className="text-primary-600 hover:text-primary-700">
            Back to products
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {!isPublic && (
        <div className="mb-6">
          <Link to="/products" className="text-primary-600 hover:text-primary-700">
            ← Back to products
          </Link>
        </div>
      )}

      <div className="card">
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            {product.photoPath ? (
              <img
                src={product.photoPath}
                alt={product.name}
                className="w-full h-auto rounded-lg"
              />
            ) : (
              <div className="w-full h-64 bg-gray-200 rounded-lg flex items-center justify-center">
                <span className="text-6xl">📦</span>
              </div>
            )}
          </div>

          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">{product.name}</h1>
            
            <div className="space-y-3 mb-6">
              <div>
                <span className="text-sm text-gray-500">Product Code:</span>
                <p className="text-lg font-medium">{product.code}</p>
              </div>
              
              {product.barcode && (
                <div>
                  <span className="text-sm text-gray-500">Barcode:</span>
                  <p className="text-lg font-medium">{product.barcode}</p>
                </div>
              )}
              
              <div>
                <span className="text-sm text-gray-500">Date Added:</span>
                <p className="text-lg font-medium">
                  {new Date(product.dateAdded).toLocaleDateString()}
                </p>
              </div>
            </div>

            {!isPublic && (
              <div className="flex gap-3">
                <button
                  onClick={handlePrint}
                  className="btn-primary"
                >
                  Print Label
                </button>
                <button
                  onClick={() => regenerateQRMutation.mutate()}
                  disabled={regenerateQRMutation.isPending}
                  className="btn-secondary"
                >
                  Regenerate QR
                </button>
                <button
                  onClick={handleDelete}
                  disabled={deleteMutation.isPending}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>

        {product.qrCodePath && (
          <div className="mt-8 text-center print-area">
            <h3 className="text-lg font-semibold mb-4">QR Code</h3>
            <img
              src={product.qrCodePath}
              alt="QR Code"
              className="h-64 w-64 mx-auto"
            />
            <p className="mt-2 text-sm text-gray-600">{product.code}</p>
          </div>
        )}
      </div>

      {isPublic && (
        <div className="mt-6 text-center">
          <Link to="/scan" className="btn-primary">
            Scan Another Product
          </Link>
        </div>
      )}
    </div>
  );
}