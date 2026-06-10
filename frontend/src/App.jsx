import { BrowserRouter as Router, Routes, Route, NavLink, useNavigate, Navigate } from 'react-router-dom';
import { apiFetch } from './utils/api';
import {
  LayoutDashboard,
  Settings,
  RefreshCw,
  Wrench,
  ShoppingCart,
  Package,
  Truck,
  PackagePlus,
  LogOut,
  Bell,
  Wifi,
  WifiOff,
  Sun,
  Moon,
  Clock,
  ClipboardList,
  Menu,
  X
} from 'lucide-react';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import AddPart from './pages/AddPart';
import Sales from './pages/Sales';
import Suppliers from './pages/Suppliers';
import StockReceiving from './pages/StockReceiving';
import Login from './pages/Login';
import SalesHistory from './pages/SalesHistory';
import Register from './pages/Register';
import Categories from './pages/Categories';
import { useState, useEffect, useRef } from 'react';

import logoLight from './assets/IMG_9192.PNG';
import logoDark from './assets/IMG_9192_dark.PNG';

import SettingsPage from './pages/Settings';

// Require Authentication wrapper
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

const Sidebar = ({ isOpen, closeSidebar }) => {
  const navigate = useNavigate();

  // Get current user to check role
  let user = {};
  try {
    const localUser = localStorage.getItem('user');
    if (localUser && localUser !== 'undefined') {
      user = JSON.parse(localUser);
    }
  } catch (e) {
    console.error('Error parsing user data in Sidebar', e);
  }

  const handleLogout = (e) => {
    e.preventDefault();
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={closeSidebar}></div>}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header" style={{ justifyContent: 'center', padding: '1rem', position: 'relative' }}>
          <button className="mobile-close-btn" onClick={closeSidebar} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'transparent', border: 'none', color: 'var(--text-primary)', cursor: 'pointer' }}>
            <X size={24} />
          </button>
          <img src={logoLight} className="logo-light" alt="MotoPart Pro" style={{ maxHeight: '140px', maxWidth: '100%', objectFit: 'contain' }} />
          <img src={logoDark} className="logo-dark" alt="MotoPart Pro" style={{ maxHeight: '140px', maxWidth: '100%', objectFit: 'contain' }} />
        </div>
        <nav className="nav-links">
          <NavLink to="/" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"} end>
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </NavLink>
          <NavLink to="/inventory" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
            <Package size={20} />
            <span>Inventory</span>
          </NavLink>
          <NavLink to="/sales" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
            <ShoppingCart size={20} />
            <span>Sales & Checkout</span>
          </NavLink>
          <NavLink to="/sales-history" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
            <ClipboardList size={20} />
            <span>Sales History</span>
          </NavLink>
          <NavLink to="/suppliers" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
            <Truck size={20} />
            <span>Suppliers</span>
          </NavLink>
          <NavLink to="/stock-receiving" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
            <PackagePlus size={20} />
            <span>Stock Receiving</span>
          </NavLink>
          <NavLink to="/categories" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
            <Wrench size={20} />
            <span>Categories</span>
          </NavLink>
          {user.role === 'admin' && (
            <NavLink to="/settings" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
              <Settings size={20} />
              <span>Administrator Settings</span>
            </NavLink>
          )}
        </nav>
        <div style={{ marginTop: 'auto', padding: '1rem' }}>
          <a href="#" onClick={handleLogout} className="nav-item" style={{ color: 'var(--status-danger)' }}>
            <LogOut size={20} />
            <span>Logout</span>
          </a>
        </div>
      </aside>
    </>
  );
};

