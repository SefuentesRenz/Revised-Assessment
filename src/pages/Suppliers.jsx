import { useState, useEffect } from 'react';
import Modal from '../components/Modal';
import Table from '../components/Table';
import Form from '../components/Form';

const API_URL = 'http://localhost:4000/api';

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const fetchSuppliers = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/suppliers`);
      const data = await response.json();
      setSuppliers(data);
    } catch (error) {
      alert('Error fetching suppliers: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (formData) => {
    try {
      const url = editingSupplier
        ? `${API_URL}/suppliers/${editingSupplier.supplierID}`
        : `${API_URL}/suppliers`;
      
      const response = await fetch(url, {
        method: editingSupplier ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save supplier');
      }

      await fetchSuppliers();
      setIsModalOpen(false);
      setEditingSupplier(null);
    } catch (error) {
      alert('Error saving supplier: ' + error.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this supplier?')) return;

    try {
      const response = await fetch(`${API_URL}/suppliers/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Failed to delete supplier');

      await fetchSuppliers();
    } catch (error) {
      alert('Error deleting supplier: ' + error.message);
    }
  };

  const handleEdit = (supplier) => {
    setEditingSupplier(supplier);
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setEditingSupplier(null);
    setIsModalOpen(true);
  };

  const filteredSuppliers = suppliers.filter(supplier =>
    supplier.supplierDesc.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (supplier.supplierType && supplier.supplierType.toLowerCase().includes(searchTerm.toLowerCase())) ||
    supplier.supplierID.toString().includes(searchTerm)
  );

  const columns = [
    { key: 'supplierID', label: 'Supplier ID' },
    { key: 'supplierDesc', label: 'Description' },
    { key: 'supplierType', label: 'Type' }
  ];

  const formFields = [
    { name: 'supplierDesc', label: 'Supplier Description', type: 'text', required: true },
    { name: 'supplierType', label: 'Supplier Type', type: 'text', required: false }
  ];

  return (
    <div className="max-w-7xl mx-auto">
      <div className="glass-card rounded-3xl shadow-2xl p-8 border-2 border-white/20">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-4xl font-black bg-gradient-to-r from-orange-500 via-amber-500 to-yellow-500 bg-clip-text text-transparent">
              🏭 Supplier Management
            </h2>
            <p className="text-gray-600 mt-2 font-medium">Maintain supplier database and relationships</p>
          </div>
          <button
            onClick={handleAdd}
            className="btn-primary bg-gradient-to-r from-orange-500 via-amber-500 to-yellow-500 hover:from-orange-600 hover:via-amber-600 hover:to-yellow-600"
          >
            ➕ Add Supplier
          </button>
        </div>

        <div className="mb-8">
          <div className="relative">
            <input
              type="text"
              placeholder="🔍 Search suppliers by description, type, or ID..."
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
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-orange-500"></div>
            <p className="mt-6 text-xl text-gray-600 font-semibold">Loading suppliers...</p>
          </div>
        ) : (
          <Table
            columns={columns}
            data={filteredSuppliers}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingSupplier(null);
        }}
        title={editingSupplier ? 'Edit Supplier' : 'Add Supplier'}
      >
        <Form
          fields={formFields}
          initialData={editingSupplier}
          onSubmit={handleSubmit}
          onCancel={() => {
            setIsModalOpen(false);
            setEditingSupplier(null);
          }}
        />
      </Modal>
    </div>
  );
}
