import { useState, useEffect } from 'react';
import Modal from '../components/Modal';
import Table from '../components/Table';

const API_URL = 'http://localhost:4000/api';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    ProdDesc: '',
    supplierIDs: []
  });

  useEffect(() => {
    fetchProducts();
    fetchSuppliers();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/products`);
      const data = await response.json();
      setProducts(data);
    } catch (error) {
      alert('Error fetching products: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchSuppliers = async () => {
    try {
      const response = await fetch(`${API_URL}/suppliers`);
      const data = await response.json();
      setSuppliers(data);
    } catch (error) {
      alert('Error fetching suppliers: ' + error.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.supplierIDs.length === 0) {
      alert('Please select at least one supplier for this product.');
      return;
    }
    
    try {
      const url = editingProduct
        ? `${API_URL}/products/${editingProduct.productID}`
        : `${API_URL}/products`;
      
      const response = await fetch(url, {
        method: editingProduct ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save product');
      }

      await fetchProducts();
      setIsModalOpen(false);
      setEditingProduct(null);
      setFormData({ ProdDesc: '', supplierIDs: [] });
    } catch (error) {
      alert('Error saving product: ' + error.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
      const response = await fetch(`${API_URL}/products/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Failed to delete product');

      await fetchProducts();
    } catch (error) {
      alert('Error deleting product: ' + error.message);
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      ProdDesc: product.ProdDesc,
      supplierIDs: product.suppliers.map(s => s.supplierID)
    });
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setEditingProduct(null);
    setFormData({ ProdDesc: '', supplierIDs: [] });
    setIsModalOpen(true);
  };

  const filteredProducts = products.filter(product =>
    product.ProdDesc.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.productID.toString().includes(searchTerm)
  );

  const columns = [
    { key: 'productID', label: 'Product ID' },
    { key: 'ProdDesc', label: 'Description' },
    { 
      key: 'suppliers', 
      label: 'Suppliers',
      render: (product) => (
        <div className="flex flex-wrap gap-2">
          {product.suppliers.map(s => (
            <span key={s.supplier.supplierID} className="px-3 py-1 bg-gradient-to-r from-orange-400 to-amber-400 text-white rounded-lg text-xs font-bold shadow-md">
              {s.supplier.supplierDesc}
            </span>
          ))}
        </div>
      )
    }
  ];

  return (
    <div className="max-w-7xl mx-auto">
      <div className="glass-card rounded-3xl shadow-2xl p-8 border-2 border-white/20">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-4xl font-black bg-gradient-to-r from-pink-500 via-rose-500 to-red-500 bg-clip-text text-transparent">
              📦 Product Management
            </h2>
            <p className="text-gray-600 mt-2 font-medium">Manage products and supplier associations</p>
          </div>
          <button
            onClick={handleAdd}
            className="btn-primary bg-gradient-to-r from-pink-500 via-rose-500 to-red-500 hover:from-pink-600 hover:via-rose-600 hover:to-red-600"
          >
            ➕ Add Product
          </button>
        </div>

        <div className="mb-8">
          <div className="relative">
            <input
              type="text"
              placeholder="🔍 Search products by description or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-modern"
            />
            <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-pink-500"></div>
            <p className="mt-6 text-xl text-gray-600 font-semibold">Loading products...</p>
          </div>
        ) : (
          <Table
            columns={columns}
            data={filteredProducts}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingProduct(null);
          setFormData({ ProdDesc: '', supplierIDs: [] });
        }}
        title={editingProduct ? 'Edit Product' : 'Add Product'}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-3">
              Product Description <span className="text-red-500 text-lg">*</span>
            </label>
            <input
              type="text"
              value={formData.ProdDesc}
              onChange={(e) => setFormData({ ...formData, ProdDesc: e.target.value })}
              className="w-full px-5 py-4 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-pink-200 focus:border-pink-400 transition-all duration-200 bg-gray-50 focus:bg-white font-medium"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-3">
              Suppliers <span className="text-red-500 text-lg">*</span>
            </label>
            <div className="border-2 border-gray-200 rounded-xl p-4 max-h-64 overflow-y-auto bg-gray-50">
              {suppliers.map(supplier => (
                <label key={supplier.supplierID} className="flex items-center gap-3 py-3 px-3 hover:bg-gradient-to-r hover:from-pink-50 hover:to-rose-50 rounded-lg cursor-pointer transition-all duration-200 group">
                  <input
                    type="checkbox"
                    checked={formData.supplierIDs.includes(supplier.supplierID)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setFormData({
                          ...formData,
                          supplierIDs: [...formData.supplierIDs, supplier.supplierID]
                        });
                      } else {
                        setFormData({
                          ...formData,
                          supplierIDs: formData.supplierIDs.filter(id => id !== supplier.supplierID)
                        });
                      }
                    }}
                    className="w-5 h-5 text-pink-600 rounded focus:ring-pink-500 cursor-pointer"
                  />
                  <span className="text-sm font-medium text-gray-700 group-hover:text-pink-600 transition-colors">{supplier.supplierDesc}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex gap-4 pt-6 border-t-2 border-gray-100">
            <button
              type="submit"
              className="flex-1 px-6 py-4 bg-gradient-to-r from-pink-600 via-rose-600 to-red-600 text-white rounded-xl hover:from-pink-700 hover:via-rose-700 hover:to-red-700 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-105 active:scale-95 font-bold text-lg"
            >
              {editingProduct ? '✔️ Update' : '✨ Create'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsModalOpen(false);
                setEditingProduct(null);
                setFormData({ ProdDesc: '', supplierIDs: [] });
              }}
              className="flex-1 px-6 py-4 bg-gradient-to-r from-gray-400 to-gray-500 text-white rounded-xl hover:from-gray-500 hover:to-gray-600 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95 font-bold text-lg"
            >
              ❌ Cancel
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
