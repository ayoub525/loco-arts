import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import api from '../../lib/axios';
import Badge from '../../components/ui/Badge';
import Skeleton from '../../components/ui/Skeleton';

export default function MyOrders() {
  const { t } = useTranslation();

  const { data: orders, isLoading } = useQuery({
    queryKey: ['my-orders'],
    queryFn: () => api.get('/orders/my').then(r => r.data),
  });

  return (
    <div className="container-custom section-padding">
      <h1 className="font-heading font-black text-3xl md:text-4xl mb-8 text-white">{t('auth.myOrders')}</h1>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      ) : orders?.length > 0 ? (
        <div className="dark-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-black border-b border-neutral-800 uppercase font-heading text-xs tracking-wider text-neutral-400">
              <tr>
                <th className="p-4">N° Commande</th>
                <th className="p-4">Date</th>
                <th className="p-4">Total</th>
                <th className="p-4">Articles</th>
                <th className="p-4">Statut</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-neutral-900/50 transition-colors">
                  <td className="p-4 font-mono font-bold text-white">{o.orderNumber}</td>
                  <td className="p-4 text-neutral-400">{new Date(o.createdAt).toLocaleDateString('fr-TN')}</td>
                  <td className="p-4 font-semibold text-white">{o.total.toFixed(2)} TND</td>
                  <td className="p-4 text-neutral-400">{o.items?.length || 0} article(s)</td>
                  <td className="p-4">
                    <Badge variant={o.status}>{t(`status.${o.status}`)}</Badge>
                  </td>
                  <td className="p-4 text-right">
                    <Link
                      to={`/compte/commandes/${o.id}`}
                      className="text-xs uppercase font-heading font-bold underline text-white hover:text-neutral-300"
                    >
                      Détails
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-16 dark-card">
          <p className="text-neutral-400 mb-4">Vous n'avez pas encore passé de commande.</p>
          <Link to="/boutique" className="btn-primary inline-block text-sm">
            Découvrir la boutique
          </Link>
        </div>
      )}
    </div>
  );
}
