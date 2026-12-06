import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../lib/axios';
import Badge from '../components/ui/Badge';

export default function TrackOrder() {
  const { t } = useTranslation();
  const [orderNumber, setOrderNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  const handleTrack = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setOrder(null);
    try {
      const res = await api.get('/orders/track', {
        params: { orderNumber: orderNumber.trim(), phone: phone.trim() },
      });
      setOrder(res.data);
    } catch (err) {
      setError(err.response?.data?.error || t('track.notFound'));
    } finally {
      setLoading(false);
    }
  };

  const steps = ['PENDING', 'CONFIRMED', 'PREPARING', 'SHIPPED', 'DELIVERED'];
  const stepIndex = order ? steps.indexOf(order.status) : -1;

  return (
    <div className="container-custom section-padding max-w-2xl mx-auto">
      <h1 className="font-heading font-black text-4xl mb-4 text-center text-white">{t('track.title')}</h1>
      <p className="text-neutral-400 text-center mb-8">
        Entrez votre numéro de commande et votre téléphone pour suivre l'état de votre colis (livraison 48h).
      </p>

      <form onSubmit={handleTrack} className="dark-card p-6 md:p-8 space-y-4 mb-8">
        <div>
          <label className="block text-sm font-semibold mb-1 text-neutral-300">{t('track.orderNumber')}</label>
          <input
            type="text"
            required
            placeholder="Ex: LOCO-20261206-0001"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            className="w-full dark-input px-4 py-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1 text-neutral-300">{t('track.phone')}</label>
          <input
            type="text"
            required
            placeholder="+216 XX XXX XXX"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full dark-input px-4 py-3 text-sm"
          />
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full py-3">
          {loading ? t('common.loading') : t('track.search')}
        </button>
      </form>

      {error && (
        <div className="bg-red-950/50 text-red-300 p-4 border border-red-800 text-center mb-8">
          {error}
        </div>
      )}

      {order && (
        <div className="dark-card p-6 md:p-8 space-y-6 animate-fade-in">
          <div className="flex flex-wrap justify-between items-center gap-2 border-b border-neutral-800 pb-4">
            <div>
              <span className="text-xs text-neutral-500 uppercase tracking-wider block">Numéro</span>
              <span className="font-mono font-bold text-lg text-white">{order.orderNumber}</span>
            </div>
            <div>
              <Badge variant={order.status}>{t(`status.${order.status}`)}</Badge>
            </div>
          </div>

          {/* Stepper */}
          {['CANCELLED', 'RETURNED'].includes(order.status) ? (
            <div className="p-4 bg-red-950/50 border border-red-800 text-red-300 text-center font-semibold">
              Cette commande a été {order.status === 'CANCELLED' ? 'annulée' : 'retournée'}.
            </div>
          ) : (
            <div className="py-4">
              <div className="flex justify-between items-center relative">
                <div className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-neutral-800 w-full z-0" />
                <div
                  className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-white transition-all duration-500 z-0"
                  style={{ width: `${Math.max(0, (stepIndex / (steps.length - 1)) * 100)}%` }}
                />
                {steps.map((st, idx) => {
                  const active = idx <= stepIndex;
                  return (
                    <div key={st} className="relative z-10 flex flex-col items-center">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                          active ? 'bg-white text-black' : 'bg-neutral-800 text-neutral-500'
                        }`}
                      >
                        {idx + 1}
                      </div>
                      <span className="text-[10px] md:text-xs text-neutral-400 mt-2 font-medium text-center hidden sm:block">
                        {t(`status.${st}`)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Items */}
          <div className="border-t border-neutral-800 pt-4">
            <h3 className="font-heading font-bold text-xs uppercase tracking-wider text-neutral-400 mb-3">Articles</h3>
            <div className="space-y-2">
              {order.items?.map((item, idx) => (
                <div key={idx} className="flex justify-between text-sm text-neutral-300">
                  <span>{item.name} (T{item.size}) × {item.quantity}</span>
                  <span className="font-semibold text-white">{(item.price * item.quantity).toFixed(2)} TND</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between font-heading font-bold text-base border-t border-neutral-800 mt-4 pt-3 text-white">
              <span>Total (livraison incluse)</span>
              <span>{order.total.toFixed(2)} TND</span>
            </div>
          </div>

          {order.shipment && (
            <div className="bg-black border border-neutral-800 p-4 text-sm space-y-1 text-neutral-300">
              <p><span className="text-neutral-500">Transporteur :</span> {order.shipment.company}</p>
              <p><span className="text-neutral-500">N° de suivi :</span> <span className="font-mono font-bold text-white">{order.shipment.trackingNumber}</span></p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
