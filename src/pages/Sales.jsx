import { useState, useEffect } from 'react';
import Modal from '../components/Modal';
import Table from '../components/Table';

const API_URL = 'http://localhost:4000/api';

export default function Sales() {
  const [sales, setSales] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [cashiers, setCashiers] = useState([]);
  const [products, setProducts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSale, setEditingSale] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    custID: '',
    cashierID: '',
    salesDate: new Date().toISOString().split('T')[0],
    items: [{ productID: '', quantity: 1, unitPrice: 0 }]
  });

  useEffect(() => {
    fetchSales();
    fetchCustomers();
    fetchCashiers();
    fetchProducts();
  }, []);

  const fetchSales = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/sales`);
      const data = await response.json();
      setSales(data);
    } catch (error) {
      alert('Error fetching sales: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomers = async () => {
    try {
      const response = await fetch(`${API_URL}/customers`);
      const data = await response.json();
      setCustomers(data);
    } catch (error) {
      alert('Error fetching customers: ' + error.message);
    }
  };

  const fetchCashiers = async () => {
    try {
      const response = await fetch(`${API_URL}/cashiers`);
      const data = await response.json();
      setCashiers(data);
    } catch (error) {
      alert('Error fetching cashiers: ' + error.message);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await fetch(`${API_URL}/products`);
      const data = await response.json();
      setProducts(data);
    } catch (error) {
      alert('Error fetching products: ' + error.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.custID || !formData.cashierID || formData.items.length === 0) {
      alert('Please fill all required fields and add at least one item');
      return;
    }

    try {
      const url = editingSale
        ? `${API_URL}/sales/${editingSale.salesID}`
        : `${API_URL}/sales`;
      
      const response = await fetch(url, {
        method: editingSale ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!response.ok) throw new Error('Failed to save sale');

      await fetchSales();
      setIsModalOpen(false);
      setEditingSale(null);
      resetForm();
    } catch (error) {
      alert('Error saving sale: ' + error.message);
    }
  };

  const resetForm = () => {
    setFormData({
      custID: '',
      cashierID: '',
      salesDate: new Date().toISOString().split('T')[0],
      items: [{ productID: '', quantity: 1, unitPrice: 0 }]
    });
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this sale?')) return;

    try {
      const response = await fetch(`${API_URL}/sales/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Failed to delete sale');

      await fetchSales();
    } catch (error) {
      alert('Error deleting sale: ' + error.message);
    }
  };

  const handleEdit = (sale) => {
    setEditingSale(sale);
    setFormData({
      custID: sale.custID,
      cashierID: sale.cashierID,
      salesDate: new Date(sale.salesDate).toISOString().split('T')[0],
      items: sale.salesItems.map(item => ({
        productID: item.productID,
        quantity: item.quantity,
        unitPrice: parseFloat(item.unitPrice)
      }))
    });
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setEditingSale(null);
    resetForm();
    setIsModalOpen(true);
  };

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { productID: '', quantity: 1, unitPrice: 0 }]
    });
  };

  const removeItem = (index) => {
    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index)
    });
  };

  const updateItem = (index, field, value) => {
    const newItems = [...formData.items];
    newItems[index][field] = value;
    setFormData({ ...formData, items: newItems });
  };

  const filteredSales = sales.filter(sale =>
    sale.status !== 'Inactive' && (
      sale.salesID.toString().includes(searchTerm) ||
      sale.customer.firstFName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sale.customer.lastLName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sale.cashier.cashierFName.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const columns = [
    { key: 'salesID', label: 'Sale ID' },
    { 
      key: 'customer', 
      label: 'Customer',
      render: (sale) => `${sale.customer.firstFName} ${sale.customer.lastLName}`
    },
    { 
      key: 'cashier', 
      label: 'Cashier',
      render: (sale) => `${sale.cashier.cashierFName} ${sale.cashier.cashierLName}`
    },
    { 
      key: 'salesDate', 
      label: 'Date',
      render: (sale) => new Date(sale.salesDate).toLocaleDateString()
    },
    { 
      key: 'status', 
      label: 'Status',
      render: (sale) => (
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
          sale.status === 'Active' 
            ? 'bg-green-100 text-green-800' 
            : 'bg-gray-100 text-gray-800'
        }`}>
          {sale.status}
        </span>
      )
    },
    { 
      key: 'items', 
      label: 'Items',
      render: (sale) => (
        <div className="text-sm">
          {sale.salesItems.map((item, idx) => (
            <div key={idx} className="py-0.5">
              {item.product.ProdDesc} (×{item.quantity})
            </div>
          ))}
        </div>
      )
    },
    { 
      key: 'total', 
      label: 'Total',
      render: (sale) => {
        const total = sale.salesItems.reduce((sum, item) => 
          sum + (parseFloat(item.unitPrice) * parseInt(item.quantity)), 0
        );
        return <span className="font-semibold text-green-600">₱{total.toFixed(2)}</span>;
      }
    }
  ];

  return (
    <div className="max-w-7xl mx-auto">
      <div className="glass-card rounded-3xl shadow-2xl p-8 border-2 border-white/20">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-4xl font-black bg-gradient-to-r from-indigo-500 via-blue-500 to-sky-500 bg-clip-text text-transparent">
              🛒 Sales Management
            </h2>
            <p className="text-gray-600 mt-2 font-medium">Process and track sales transactions</p>
          </div>
          <button
            onClick={handleAdd}
            className="btn-primary bg-gradient-to-r from-indigo-500 via-blue-500 to-sky-500 hover:from-indigo-600 hover:via-blue-600 hover:to-sky-600"
          >
            ➕ New Sale
          </button>
        </div>

        <div className="mb-8">
          <div className="relative">
            <input
              type="text"
              placeholder="🔍 Search sales by ID, customer, or cashier..."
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
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-indigo-500"></div>
            <p className="mt-6 text-xl text-gray-600 font-semibold">Loading sales...</p>
          </div>
        ) : filteredSales.length === 0 ? (
          <div className="text-center py-20">
            <div className="inline-block p-8 glass-card rounded-3xl">
              <div className="text-8xl mb-6 animate-bounce">📋</div>
              <p className="text-2xl font-semibold text-gray-700">No sales available</p>
              <p className="text-gray-500 mt-2">Create your first sale to get started</p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-100">
                <tr>
                  {columns.map((column) => (
                    <th
                      key={column.key}
                      className="px-6 py-3 text-left text-sm font-semibold text-slate-700"
                    >
                      {column.label}
                    </th>
                  ))}
                  <th className="px-6 py-3 text-right text-sm font-semibold text-slate-700">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredSales.map((sale) => (
                  <tr key={sale.salesID} className="hover:bg-slate-50 transition-colors">
                    {columns.map((column) => (
                      <td key={column.key} className="px-6 py-4 text-sm text-slate-700">
                        {column.render ? column.render(sale) : sale[column.key]}
                      </td>
                    ))}
                    <td className="px-6 py-4 text-right text-sm">
                      <button
                        onClick={() => handleEdit(sale)}
                        className="px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors mr-2 font-medium"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(sale.salesID)}
                        className="px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors font-medium"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-slate-100 font-bold">
                <tr>
                  <td colSpan="6" className="px-6 py-3 text-right text-slate-700">
                    Grand Total:
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-700">
                    <span className="font-semibold text-green-600">
                      ₱{filteredSales.reduce((sum, sale) => 
                        sum + sale.salesItems.reduce((itemSum, item) => 
                          itemSum + (parseFloat(item.unitPrice) * parseInt(item.quantity)), 0
                        ), 0
                      ).toFixed(2)}
                    </span>
                  </td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingSale(null);
          resetForm();
        }}
        title={editingSale ? 'Edit Sale' : 'New Sale'}
        size="large"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-3">
                Customer <span className="text-red-500 text-lg">*</span>
              </label>
              <select
                value={formData.custID}
                onChange={(e) => setFormData({ ...formData, custID: e.target.value })}
                className="w-full px-5 py-4 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-indigo-200 focus:border-indigo-400 transition-all duration-200 bg-gray-50 focus:bg-white font-medium cursor-pointer"
                required
              >
                <option value="">Select Customer</option>
                {customers.map(customer => (
                  <option key={customer.custID} value={customer.custID}>
                    {customer.firstFName} {customer.lastLName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-3">
                Cashier <span className="text-red-500 text-lg">*</span>
              </label>
              <select
                value={formData.cashierID}
                onChange={(e) => setFormData({ ...formData, cashierID: e.target.value })}
                className="w-full px-5 py-4 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-indigo-200 focus:border-indigo-400 transition-all duration-200 bg-gray-50 focus:bg-white font-medium cursor-pointer"
                required
              >
                <option value="">Select Cashier</option>
                {cashiers.map(cashier => (
                  <option key={cashier.cashierID} value={cashier.cashierID}>
                    {cashier.cashierFName} {cashier.cashierLName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-3">
                Date <span className="text-red-500 text-lg">*</span>
              </label>
              <input
                type="date"
                value={formData.salesDate}
                onChange={(e) => setFormData({ ...formData, salesDate: e.target.value })}
                className="w-full px-5 py-4 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-indigo-200 focus:border-indigo-400 transition-all duration-200 bg-gray-50 focus:bg-white font-medium"
                required
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-4">
              <label className="block text-sm font-bold text-gray-700">
                Items <span className="text-red-500 text-lg">*</span>
              </label>
              <button
                type="button"
                onClick={addItem}
                className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-green-500 text-white rounded-lg text-sm font-semibold hover:from-emerald-600 hover:to-green-600 shadow-md hover:shadow-lg transition-all transform hover:scale-105"
              >
                ➕ Add Item
              </button>
            </div>

            <div className="space-y-4 max-h-96 overflow-y-auto p-2">
              {formData.items.map((item, index) => {
                // Get list of already selected product IDs excluding current item
                const selectedProductIDs = formData.items
                  .map((itm, idx) => idx !== index ? itm.productID : null)
                  .filter(id => id);
                
                // Filter available products
                const availableProducts = products.filter(
                  product => !selectedProductIDs.includes(product.productID.toString())
                );

                return (
                  <div key={index} className="flex gap-3 items-start bg-gradient-to-r from-purple-50 to-pink-50 p-4 rounded-xl border-2 border-purple-100 shadow-md">
                    <div className="flex-1">
                      <select
                        value={item.productID}
                        onChange={(e) => updateItem(index, 'productID', e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 bg-white"
                        required
                      >
                        <option value="">Select Product</option>
                        {availableProducts.map(product => (
                          <option key={product.productID} value={product.productID}>
                            {product.ProdDesc}
                          </option>
                        ))}
                        {item.productID && !availableProducts.find(p => p.productID.toString() === item.productID) && (
                          <option key={item.productID} value={item.productID}>
                            {products.find(p => p.productID.toString() === item.productID)?.ProdDesc || 'Selected Product'}
                          </option>
                        )}
                      </select>
                    </div>
                    <div className="w-28">
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                        placeholder="Qty"
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 bg-white"
                        required
                      />
                    </div>
                    <div className="w-36">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={item.unitPrice}
                        onChange={(e) => updateItem(index, 'unitPrice', e.target.value)}
                        placeholder="Price"
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 bg-white"
                        required
                      />
                    </div>
                    {formData.items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItem(index)}
                        className="px-4 py-3 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-lg hover:from-red-600 hover:to-pink-600 text-sm font-bold shadow-md hover:shadow-lg transition-all"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex gap-4 pt-6 border-t-2 border-gray-100">
            <button
              type="submit"
              className="flex-1 px-6 py-4 bg-gradient-to-r from-indigo-600 via-blue-600 to-sky-600 text-white rounded-xl hover:from-indigo-700 hover:via-blue-700 hover:to-sky-700 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-105 active:scale-95 font-bold text-lg"
            >
              {editingSale ? '✔️ Update Sale' : '✨ Create Sale'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsModalOpen(false);
                setEditingSale(null);
                resetForm();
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
