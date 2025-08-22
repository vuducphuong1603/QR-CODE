import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { productService } from '../services/api';

export default function Search() {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Debounce search input
  useState(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 300);
    
    return () => clearTimeout(timer);
  });

  const { data, isLoading } = useQuery({
    queryKey: ['products', { search: debouncedSearch }],
    queryFn: () => productService.getProducts({ search: debouncedSearch, limit: 20 }),
    enabled: debouncedSearch.length > 0,
  });

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Search Products</h1>

      <div className="card mb-6">
        <div className="relative">
          <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
            🔍
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by product name or code..."
            className="input-field pl-10"
            autoFocus
          />
        </div>
      </div>

      {isLoading && (
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          <p className="mt-2 text-gray-600">Searching...</p>
        </div>
      )}

      {data?.products && data.products.length > 0 && (
        <div className="space-y-4">
          {data.products.map((product) => (
            <Link
              key={product.id}
              to={`/products/${product.id}`}
              className="card block hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center gap-4">
                {product.photoPath ? (
                  <img
                    src={product.photoPath}
                    alt={product.name}
                    className="h-16 w-16 rounded-lg object-cover"
                  />
                ) : (
                  <div className="h-16 w-16 rounded-lg bg-gray-200 flex items-center justify-center">
                    <span className="text-2xl">📦</span>
                  </div>
                )}
                
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {product.name}
                  </h3>
                  <p className="text-sm text-gray-600">
                    Code: {product.code}
                  </p>
                  {product.barcode && (
                    <p className="text-sm text-gray-500">
                      Barcode: {product.barcode}
                    </p>
                  )}
                </div>
                
                <div className="text-right">
                  <p className="text-sm text-gray-500">
                    Added: {new Date(product.dateAdded).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {debouncedSearch && data?.products && data.products.length === 0 && (
        <div className="card text-center py-8">
          <p className="text-gray-500">No products found for "{debouncedSearch}"</p>
          <Link to="/products/add" className="text-primary-600 hover:text-primary-700 mt-2 inline-block">
            Add a new product
          </Link>
        </div>
      )}

      {!debouncedSearch && (
        <div className="text-center py-8 text-gray-500">
          <p>Start typing to search for products</p>
        </div>
      )}
    </div>
  );
}