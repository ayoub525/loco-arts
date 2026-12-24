import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import logoWordmark from '../../assets/logo-wordmark.png';
import logoMark from '../../assets/logo-mark.png';

export default function Navbar() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <>
      {/* Top bar */}
      <div className="relative z-20 bg-black border-b border-neutral-900 text-white text-[11px] md:text-xs text-center py-2 font-body tracking-wider px-4 flex items-center justify-center gap-2">
        <img src={logoMark} alt="" className="w-3.5 h-3.5 object-contain opacity-80 hidden sm:inline" />
        <span>{t('home.freeShipping')}</span>
        <img src={logoMark} alt="" className="w-3.5 h-3.5 object-contain opacity-80 hidden sm:inline" />
      </div>

      {/* Main nav */}
      <nav
        className={`sticky top-0 z-50 transition-all duration-300 border-b ${
          scrolled
            ? 'bg-[#050505]/95 backdrop-blur-md border-neutral-800 shadow-xl shadow-black/50'
            : 'bg-[#050505] border-neutral-900'
        }`}
      >
        <div className="container-custom flex items-center justify-between h-16 md:h-20">
          {/* Mobile menu button */}
          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 text-white" aria-label="Menu">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>

          {/* Logo */}
          <Link to="/" className="flex-shrink-0 flex items-center gap-2 group">
            <img
              src={logoWordmark}
              alt="LOCO Arts"
              className="h-9 md:h-11 object-contain group-hover:opacity-90 transition-opacity"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'block';
              }}
            />
            <span className="hidden font-heading font-black text-2xl tracking-tight text-white">
              LOCO <span className="font-light italic">arts</span>
            </span>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="font-heading text-xs uppercase tracking-[0.2em] text-neutral-300 hover:text-white transition-colors">
              {t('nav.home')}
            </Link>
            <Link to="/boutique" className="font-heading text-xs uppercase tracking-[0.2em] text-neutral-300 hover:text-white transition-colors">
              {t('nav.shop')}
            </Link>
            <Link to="/sur-nous" className="font-heading text-xs uppercase tracking-[0.2em] text-neutral-300 hover:text-white transition-colors">
              {t('nav.about')}
            </Link>
            <Link to="/contact" className="font-heading text-xs uppercase tracking-[0.2em] text-neutral-300 hover:text-white transition-colors">
              {t('nav.contact')}
            </Link>
          </div>

          {/* Icons */}
          <div className="flex items-center space-x-4 text-white">
            {/* Wishlist */}
            <Link to={user ? '/compte/favoris' : '/connexion'} className="hidden sm:block text-neutral-300 hover:text-white transition-colors" title={t('nav.wishlist')}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </Link>

            {/* Cart */}
            <Link to="/panier" className="relative text-neutral-300 hover:text-white transition-colors" title={t('nav.cart')}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-white text-black text-[10px] w-4 h-4 flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Account */}
            {user ? (
              <div className="relative group">
                <button className="text-neutral-300 hover:text-white transition-colors p-1">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </button>
                <div className="absolute right-0 mt-2 w-52 bg-[#0f0f0f] border border-neutral-800 shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                  <div className="px-4 py-3 border-b border-neutral-800">
                    <p className="text-sm font-semibold text-white truncate">{user.name}</p>
                    <p className="text-xs text-neutral-400 truncate">{user.email}</p>
                  </div>
                  {user.role === 'ADMIN' && (
                    <Link to="/admin" className="block px-4 py-2.5 text-sm text-white font-semibold bg-neutral-900 hover:bg-neutral-800">
                      ⚡ {t('nav.admin')}
                    </Link>
                  )}
                  <Link to="/compte/commandes" className="block px-4 py-2 text-sm text-neutral-300 hover:bg-neutral-900 hover:text-white">
                    {t('auth.myOrders')}
                  </Link>
                  <Link to="/suivre-commande" className="block px-4 py-2 text-sm text-neutral-300 hover:bg-neutral-900 hover:text-white">
                    {t('nav.trackOrder')}
                  </Link>
                  <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-neutral-900">
                    {t('nav.logout')}
                  </button>
                </div>
              </div>
            ) : (
              <Link to="/connexion" className="text-neutral-300 hover:text-white transition-colors" title={t('nav.login')}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </Link>
            )}
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden bg-[#0a0a0a] border-t border-neutral-800 animate-fade-in">
            <div className="container-custom py-4 space-y-3">
              <Link to="/" onClick={() => setMenuOpen(false)} className="block font-heading text-sm uppercase tracking-widest py-2 text-neutral-200 hover:text-white">{t('nav.home')}</Link>
              <Link to="/boutique" onClick={() => setMenuOpen(false)} className="block font-heading text-sm uppercase tracking-widest py-2 text-neutral-200 hover:text-white">{t('nav.shop')}</Link>
              <Link to="/sur-nous" onClick={() => setMenuOpen(false)} className="block font-heading text-sm uppercase tracking-widest py-2 text-neutral-200 hover:text-white">{t('nav.about')}</Link>
              <Link to="/contact" onClick={() => setMenuOpen(false)} className="block font-heading text-sm uppercase tracking-widest py-2 text-neutral-200 hover:text-white">{t('nav.contact')}</Link>
              <Link to="/suivre-commande" onClick={() => setMenuOpen(false)} className="block font-heading text-sm uppercase tracking-widest py-2 text-neutral-200 hover:text-white">{t('nav.trackOrder')}</Link>
              {user?.role === 'ADMIN' && (
                <Link to="/admin" onClick={() => setMenuOpen(false)} className="block font-heading text-sm uppercase tracking-widest py-2 text-white font-bold">⚡ {t('nav.admin')}</Link>
              )}
              {!user && (
                <Link to="/connexion" onClick={() => setMenuOpen(false)} className="block btn-primary text-center mt-4">{t('nav.login')}</Link>
              )}
            </div>
          </div>
        )}
      </nav>
    </>
  );
}
