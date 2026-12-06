import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../../lib/axios';
import Skeleton from '../../components/ui/Skeleton';

export default function AdminCustomers() {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-customers', search, page],
    queryFn: () => api.get('/admin/customers', {
      params: { search: search || undefined, page, limit: 15 },
    }).then(r => r.data),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading font-black text-3xl text-white">{t('admin.customers')}</h1>
        <p className="text-neutral-400 text-sm">Liste des clients enregistrés et historique de dépenses</p>
      </div>

      <div className="dark-card p-4">
        <input
          type="text"
          placeholder="Rechercher par nom, email ou téléphone..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="w-full dark-input px-4 py-2 text-sm"
        />
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
        </div>
      ) : data?.customers?.length > 0 ? (
        <div className="dark-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-black border-b border-neutral-800 uppercase font-heading text-xs text-neutral-400">
              <tr>
                <th className="p-4">Nom</th>
                <th className="p-4">Email</th>
                <th className="p-4">Téléphone</th>
                <th className="p-4">Commandes</th>
                <th className="p-4">Total Dépensé</th>
                <th className="p-4">Inscrit le</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800">
              {data.customers.map((c) => (
                <tr key={c.id} className="hover:bg-neutral-900/50 transition-colors">
                  <td className="p-4 font-semibold text-white">{c.name}</td>
                  <td className="p-4 text-neutral-300">{c.email}</td>
                  <td className="p-4 text-neutral-300">{c.phone || '-'}</td>
                  <td className="p-4 font-bold text-white">{c.orderCount}</td>
                  <td className="p-4 font-bold text-white">{c.totalSpent.toFixed(2)} TND</td>
                  <td className="p-4 text-xs text-neutral-400">{new Date(c.createdAt).toLocaleDateString('fr-TN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-12 dark-card text-neutral-400">
          {t('admin.noCustomers')}
        </div>
      )}
    </div>
  );
}