const Topbar = ({ toggleSidebar }) => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  const [showNotif, setShowNotif] = useState(false);
  const [lowStockItems, setLowStockItems] = useState([]);
  const [loadingNotifs, setLoadingNotifs] = useState(false);
  const [time, setTime] = useState(new Date());
  const navigate = useNavigate();

  const fetchLowStock = async (silent = false) => {
    if (!silent) setLoadingNotifs(true);
    try {
      const res = await apiFetch('/products/low-stock');
      if (res.ok && res.data?.success) {
        setLowStockItems(res.data.data || []);
      }
    } catch (e) {
      console.error('Failed to fetch low stock', e);
    }
    if (!silent) setLoadingNotifs(false);
  };

  const syncOfflineSales = async () => {
    try {
      const offlineSales = JSON.parse(localStorage.getItem('offlineSales') || '[]');
      if (offlineSales.length === 0) return;

      console.log(`Syncing ${offlineSales.length} offline sales...`);
      const remainingOffline = [];

      for (const sale of offlineSales) {
        const payload = {
          items: sale.items,
          total: sale.total,
          paid: sale.paid,
          paymentMethod: sale.paymentMethod,
          note: sale.note
        };

        const res = await apiFetch('/sales', {
          method: 'POST',
          body: JSON.stringify(payload)
        });

        if (!res.ok) {
          // Keep it in local storage if failed
          remainingOffline.push(sale);
        }
      }

      localStorage.setItem('offlineSales', JSON.stringify(remainingOffline));

      if (remainingOffline.length < offlineSales.length) {
        window.dispatchEvent(new CustomEvent('productStockUpdated'));
      }
    } catch (err) {
      console.error('Error syncing offline sales:', err);
    }
  };

  useEffect(() => {
    fetchLowStock();
    // Try to sync initially on load
    if (navigator.onLine) syncOfflineSales();

    const handleOnline = () => {
      setIsOnline(true);
      syncOfflineSales();
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const clockTimerId = setInterval(() => {
      setTime(new Date());
    }, 1000);

    // Listen for custom events triggered by sales or inventory updates
    const handleStockUpdate = () => {
      fetchLowStock(true);
    };
    window.addEventListener('productStockUpdated', handleStockUpdate);

    // Auto-refresh low stock alerts every 15 seconds as a fallback
    const intervalId = setInterval(() => {
      fetchLowStock(true);
    }, 15000);

    return () => {
      clearInterval(intervalId);
      clearInterval(clockTimerId);
      window.removeEventListener('productStockUpdated', handleStockUpdate);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const topbarRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (topbarRef.current && !topbarRef.current.contains(event.target)) {
        setShowNotif(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Dynamic user data
  let user = { name: 'Admin', role: 'admin' };
  try {
    const localUser = localStorage.getItem('user');
    if (localUser && localUser !== 'undefined') {
      user = JSON.parse(localUser);
    }
  } catch (e) {
    console.error('Error parsing user data', e);
  }

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <header className="glass-panel flex justify-between items-center topbar-header" style={{
      padding: '1.25rem 2rem',
      marginBottom: '2rem',
      position: 'sticky',
      top: 0,
      zIndex: 40
    }}>
      <div className="flex items-center gap-3">
        <button className="mobile-menu-btn btn-glass" onClick={toggleSidebar}>
          <Menu size={20} />
        </button>
        <div>
          <h2 style={{ marginBottom: 0, fontSize: '1.25rem' }}>Welcome back, {user.name}</h2>
          <p style={{ fontSize: '0.85rem' }} className="hide-on-mobile">Here is what's happening at your shop today.</p>
        </div>
      </div>
      <div className="flex items-center gap-4 topbar-actions" ref={topbarRef}>
        {isOnline ? (
          <div className="badge badge-success flex items-center gap-2">
            <Wifi size={14} /> Online
          </div>
        ) : (
          <div className="badge badge-danger flex items-center gap-2">
            <WifiOff size={14} /> Offline Mode
          </div>
        )}
        <button onClick={toggleTheme} className="btn-glass flex justify-center items-center" style={{ padding: '0.5rem', borderRadius: '50%', border: 'none', cursor: 'pointer' }}>
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        <div style={{ position: 'relative' }}>
          <button className="btn-glass" onClick={() => { setShowNotif(!showNotif); if (!showNotif) fetchLowStock(); }} style={{ padding: '0.5rem', borderRadius: '50%' }}>
            <Bell size={20} />
            {lowStockItems.length > 0 && (
              <span style={{ position: 'absolute', top: '-5px', right: '-5px', width: '18px', height: '18px', background: 'var(--status-danger)', color: 'white', fontSize: '0.7rem', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%' }}>
                {lowStockItems.length}
              </span>
            )}
          </button>

          {/* Notification Popup */}
          {showNotif && (
            <div className="glass-panel" style={{
              position: 'absolute',
              top: 'calc(100% + 15px)',
              right: 0,
              width: '360px',
              padding: '0',
              zIndex: 100,
              background: 'var(--bg-sidebar)',
              boxShadow: 'var(--shadow-lg)',
              border: '1px solid var(--border-focus)',
              overflow: 'hidden',
              borderRadius: 'var(--radius-lg)'
            }}>
              <div className="flex justify-between items-center" style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border-light)', background: 'rgba(0,0,0,0.2)' }}>
                <h4 style={{ fontSize: '1.05rem', margin: 0, fontWeight: 600 }}>Notifications</h4>
                <button onClick={fetchLowStock} className="btn-glass flex items-center justify-center" style={{ padding: '0.4rem', borderRadius: '50%', border: 'none', background: 'var(--bg-glass)' }} title="Refresh">
                  <RefreshCw size={14} className={loadingNotifs ? 'spin' : ''} />
                </button>
              </div>
              <div className="flex flex-col" style={{ maxHeight: '380px', overflowY: 'auto' }}>
                {loadingNotifs && lowStockItems.length === 0 ? (
                  <div style={{ fontSize: '0.9rem', color: 'var(--text-tertiary)', textAlign: 'center', padding: '2.5rem 1rem' }}>Loading alerts...</div>
                ) : lowStockItems.length === 0 ? (
                  <div style={{ fontSize: '0.9rem', color: 'var(--text-tertiary)', textAlign: 'center', padding: '2.5rem 1rem' }}>You're all caught up!</div>
                ) : (
                  lowStockItems.map(item => (
                    <div key={item.id} style={{
                      padding: '1rem 1.25rem',
                      borderBottom: '1px solid var(--border-light)',
                      background: item.stock_qty <= 0 ? 'rgba(239, 68, 68, 0.04)' : 'transparent',
                      transition: 'background 0.2s ease',
                    }}>
                      <div className="flex items-center gap-2 mb-2">
                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: item.stock_qty <= 0 ? 'var(--status-danger)' : 'var(--status-warning)', boxShadow: item.stock_qty <= 0 ? '0 0 8px rgba(239,68,68,0.5)' : '0 0 8px rgba(245,158,11,0.5)' }}></span>
                        <div style={{ fontWeight: 600, color: item.stock_qty <= 0 ? 'var(--status-danger)' : 'var(--status-warning)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          {item.stock_qty <= 0 ? 'Out of Stock' : 'Low Stock Alert'}
                        </div>
                      </div>
                      <div style={{ fontWeight: 500, fontSize: '0.95rem', marginBottom: '0.5rem', lineHeight: 1.3 }}><span className="text-primary font-bold">{item.part_number}</span> &bull; <span className="text-secondary">{item.name}</span></div>
                      <div className="flex justify-between items-center mt-2" style={{ fontSize: '0.8rem' }}>
                        <span className="badge" style={{ background: 'var(--bg-main)', border: '1px solid var(--border-light)', padding: '0.2rem 0.5rem', color: 'var(--text-secondary)' }}>
                          Stock: <strong style={{ color: item.stock_qty <= 0 ? 'var(--status-danger)' : 'var(--text-primary)', marginLeft: '4px', fontSize: '0.9rem' }}>{item.stock_qty}</strong>
                        </span>
                        <span style={{ color: 'var(--text-tertiary)' }}>Reorder at: {item.reorder_level}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
        <div className="time-card flex items-center justify-center gap-3" style={{ padding: '0.5rem 1.2rem', borderRadius: 'var(--radius-md)', fontWeight: 600, letterSpacing: '0.5px', fontSize: '1.1rem', background: 'var(--bg-main)', border: '1px solid var(--border-light)' }}>
          <span className="time-date" style={{ color: 'var(--text-tertiary)', fontSize: '0.95rem', fontWeight: 500 }}>
            {time.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
          </span>
          <span className="time-clock" style={{ color: 'var(--text-primary)' }}>
            {time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
        </div>
      </div>
    </header>
  );
};

const MainLayout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  return (
    <div className="app-container">
      <Sidebar isOpen={isSidebarOpen} closeSidebar={() => setIsSidebarOpen(false)} />
      <main className="main-content">
        <Topbar toggleSidebar={toggleSidebar} />
        {children}
      </main>
    </div>
  );
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/*" element={
          <ProtectedRoute>
            <MainLayout>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/inventory" element={<Inventory />} />
                <Route path="/inventory/add" element={<AddPart />} />
                <Route path="/sales" element={<Sales />} />
                <Route path="/sales-history" element={<SalesHistory />} />
                <Route path="/suppliers" element={<Suppliers />} />
                <Route path="/stock-receiving" element={<StockReceiving />} />
                <Route path="/categories" element={<Categories />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Routes>
            </MainLayout>
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  );
}

export default App;
