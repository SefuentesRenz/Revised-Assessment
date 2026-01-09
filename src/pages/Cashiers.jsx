import { useState, useEffect } from 'react';
import Modal from '../components/Modal';
import Table from '../components/Table';
import Form from '../components/Form';

const API_URL = 'http://localhost:4000/api';

export default function Cashiers() {
  const [cashiers, setCashiers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCashier, setEditingCashier] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCashiers();
  }, []);

  const fetchCashiers = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/cashiers`);
      const data = await response.json();
      setCashiers(data);
    } catch (error) {
      alert('Error fetching cashiers: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (formData) => {
    try {
      const url = editingCashier
        ? `${API_URL}/cashiers/${editingCashier.cashierID}`
        : `${API_URL}/cashiers`;
      
      const response = await fetch(url, {
        method: editingCashier ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save cashier');
      }

      await fetchCashiers();
      setIsModalOpen(false);
      setEditingCashier(null);
    } catch (error) {
      alert('Error saving cashier: ' + error.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this cashier?')) return;

    try {
      const response = await fetch(`${API_URL}/cashiers/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Failed to delete cashier');

      await fetchCashiers();
    } catch (error) {
      alert('Error deleting cashier: ' + error.message);
    }
  };

  const handleEdit = (cashier) => {
    setEditingCashier(cashier);
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setEditingCashier(null);
    setIsModalOpen(true);
  };

  const filteredCashiers = cashiers.filter(cashier =>
    cashier.cashierFName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cashier.cashierLName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cashier.cashierID.toString().includes(searchTerm)
  );

  const columns = [
    { key: 'cashierID', label: 'Cashier ID' },
    { key: 'cashierFName', label: 'First Name' },
    { key: 'cashierLName', label: 'Last Name' }
  ];

  const formFields = [
    { name: 'cashierFName', label: 'First Name', type: 'text', required: true },
    { name: 'cashierLName', label: 'Last Name', type: 'text', required: true }
  ];

  return (
    <div className="max-w-7xl mx-auto">
      <div className="glass-card rounded-3xl shadow-2xl p-8 border-2 border-white/20">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-4xl font-black bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 bg-clip-text text-transparent">
              💼 Cashier Management
            </h2>
            <p className="text-gray-600 mt-2 font-medium">Manage and track cashier records</p>
          </div>
          <button
            onClick={handleAdd}
            className="btn-primary bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 hover:from-violet-600 hover:via-purple-600 hover:to-fuchsia-600"
          >
            ➕ Add Cashier
          </button>
        </div>

        <div className="mb-8">
          <div className="relative">
            <input
              type="text"
              placeholder="🔍 Search cashiers by name or ID..."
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
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-purple-500"></div>
            <p className="mt-6 text-xl text-gray-600 font-semibold">Loading cashiers...</p>
          </div>
        ) : (
          <Table
            columns={columns}
            data={filteredCashiers}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingCashier(null);
        }}
        title={editingCashier ? 'Edit Cashier' : 'Add Cashier'}
      >
        <Form
          fields={formFields}
          initialData={editingCashier}
          onSubmit={handleSubmit}
          onCancel={() => {
            setIsModalOpen(false);
            setEditingCashier(null);
          }}
        />
      </Modal>
    </div>
  );
}
