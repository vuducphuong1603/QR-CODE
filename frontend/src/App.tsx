import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import AddProduct from './pages/AddProduct';
import ProductDetail from './pages/ProductDetail';
import Scanner from './pages/Scanner';
import PublicScan from './pages/PublicScan';
import Import from './pages/Import';
import Search from './pages/Search';

function App() {
  return (
    <Routes>
      <Route path="/scan" element={<PublicScan />} />
      <Route path="/scan/:productId" element={<ProductDetail isPublic />} />
      <Route path="/" element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="products" element={<Products />} />
        <Route path="products/add" element={<AddProduct />} />
        <Route path="products/:id" element={<ProductDetail />} />
        <Route path="scanner" element={<Scanner />} />
        <Route path="import" element={<Import />} />
        <Route path="search" element={<Search />} />
      </Route>
    </Routes>
  );
}

export default App;