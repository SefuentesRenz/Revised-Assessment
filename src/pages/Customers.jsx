import { useState, useEffect } from 'react';
import Modal from '../components/Modal';
import Table from '../components/Table';
import Form from '../components/Form';

const API_URL = 'http://localhost:4000/api';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/customers`);
      const data = await response.json();
      setCustomers(data);
    } catch (error) {
      alert('Error fetching customers: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (formData) => {
    try {
      const url = editingCustomer
        ? `${API_URL}/customers/${editingCustomer.custID}`
        : `${API_URL}/customers`;
      
      const response = await fetch(url, {
        method: editingCustomer ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save customer');
      }

      await fetchCustomers();
      setIsModalOpen(false);
      setEditingCustomer(null);
    } catch (error) {
      alert('Error saving customer: ' + error.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this customer?')) return;

    try {
      const response = await fetch(`${API_URL}/customers/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Failed to delete customer');

      await fetchCustomers();
    } catch (error) {
      alert('Error deleting customer: ' + error.message);
    }
  };

  const handleEdit = (customer) => {
    setEditingCustomer(customer);
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setEditingCustomer(null);
    setIsModalOpen(true);
  };

  const filteredCustomers = customers.filter(customer =>
    customer.firstFName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.lastLName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.custID.toString().includes(searchTerm)
  );

  const columns = [
    { key: 'custID', label: 'Customer ID' },
    { key: 'firstFName', label: 'First Name' },
    { key: 'lastLName', label: 'Last Name' }
  ];

  const formFields = [
    { name: 'firstFName', label: 'First Name', type: 'text', required: true },
    { name: 'lastLName', label: 'Last Name', type: 'text', required: true }
  ];

  return (
    <div className="max-w-7xl mx-auto">
      <div className="glass-card rounded-3xl shadow-2xl p-8 border-2 border-white/20">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-4xl font-black bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 bg-clip-text text-transparent">
              👥 Customer Management
            </h2>
            <p className="text-gray-600 mt-2 font-medium">Manage and track customer information</p>
          </div>
          <button
            onClick={handleAdd}
            className="btn-primary bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-600 hover:via-teal-600 hover:to-cyan-600"
          >
            ➕ Add Customer
          </button>
        </div>

        <div className="mb-8">
          <div className="relative">
            <input
              type="text"
              placeholder="🔍 Search customers by name or ID..."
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
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-gradient-to-r from-emerald-500 to-cyan-500"></div>
            <p className="mt-6 text-xl text-gray-600 font-semibold">Loading customers...</p>
          </div>
        ) : (
          <Table
            columns={columns}
            data={filteredCustomers}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingCustomer(null);
        }}
        title={editingCustomer ? 'Edit Customer' : 'Add Customer'}
      >
        <Form
          fields={formFields}
          initialData={editingCustomer}
          onSubmit={handleSubmit}
          onCancel={() => {
            setIsModalOpen(false);
            setEditingCustomer(null);
          }}
        />
      </Modal>
    </div>
  );
}
