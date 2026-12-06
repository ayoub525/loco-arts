import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { useCart } from '../context/CartContext';
import api from '../lib/axios';
import logoMark from '../assets/logo-mark.png';

export default function Cart() {
  const { t } = useTranslation();
  const { items, removeFromCart, updateQuantity, cartTotal } = useCart();

  const { data: settings } = useQuery({
    queryKey: ['public-settings'],
    queryFn: () => api.get('/settings/public').then(r => r.data),
  });

  const parsedFee = settings?.deliveryFee ? parseFloat(settings.deliveryFee) : 8;
  const deliveryFee = Number.isFinite(parsedFee) ? parsedFee : 8;
  const total = cartTotal + deliveryFee;

  if (items.length === 0) {
    return (
      <div className="container-custom section-padding text-center">
        <svg className="w-20 h-20 mx-auto text-neutral-700 mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
        <h1 className="font-heading font-black text-3xl mb-4 text-white">{t('cart.empty')}</h1>
        <Link to="/boutique" className="btn-primary inline-block">{t('cart.continueShopping')}</Link>
      </div>
    );
  }

  return (
    <div className="container-custom section-padding">
      <h1 className="font-heading font-black text-4xl mb-10 text-white">{t('cart.title')}</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Items */}
        <div className="lg:col-span-2 space-y-6">
          {items.map((item) => (
            <div key={item.variantId} className="flex gap-4 border-b border-neutral-800 pb-6">
              <div className="w-24 h-28 bg-[#0f0f0f] border border-neutral-800 flex-shrink-0 overflow-hidden flex items-center justify-center">
                {item.image && item.image !== '/placeholder-product.jpg' ? (
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <img src={logoMark} alt="LOCO Arts" className="w-10 h-10 object-contain opacity-30" />
                )}
              </div>
              <div className="flex-1">
                <Link to={`/produit/${item.slug}`} className="font-heading font-semibold text-white hover:text-neutral-300">
                  {item.name}
                </Link>
                <p className="text-sm text-neutral-400 mt-1">
                  Taille: {item.size} {item.color && `· ${item.color}`}
                </p>
                <p className="font-heading font-bold mt-2 text-white">
                  {item.price} {t('product.currency')}
                </p>
              </div>
              <div className="flex flex-col items-end justify-between">
                <button onClick={() => removeFromCart(item.variantId)} className="text-neutral-500 hover:text-red-400 transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
                <div className="flex items-center border border-neutral-800 bg-[#0d0d0d]">
                  <button onClick={() => updateQuantity(item.variantId, item.quantity - 1)} className="px-3 py-1 text-sm hover:bg-neutral-800 text-white">−</button>
                  <span className="px-3 py-1 text-sm font-semibold border-x border-neutral-800 text-white">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.variantId, item.quantity + 1)} className="px-3 py-1 text-sm hover:bg-neutral-800 text-white">+</button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="dark-card p-6 h-fit sticky top-28">
          <h3 className="font-heading font-bold text-lg mb-6 text-white">{t('checkout.orderSummary')}</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-neutral-400">{t('cart.subtotal')}</span>
              <span className="font-semibold text-white">{cartTotal.toFixed(2)} TND</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-400">{t('cart.shipping')} (48h)</span>
              <span className="font-semibold text-white">{deliveryFee.toFixed(2)} TND</span>
            </div>
            <div className="border-t border-neutral-800 pt-3 flex justify-between text-lg">
              <span className="font-heading font-bold text-white">{t('cart.total')}</span>
              <span className="font-heading font-black text-white">{total.toFixed(2)} TND</span>
            </div>

            <div className="bg-black p-3.5 border border-neutral-800 mt-4 text-xs text-neutral-300 space-y-1">
              <p className="font-heading font-bold text-white flex items-center gap-1.5">
                <span>🚚</span> Livraison Express 48 heures
              </p>
              <p className="text-[11px] text-neutral-400 leading-normal">
                Livraison partout en Tunisie sous <strong className="text-white">48 heures</strong> pour <strong className="text-white">{deliveryFee} DT</strong>.
              </p>
            </div>
          </div>
          <Link to="/commande" className="btn-primary block text-center mt-6 w-full">{t('cart.checkout')}</Link>
          <Link to="/boutique" className="block text-center text-sm text-neutral-400 hover:text-white mt-3">{t('cart.continueShopping')}</Link>
        </div>
      </div>
    </div>
  );
}
