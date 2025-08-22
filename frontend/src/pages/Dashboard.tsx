import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { productService } from '../services/api';

export default function Dashboard() {
  const { data: productsData } = useQuery({
    queryKey: ['products', { limit: 10 }],
    queryFn: () => productService.getProducts({ limit: 10 }),
  });

  const quickActions = [
    { title: 'Scan QR Code', href: '/scanner', icon: '📷', color: 'bg-blue-500' },
    { title: 'Add Product', href: '/products/add', icon: '➕', color: 'bg-green-500' },
    { title: 'Search Products', href: '/search', icon: '🔍', color: 'bg-purple-500' },
    { title: 'Import Products', href: '/import', icon: '📤', color: 'bg-orange-500' },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>
      
      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {quickActions.map((action) => (
          <Link
            key={action.title}
            to={action.href}
            className="relative group"
          >
            <div className={`${action.color} rounded-lg p-6 text-white transform transition-transform group-hover:scale-105`}>
              <div className="text-4xl mb-2">{action.icon}</div>
              <h3 className="text-lg font-semibold">{action.title}</h3>
            </div>
          </Link>
        ))}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Total Products</h3>
          <p className="text-3xl font-bold text-primary-600">
            {productsData?.pagination.total || 0}
          </p>
        </div>
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Recent Scans</h3>
          <p className="text-3xl font-bold text-green-600">0</p>
        </div>
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Active Today</h3>
          <p className="text-3xl font-bold text-blue-600">0</p>
        </div>
      </div>

      {/* Recent Products */}
      <div className="card">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Recent Products</h2>
          <Link to="/products" className="text-primary-600 hover:text-primary-700">
            View all →
          </Link>
        </div>
        
        {productsData?.products && productsData.products.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Product
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Code
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date Added
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {productsData.products.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {product.photoPath && (
                          <img 
                            src={product.photoPath} 
                            alt={product.name}
                            className="h-10 w-10 rounded-lg object-cover mr-3"
                          />
                        )}
                        <div className="text-sm font-medium text-gray-900">
                          {product.name}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {product.code}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(product.dateAdded).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <Link
                        to={`/products/${product.id}`}
                        className="text-primary-600 hover:text-primary-900"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            No products added yet. 
            <Link to="/products/add" className="text-primary-600 hover:text-primary-700 ml-1">
              Add your first product
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}