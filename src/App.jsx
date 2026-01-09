import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import Customers from './pages/Customers';
import Cashiers from './pages/Cashiers';
import Suppliers from './pages/Suppliers';
import Products from './pages/Products';
import Sales from './pages/Sales';
import SalesReport from './pages/SalesReport';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-violet-800">
        <Navigation />
        <main className="container mx-auto px-6 py-10">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/cashiers" element={<Cashiers />} />
            <Route path="/suppliers" element={<Suppliers />} />
            <Route path="/products" element={<Products />} />
            <Route path="/sales" element={<Sales />} />
            <Route path="/report" element={<SalesReport />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

function Navigation() {
  const location = useLocation();
  
  const isActive = (path) => location.pathname === path;
  
  const navLinks = [
    { path: '/', label: 'Home', icon: '🏠', gradient: 'from-blue-500 to-cyan-400' },
    { path: '/customers', label: 'Customers', icon: '👥', gradient: 'from-emerald-500 to-teal-400' },
    { path: '/cashiers', label: 'Cashiers', icon: '💼', gradient: 'from-violet-500 to-purple-400' },
    { path: '/suppliers', label: 'Suppliers', icon: '🏭', gradient: 'from-orange-500 to-amber-400' },
    { path: '/products', label: 'Products', icon: '📦', gradient: 'from-pink-500 to-rose-400' },
    { path: '/sales', label: 'Sales', icon: '🛒', gradient: 'from-indigo-500 to-blue-400' },
    { path: '/report', label: 'Report', icon: '📊', gradient: 'from-fuchsia-500 to-pink-400' }
  ];

  return (
    <nav className="glass-nav sticky top-0 z-50 backdrop-blur-xl bg-white/10 border-b border-white/20 shadow-2xl">
      <div className="container mx-auto px-6">
        <div className="flex items-center justify-between h-20">
          <div className="flex items-center gap-3 group">
            <div className="text-4xl transform group-hover:scale-110 transition-transform duration-300">🏪</div>
            <div>
              <h1 className="text-2xl font-extrabold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
                Product Sales System
              </h1>
              <p className="text-xs text-purple-200">Comprehensive Business Management</p>
            </div>
          </div>
          <div className="flex gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`group relative px-5 py-3 rounded-xl transition-all duration-300 flex items-center gap-2 overflow-hidden ${
                  isActive(link.path)
                    ? 'bg-gradient-to-r ' + link.gradient + ' text-white shadow-2xl scale-105'
                    : 'text-white/80 hover:text-white hover:bg-white/10 backdrop-blur-sm'
                }`}
              >
                <span className="text-xl transform group-hover:scale-110 transition-transform">{link.icon}</span>
                <span className="font-semibold text-sm">{link.label}</span>
                {!isActive(link.path) && (
                  <div className="absolute inset-0 rounded-xl bg-white/0 group-hover:bg-white/5 transition-colors" />
                )}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default App;