import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import api from '../../lib/axios';
import logoWordmark from '../../assets/logo-wordmark.png';
import logoMark from '../../assets/logo-mark.png';

const navItems = [
  { path: '/admin', label: 'dashboard', icon: '📊' },
  { path: '/admin/commandes', label: 'orders', icon: '📦' },
  { path: '/admin/produits', label: 'products', icon: '👟' },
  { path: '/admin/categories', label: 'categories', icon: '📁' },
  { path: '/admin/clients', label: 'customers', icon: '👥' },
  { path: '/admin/messages', label: 'messages', icon: '💬' },
  { path: '/admin/parametres', label: 'settings', icon: '⚙️' },
];

export default function AdminLayout() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { data: dashboard } = useQuery({
    queryKey: ['admin-dashboard-counts'],
    queryFn: () => api.get('/admin/dashboard').then(r => r.data),
    refetchInterval: 30000,
  });

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex bg-[#060606] text-white">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-black border-r border-neutral-800 text-white transform transition-transform duration-300 lg:translate-x-0 lg:static ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          <div className="p-6 border-b border-neutral-800 flex items-center justify-between">
            <Link to="/" className="block">
              <img src={logoWordmark} alt="LOCO Arts" className="h-9 object-contain" />
              <p className="text-neutral-500 text-[10px] uppercase tracking-[0.2em] mt-2">
                Espace Admin
              </p>
            </Link>
            <img src={logoMark} alt="" className="w-6 h-6 object-contain opacity-30" />
          </div>

          <nav className="flex-1 p-4 space-y-1.5">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/admin'}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-4 py-3 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-white text-black font-bold shadow-sm'
                      : 'text-neutral-400 hover:bg-neutral-900 hover:text-white'
                  }`
                }
              >
                <span className="text-lg">{item.icon}</span>
                <span>{t(`admin.${item.label}`)}</span>
                {item.label === 'orders' && dashboard?.pendingOrders > 0 && (
                  <span className="ml-auto bg-amber-500 text-black text-[11px] px-1.5 min-w-[20px] h-5 flex items-center justify-center font-black">
                    {dashboard.pendingOrders}
                  </span>
                )}
                {item.label === 'messages' && dashboard?.newMessages > 0 && (
                  <span className="ml-auto bg-red-500 text-white text-[11px] px-1.5 min-w-[20px] h-5 flex items-center justify-center font-black">
                    {dashboard.newMessages}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="p-4 border-t border-neutral-800 space-y-3">
            <Link
              to="/"
              className="block text-neutral-400 hover:text-white text-xs uppercase tracking-wider font-heading transition-colors"
            >
              ← {t('admin.backToStore')}
            </Link>
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-neutral-400 truncate">{user?.name}</span>
              <button onClick={handleLogout} className="text-neutral-500 hover:text-red-400 text-xs font-semibold">
                {t('nav.logout')}
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/75 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-h-screen min-w-0">
        <header className="bg-black border-b border-neutral-800 px-4 py-3 flex items-center justify-between lg:hidden">
          <div className="flex items-center">
            <button onClick={() => setSidebarOpen(true)} className="p-2 mr-3 text-white">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <img src={logoWordmark} alt="LOCO Arts" className="h-7 object-contain" />
          </div>
          <span className="text-[10px] uppercase tracking-widest text-neutral-400 font-heading">Admin</span>
        </header>

        <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
