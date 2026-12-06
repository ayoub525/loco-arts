import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import api from '../../lib/axios';
import Skeleton from '../../components/ui/Skeleton';
import { ConfirmModal } from '../../components/ui/Modal';
import toast from 'react-hot-toast';
import logoMark from '../../assets/logo-mark.png';

export default function AdminProducts() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [productToDelete, setProductToDelete] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-products', search, page],
    queryFn: () => api.get('/admin/products', {
      params: { search: search || undefined, page, limit: 15 },
    }).then(r => r.data),
  });

  const toggleStatusMutation = useMutation({
    mutationFn: (id) => api.patch(`/admin/products/${id}/toggle-status`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      toast.success('Visibilité du produit modifiée');
    },
  });

  const duplicateMutation = useMutation({
    mutationFn: (id) => api.post(`/admin/products/${id}/duplicate`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      toast.success('Produit dupliqué avec succès');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/products/${id}`),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['featured-products'] });
      queryClient.invalidateQueries({ queryKey: ['new-arrivals'] });
      setProductToDelete(null);
      toast.success(res.data?.message || 'Produit supprimé définitivement');
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Erreur lors de la suppression'),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4 dark-card p-6">
        <div>
          <h1 className="font-heading font-black text-2xl md:text-3xl text-white">{t('admin.products')}</h1>
          <p className="text-neutral-400 text-sm mt-1">
            Gérez le catalogue, les prix, photos, pointures et supprimez n'importe quel produit
          </p>
        </div>
        <Link to="/admin/produits/nouveau" className="btn-primary text-xs tracking-wider">
          + {t('admin.addProduct')}
        </Link>
      </div>

      <div className="dark-card p-4">
        <input
          type="text"
          placeholder="Rechercher un produit..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="w-full dark-input px-4 py-2 text-sm"
        />
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
        </div>
      ) : data?.products?.length > 0 ? (
        <div className="dark-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-black border-b border-neutral-800 uppercase font-heading text-xs text-neutral-400">
              <tr>
                <th className="p-4">Photo</th>
                <th className="p-4">Nom</th>
                <th className="p-4">Catégorie</th>
                <th className="p-4">Prix</th>
                <th className="p-4">Stock Total</th>
                <th className="p-4">Visibilité</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800">
              {data.products.map((p) => {
                const totalStock = p.variants?.reduce((sum, v) => sum + (v.stock || 0), 0) || 0;
                const photo = p.images?.[0]?.url;

                return (
                  <tr key={p.id} className="hover:bg-neutral-900/50 transition-colors">
                    <td className="p-4 w-16">
                      <div className="w-12 h-14 bg-black border border-neutral-800 flex items-center justify-center overflow-hidden">
                        {photo && photo !== '/placeholder-product.jpg' ? (
                          <img src={photo} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <img src={logoMark} alt="" className="w-6 h-6 opacity-35" />
                        )}
                      </div>
                    </td>
                    <td className="p-4 font-semibold text-white">{p.name}</td>
                    <td className="p-4 text-neutral-400">{p.category?.name || '-'}</td>
                    <td className="p-4 font-bold text-white">{p.price.toFixed(2)} TND</td>
                    <td className="p-4">
                      <span
                        className={`px-2 py-0.5 text-xs font-bold ${
                          totalStock < 5
                            ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                            : 'bg-neutral-800 text-neutral-200'
                        }`}
                      >
                        {totalStock} paire(s)
                      </span>
                    </td>
                    <td className="p-4">
                      <button
                        onClick={() => toggleStatusMutation.mutate(p.id)}
                        className={`text-xs px-2.5 py-1 font-semibold ${
                          p.isActive ? 'bg-white text-black' : 'bg-neutral-800 text-neutral-400'
                        }`}
                      >
                        {p.isActive ? t('admin.visible') : t('admin.hidden')}
                      </button>
                    </td>
                    <td className="p-4 text-right space-x-3 whitespace-nowrap">
                      <Link
                        to={`/admin/produits/${p.id}/modifier`}
                        className="text-xs uppercase font-heading font-bold underline text-white hover:text-neutral-300"
                      >
                        {t('admin.edit')}
                      </Link>
                      <button
                        onClick={() => duplicateMutation.mutate(p.id)}
                        className="text-xs uppercase font-heading font-bold text-neutral-400 hover:text-white"
                      >
                        {t('admin.duplicate')}
                      </button>
                      <button
                        onClick={() => setProductToDelete(p)}
                        className="text-xs uppercase font-heading font-bold bg-red-600 hover:bg-red-500 text-white px-2.5 py-1 transition-colors"
                      >
                        🗑️ {t('admin.delete')}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-12 dark-card text-neutral-400">
          {t('admin.noProducts')}
        </div>
      )}

      {data?.pagination?.pages > 1 && (
        <div className="flex justify-center gap-2 pt-4">
          {Array.from({ length: data.pagination.pages }, (_, i) => (
            <button
              key={i}
              onClick={() => setPage(i + 1)}
              className={`w-8 h-8 text-xs font-heading font-bold ${
                page === i + 1
                  ? 'bg-white text-black'
                  : 'border border-neutral-800 text-neutral-300 hover:border-white'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}

      {/* Confirm Delete Product Modal */}
      <ConfirmModal
        isOpen={Boolean(productToDelete)}
        onClose={() => setProductToDelete(null)}
        onConfirm={() => productToDelete && deleteMutation.mutate(productToDelete.id)}
        isLoading={deleteMutation.isPending}
        title="Supprimer le produit"
        message={
          productToDelete
            ? `Voulez-vous supprimer définitivement "${productToDelete.name}" du site ? L'historique des anciennes commandes restera intact.`
            : ''
        }
        confirmText="Supprimer du site"
      />
    </div>
  );
}
