import { useState, useEffect } from 'react';

const API_URL = 'http://localhost:4000/api';

export default function SalesReport() {
  const [report, setReport] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState('salesID');
  const [sortOrder, setSortOrder] = useState('desc');

  useEffect(() => {
    fetchReport();
  }, []);

  const fetchReport = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/sales-report`);
      const data = await response.json();
      setReport(data);
    } catch (error) {
      alert('Error fetching report: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredReport = report.filter(row =>
    row.salesID.toString().includes(searchTerm) ||
    row.custFName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    row.custLName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    row.prodDesc.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (row.supplierDesc && row.supplierDesc.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const sortedReport = [...filteredReport].sort((a, b) => {
    let aVal = a[sortField];
    let bVal = b[sortField];
    
    if (sortField === 'salesDate') {
      aVal = new Date(aVal);
      bVal = new Date(bVal);
    }
    
    if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const exportToCSV = () => {
    const headers = ['SalesID', 'CustID', 'CustFName', 'CustLName', 'ProductID', 'ProdDesc', 'SalesDate', 'CashierID', 'CashierFName', 'CashierLName', 'SupplierID', 'SupplierDesc', 'Status'];
    const csvContent = [
      headers.join(','),
      ...sortedReport.map(row => [
        row.salesID,
        row.custID,
        row.custFName,
        row.custLName,
        row.productID,
        `"${row.prodDesc}"`,
        new Date(row.salesDate).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: '2-digit' }),
        row.cashierID,
        row.cashierFName,
        row.cashierLName,
        row.supplierID || '',
        row.supplierDesc ? `"${row.supplierDesc}"` : '',
        row.status
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sales-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="glass-card rounded-3xl shadow-2xl p-8 border-2 border-white/20">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-4xl font-black bg-gradient-to-r from-fuchsia-500 via-pink-500 to-rose-500 bg-clip-text text-transparent">
              📊 Sales Report
            </h2>
            <p className="text-gray-600 mt-2 font-medium text-lg">Comprehensive sales transaction report</p>
          </div>
          <button
            onClick={exportToCSV}
            className="btn-primary bg-gradient-to-r from-fuchsia-500 via-pink-500 to-rose-500 hover:from-fuchsia-600 hover:via-pink-600 hover:to-rose-600 flex items-center gap-3"
          >
            <span className="text-xl">📥</span>
            Export CSV
          </button>
        </div>

        <div className="mb-8">
          <div className="relative">
            <input
              type="text"
              placeholder="🔍 Search report by ID, customer, product, supplier..."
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
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-fuchsia-500"></div>
            <p className="mt-6 text-xl text-gray-600 font-semibold">Loading report...</p>
          </div>
        ) : sortedReport.length === 0 ? (
          <div className="text-center py-20">
            <div className="inline-block p-8 glass-card rounded-3xl">
              <div className="text-8xl mb-6 animate-bounce">📊</div>
              <p className="text-2xl font-semibold text-gray-700">No sales data available</p>
              <p className="text-gray-500 mt-2">Sales will appear here once transactions are made</p>
            </div>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border-2 border-white/30 shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gradient-to-r from-purple-600 via-pink-600 to-indigo-600">
                  <tr>
                    <th className="px-4 py-4 text-left font-bold text-white uppercase tracking-wider cursor-pointer hover:bg-white/10 transition-colors" onClick={() => handleSort('salesID')}>
                      SalesID {sortField === 'salesID' && (sortOrder === 'asc' ? '↑' : '↓')}
                    </th>
                    <th className="px-4 py-4 text-left font-bold text-white uppercase tracking-wider">
                      CustID
                    </th>
                    <th className="px-4 py-4 text-left font-bold text-white uppercase tracking-wider">
                      CustFName
                    </th>
                    <th className="px-4 py-4 text-left font-bold text-white uppercase tracking-wider">
                      CustLName
                    </th>
                    <th className="px-4 py-4 text-left font-bold text-white uppercase tracking-wider">
                      ProductID
                    </th>
                    <th className="px-4 py-4 text-left font-bold text-white uppercase tracking-wider">
                      ProdDesc
                    </th>
                    <th className="px-4 py-4 text-left font-bold text-white uppercase tracking-wider cursor-pointer hover:bg-white/10 transition-colors" onClick={() => handleSort('salesDate')}>
                      SalesDate {sortField === 'salesDate' && (sortOrder === 'asc' ? '↑' : '↓')}
                    </th>
                    <th className="px-4 py-4 text-left font-bold text-white uppercase tracking-wider">
                      CashierID
                    </th>
                    <th className="px-4 py-4 text-left font-bold text-white uppercase tracking-wider">
                      CashierFName
                    </th>
                    <th className="px-4 py-4 text-left font-bold text-white uppercase tracking-wider">
                      CashierLName
                    </th>
                    <th className="px-4 py-4 text-left font-bold text-white uppercase tracking-wider">
                      SupplierID
                    </th>
                    <th className="px-4 py-4 text-left font-bold text-white uppercase tracking-wider">
                      SupplierDesc
                    </th>
                    <th className="px-4 py-4 text-left font-bold text-white uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white/95 backdrop-blur-sm">
                  {sortedReport.map((row, index) => (
                    <tr key={index} className="border-b border-gray-200 hover:bg-gradient-to-r hover:from-purple-50 hover:to-pink-50 transition-all duration-200">
                      <td className="px-4 py-4 font-semibold text-gray-800">{row.salesID}</td>
                      <td className="px-4 py-4 text-gray-700">{row.custID}</td>
                      <td className="px-4 py-4 text-gray-700">{row.custFName}</td>
                      <td className="px-4 py-4 text-gray-700">{row.custLName}</td>
                      <td className="px-4 py-4 text-gray-700">{row.productID}</td>
                      <td className="px-4 py-4 text-gray-700 font-medium">{row.prodDesc}</td>
                      <td className="px-4 py-4 text-gray-700">
                        {new Date(row.salesDate).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: '2-digit' })}
                      </td>
                      <td className="px-4 py-4 text-gray-700">{row.cashierID}</td>
                      <td className="px-4 py-4 text-gray-700">{row.cashierFName}</td>
                      <td className="px-4 py-4 text-gray-700">{row.cashierLName}</td>
                      <td className="px-4 py-4 text-gray-700">{row.supplierID || ''}</td>
                      <td className="px-4 py-4 text-gray-700">{row.supplierDesc || ''}</td>
                      <td className="px-4 py-4">
                        <span className={`px-4 py-2 rounded-full text-xs font-bold shadow-md ${
                          row.status === 'Active' 
                            ? 'bg-gradient-to-r from-emerald-400 to-green-500 text-white' 
                            : 'bg-gradient-to-r from-gray-400 to-gray-500 text-white'
                        }`}>
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
