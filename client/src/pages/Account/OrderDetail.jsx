import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../../lib/axios';
import Badge from '../../components/ui/Badge';
import Skeleton from '../../components/ui/Skeleton';

export default function OrderDetail() {
  const { id } = useParams();
  const { t } = useTranslation();

  const { data: order, isLoading } = useQuery({
    queryKey: ['order-detail', id],
    queryFn: () => api.get(`/orders/my/${id}`).then(r => r.data),
  });

  if (isLoading) {
    return (
      <div className="container-custom section-padding max-w-3xl mx-auto space-y-4">
        <Skeleton className="h-10 w-1/3" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container-custom section-padding text-center">
        <p className="text-neutral-400 mb-4">Commande introuvable.</p>
        <Link to="/compte/commandes" className="btn-secondary text-sm">Mes commandes</Link>
      </div>
    );
  }

  return (
    <div className="container-custom section-padding max-w-3xl mx-auto space-y-8">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <Link to="/compte/commandes" className="text-xs uppercase font-heading font-bold text-neutral-400 hover:text-white mb-2 inline-block">
            ← Retour à mes commandes
          </Link>
          <h1 className="font-heading font-black text-2xl md:text-3xl text-white">Commande {order.orderNumber}</h1>
          <p className="text-xs text-neutral-400 mt-1">
            Passée le {new Date(order.createdAt).toLocaleDateString('fr-TN')}
          </p>
        </div>
        <Badge variant={order.status}>{t(`status.${order.status}`)}</Badge>
      </div>

      {order.shipment && (
        <div className="dark-card p-6 space-y-2">
          <h3 className="font-heading font-bold text-sm uppercase tracking-wide text-white">Suivi d'expédition</h3>
          <p className="text-sm text-neutral-300"><span className="text-neutral-500">Transporteur :</span> {order.shipment.company}</p>
          <p className="text-sm text-neutral-300"><span className="text-neutral-500">N° de suivi :</span> <span className="font-mono font-bold text-white">{order.shipment.trackingNumber}</span></p>
          {order.shipment.shippedAt && (
            <p className="text-xs text-neutral-500">Expédié le {new Date(order.shipment.shippedAt).toLocaleDateString('fr-TN')}</p>
          )}
        </div>
      )}

      <div className="dark-card p-6">
        <h3 className="font-heading font-bold text-sm uppercase tracking-wide mb-4 text-white">Articles commandés</h3>
        <div className="divide-y divide-neutral-800">
          {order.items?.map((item) => (
            <div key={item.id} className="py-3 flex justify-between items-center text-sm">
              <div>
                <p className="font-semibold text-white">{item.name}</p>
                <p className="text-xs text-neutral-400">Taille: {item.size} {item.color && `· ${item.color}`}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-white">{item.price * item.quantity} TND</p>
                <p className="text-xs text-neutral-500">{item.quantity} × {item.price} TND</p>
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-neutral-800 mt-6 pt-4 space-y-2 text-sm">
          <div className="flex justify-between text-neutral-400">
            <span>Sous-total</span>
            <span>{order.subtotal.toFixed(2)} TND</span>
          </div>
          <div className="flex justify-between text-neutral-400">
            <span>Livraison (48h)</span>
            <span>{order.deliveryFee === 0 ? 'Gratuit' : `${order.deliveryFee.toFixed(2)} TND`}</span>
          </div>
          <div className="flex justify-between font-heading font-bold text-lg pt-2 border-t border-neutral-800 text-white">
            <span>Total</span>
            <span>{order.total.toFixed(2)} TND</span>
          </div>
        </div>
      </div>

      {order.address && (
        <div className="dark-card p-6">
          <h3 className="font-heading font-bold text-sm uppercase tracking-wide mb-3 text-white">Adresse de livraison</h3>
          <p className="text-sm font-semibold text-white">{order.address.fullName}</p>
          <p className="text-sm text-neutral-400">{order.address.address}</p>
          <p className="text-sm text-neutral-400">{order.address.city}, {order.address.governorate}</p>
          <p className="text-sm text-neutral-300 mt-2">📞 {order.address.phone}</p>
        </div>
      )}
    </div>
  );
}
