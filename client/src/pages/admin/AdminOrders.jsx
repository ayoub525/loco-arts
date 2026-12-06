import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import api from '../../lib/axios';
import Skeleton from '../../components/ui/Skeleton';
import { ConfirmModal } from '../../components/ui/Modal';
import toast from 'react-hot-toast';
import logoMark from '../../assets/logo-mark.png';

const STATUSES = ['PENDING', 'CONFIRMED', 'PREPARING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'RETURNED'];
const FINISHED_STATUSES = ['DELIVERED', 'CANCELLED', 'RETURNED'];

function formatDateTime(dateString) {
  if (!dateString) return '-';
  const d = new Date(dateString);
  return new Intl.DateTimeFormat('fr-TN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

function getRelativeTime(dateString) {
  if (!dateString) return '';
  const now = new Date();
  const d = new Date(dateString);
  const diffSec = Math.floor((now - d) / 1000);
  if (diffSec < 60) return "À l'instant";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `Il y a ${diffMin} min`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `Il y a ${diffHours} h`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Hier';
  if (diffDays < 7) return `Il y a ${diffDays} j`;
  return '';
}

function cleanTunisianPhone(phone) {
  if (!phone) return '';
  const cleaned = phone.replace(/[^0-9]/g, '');
  if (cleaned.startsWith('216') && cleaned.length === 11) return cleaned;
  if (cleaned.length === 8) return `216${cleaned}`;
  return cleaned;
}

export default function AdminOrders() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('desc');
  const [viewMode, setViewMode] = useState('cards');
  const [page, setPage] = useState(1);
  const [orderToDelete, setOrderToDelete] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-orders', status, search, sort, page],
    queryFn: () =>
      api
        .get('/admin/orders', {
          params: {
            status: status || undefined,
            search: search || undefined,
            sort,
            page,
            limit: 15,
          },
        })
        .then((r) => r.data),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, newStatus }) => api.patch(`/admin/orders/${id}/status`, { status: newStatus }),
    onSuccess: (_, vars) => {
      toast.success(`Statut mis à jour : ${t(`status.${vars.newStatus}`)}`);
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard-counts'] });
    },
    onError: (err) => {
      toast.error(err.response?.data?.error || 'Erreur lors de la mise à jour du statut');
    },
  });

  const deleteOrderMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/orders/${id}`),
    onSuccess: (res) => {
      toast.success(res.data?.message || 'Commande supprimée');
      setOrderToDelete(null);
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard-counts'] });
    },
    onError: (err) => {
      toast.error(err.response?.data?.error || 'Erreur lors de la suppression');
    },
  });

  const handleExportCSV = () => {
    window.open(`/api/admin/orders/export/csv${status ? `?status=${status}` : ''}`, '_blank');
  };

  const handlePrintPDF = (orderId) => {
    window.open(`/api/admin/orders/${orderId}/pdf`, '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap justify-between items-center gap-4 dark-card p-6">
        <div>
          <h1 className="font-heading font-black text-2xl md:text-3xl tracking-tight text-white">
            Commandes Clients
          </h1>
          <p className="text-neutral-400 text-sm mt-1">
            Tri par temps · Mise à jour en 1 clic · Suppression des commandes terminées
          </p>
        </div>
        <button
          onClick={handleExportCSV}
          className="btn-secondary text-xs tracking-wider flex items-center gap-1.5"
        >
          📥 <span>Exporter CSV</span>
        </button>
      </div>

      {/* Quick Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => { setStatus(''); setPage(1); }}
          className={`px-4 py-2 text-xs font-heading font-bold uppercase transition-colors ${
            status === ''
              ? 'bg-white text-black'
              : 'bg-[#0d0d0d] border border-neutral-800 text-neutral-300 hover:border-white'
          }`}
        >
          Toutes
        </button>
        {STATUSES.map((st) => (
          <button
            key={st}
            onClick={() => { setStatus(st); setPage(1); }}
            className={`px-4 py-2 text-xs font-heading font-bold uppercase transition-colors ${
              status === st
                ? 'bg-white text-black'
                : 'bg-[#0d0d0d] border border-neutral-800 text-neutral-300 hover:border-white'
            }`}
          >
            {t(`status.${st}`)}
          </button>
        ))}
      </div>

      {/* Control Bar: Search + Sort + View Mode */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 dark-card p-4 items-center">
        <div className="md:col-span-5 relative">
          <input
            type="text"
            placeholder="Rechercher : N°, client, tél..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full dark-input pl-9 pr-8 py-2 text-sm"
          />
          <span className="absolute left-3 top-2.5 text-neutral-500 text-xs">🔍</span>
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-2.5 text-neutral-400 hover:text-white text-xs font-bold"
            >
              ✕
            </button>
          )}
        </div>

        {/* Time Sort Field */}
        <div className="md:col-span-4 flex items-center gap-2">
          <label className="text-xs font-heading font-bold uppercase text-neutral-400 whitespace-nowrap">
            Trier par temps :
          </label>
          <select
            value={sort}
            onChange={(e) => { setSort(e.target.value); setPage(1); }}
            className="w-full dark-input px-3 py-2 text-xs font-semibold"
          >
            <option value="desc">⏱️ Plus récentes d'abord</option>
            <option value="asc">⏳ Plus anciennes d'abord</option>
          </select>
        </div>

        {/* View Toggle */}
        <div className="md:col-span-3 flex justify-end gap-1">
          <button
            onClick={() => setViewMode('cards')}
            className={`px-3 py-2 text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              viewMode === 'cards'
                ? 'bg-white text-black'
                : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
            }`}
          >
            <span>🗂️</span> Fiches
          </button>
          <button
            onClick={() => setViewMode('table')}
            className={`px-3 py-2 text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              viewMode === 'table'
                ? 'bg-white text-black'
                : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
            }`}
          >
            <span>📋</span> Tableau
          </button>
        </div>
      </div>

      {/* Orders Counter */}
      {data?.pagination && (
        <div className="flex justify-between items-center text-xs text-neutral-400 px-1">
          <span>
            {data.pagination.total} commande(s) trouvée(s)
            {status && ` · Statut : "${t(`status.${status}`)}"`}
          </span>
          <span>
            Page {data.pagination.page} sur {data.pagination.pages || 1}
          </span>
        </div>
      )}

      {/* Content */}
      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-40 w-full" />
          ))}
        </div>
      ) : data?.orders?.length > 0 ? (
        viewMode === 'cards' ? (
          <div className="space-y-4">
            {data.orders.map((o) => {
              const name = o.guestName || o.user?.name || 'Client';
              const rawPhone = o.guestPhone || o.user?.phone || o.address?.phone || '';
              const cleanPhone = cleanTunisianPhone(rawPhone);
              const governorate = o.address?.governorate || '-';
              const city = o.address?.city || '';
              const addressLine = o.address?.address || '';
              const relativeTime = getRelativeTime(o.createdAt);
              const isFinished = FINISHED_STATUSES.includes(o.status);

              return (
                <div
                  key={o.id}
                  className="bg-[#0d0d0d] border border-neutral-800 hover:border-neutral-600 transition-colors"
                >
                  {/* Card Header */}
                  <div className="flex flex-wrap justify-between items-center gap-3 p-4 bg-black border-b border-neutral-800">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono font-black text-sm bg-white text-black px-2.5 py-1 tracking-wider">
                        #{o.orderNumber}
                      </span>
                      <div className="flex items-center gap-2 text-xs text-neutral-400">
                        <span className="font-semibold text-neutral-200">
                          📅 {formatDateTime(o.createdAt)}
                        </span>
                        {relativeTime && (
                          <span className="bg-neutral-800 text-neutral-300 px-2 py-0.5 text-[10px] font-bold uppercase">
                            {relativeTime}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Direct Status Update + Delete button */}
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="text-[11px] font-heading font-bold uppercase text-neutral-500">
                        Statut :
                      </label>
                      <select
                        value={o.status}
                        disabled={updateStatusMutation.isPending}
                        onChange={(e) =>
                          updateStatusMutation.mutate({ id: o.id, newStatus: e.target.value })
                        }
                        className="text-xs font-bold px-3 py-1.5 border border-neutral-700 bg-[#141414] text-white focus:outline-none focus:border-white cursor-pointer"
                      >
                        {STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {t(`status.${st}`)}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => setOrderToDelete(o)}
                        className={`text-xs font-heading font-bold px-3 py-1.5 border transition-colors ${
                          isFinished
                            ? 'bg-red-600 text-white border-red-600 hover:bg-red-500'
                            : 'bg-red-950/40 text-red-300 border-red-800/60 hover:bg-red-600 hover:text-white'
                        }`}
                        title="Supprimer cette commande"
                      >
                        🗑️ {o.status === 'DELIVERED' ? 'Supprimer (Terminée)' : 'Supprimer'}
                      </button>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 p-5">
                    {/* Customer & Delivery */}
                    <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-neutral-800 pr-0 md:pr-4 pb-4 md:pb-0 space-y-2.5">
                      <div className="text-[11px] font-heading font-bold uppercase text-neutral-500 tracking-wider">
                        Client & Livraison
                      </div>
                      <div className="font-heading font-bold text-base text-white">{name}</div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {rawPhone ? (
                          <>
                            <a
                              href={`tel:${rawPhone}`}
                              className="text-xs font-bold text-white bg-neutral-900 border border-neutral-700 hover:border-white px-2.5 py-1 inline-flex items-center gap-1"
                            >
                              📞 {rawPhone}
                            </a>
                            {cleanPhone && (
                              <a
                                href={`https://wa.me/${cleanPhone}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-600 px-2.5 py-1 inline-flex items-center gap-1"
                              >
                                💬 WhatsApp
                              </a>
                            )}
                          </>
                        ) : (
                          <span className="text-xs text-neutral-500">Aucun téléphone</span>
                        )}
                      </div>

                      <div className="text-xs text-neutral-400 pt-1 leading-relaxed">
                        <div className="font-semibold text-neutral-200">
                          📍 {governorate} {city ? `(${city})` : ''}
                        </div>
                        {addressLine && <div className="text-neutral-500">{addressLine}</div>}
                      </div>

                      {o.notes && (
                        <div className="bg-amber-500/10 border border-amber-500/30 p-2 text-xs text-amber-200">
                          <span className="font-bold">Note client :</span> {o.notes}
                        </div>
                      )}
                    </div>

                    {/* Items */}
                    <div className="md:col-span-5 border-b md:border-b-0 md:border-r border-neutral-800 pr-0 md:pr-4 pb-4 md:pb-0 space-y-2">
                      <div className="text-[11px] font-heading font-bold uppercase text-neutral-500 tracking-wider">
                        Chaussures commandées ({o.items?.length || 0})
                      </div>

                      <div className="space-y-2.5">
                        {o.items?.map((item, idx) => {
                          const img = item.product?.images?.[0]?.url;
                          return (
                            <div
                              key={idx}
                              className="flex items-center gap-3 bg-black p-2.5 border border-neutral-800"
                            >
                              {img && img !== '/placeholder-product.jpg' ? (
                                <img
                                  src={img}
                                  alt={item.name}
                                  className="w-12 h-12 object-cover border border-neutral-800 bg-neutral-900"
                                />
                              ) : (
                                <div className="w-12 h-12 bg-neutral-900 border border-neutral-800 flex items-center justify-center">
                                  <img src={logoMark} alt="" className="w-6 h-6 opacity-40" />
                                </div>
                              )}
                              <div className="flex-1 min-w-0">
                                <div className="font-heading font-bold text-sm text-white truncate">
                                  {item.name}
                                </div>
                                <div className="flex flex-wrap items-center gap-2 mt-1">
                                  <span className="bg-white text-black text-[11px] font-bold px-2 py-0.5">
                                    Taille : {item.size}
                                  </span>
                                  {item.color && (
                                    <span className="text-[11px] text-neutral-400">
                                      {item.color}
                                    </span>
                                  )}
                                  <span className="text-[11px] text-neutral-400">
                                    Qté : <strong className="text-white">{item.quantity}</strong>
                                  </span>
                                </div>
                              </div>
                              <div className="font-mono font-bold text-xs text-white whitespace-nowrap">
                                {(item.price * item.quantity).toFixed(2)} TND
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Financial Summary & Actions */}
                    <div className="md:col-span-3 flex flex-col justify-between space-y-4">
                      <div>
                        <div className="text-[11px] font-heading font-bold uppercase text-neutral-500 tracking-wider mb-2">
                          Total à encaisser
                        </div>
                        <div className="text-2xl font-mono font-black text-white">
                          {o.total.toFixed(2)} <span className="text-sm font-normal text-neutral-400">TND</span>
                        </div>
                        <div className="text-[11px] text-neutral-400 mt-1">
                          🚚 Livraison 48h incluse ({o.deliveryFee} DT)
                        </div>
                      </div>

                      <div className="space-y-2 pt-2">
                        <Link
                          to={`/admin/commandes/${o.id}`}
                          className="btn-primary w-full text-xs text-center py-2 block tracking-wider"
                        >
                          Détails & Suivi
                        </Link>
                        <button
                          onClick={() => handlePrintPDF(o.id)}
                          className="btn-secondary w-full text-xs py-2 flex items-center justify-center gap-1"
                        >
                          📄 <span>Imprimer Bon PDF</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Table View */
          <div className="dark-card overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-black border-b border-neutral-800 uppercase font-heading text-xs text-neutral-400">
                <tr>
                  <th className="p-4">N° Commande</th>
                  <th className="p-4">Date & Heure</th>
                  <th className="p-4">Client</th>
                  <th className="p-4">Téléphone</th>
                  <th className="p-4">Articles</th>
                  <th className="p-4">Total</th>
                  <th className="p-4">Statut</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800">
                {data.orders.map((o) => {
                  const name = o.guestName || o.user?.name || 'Client';
                  const rawPhone = o.guestPhone || o.user?.phone || o.address?.phone || '-';
                  const cleanPhone = cleanTunisianPhone(rawPhone);
                  return (
                    <tr key={o.id} className="hover:bg-neutral-900/50 transition-colors">
                      <td className="p-4 font-mono font-bold text-xs text-white">{o.orderNumber}</td>
                      <td className="p-4 text-xs">
                        <div className="font-semibold text-white">{formatDateTime(o.createdAt)}</div>
                        <div className="text-[10px] text-neutral-500">{getRelativeTime(o.createdAt)}</div>
                      </td>
                      <td className="p-4 font-semibold text-white">
                        {name}
                        <div className="text-[11px] text-neutral-400">{o.address?.governorate || ''}</div>
                      </td>
                      <td className="p-4 text-xs text-neutral-300">
                        <div>{rawPhone}</div>
                        {cleanPhone && (
                          <a
                            href={`https://wa.me/${cleanPhone}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[10px] text-emerald-400 font-bold hover:underline"
                          >
                            💬 WhatsApp
                          </a>
                        )}
                      </td>
                      <td className="p-4 text-xs text-neutral-300">
                        <div className="space-y-1">
                          {o.items?.map((it, idx) => (
                            <div key={idx}>
                              <span className="font-bold text-white">{it.name}</span>{' '}
                              <span className="bg-neutral-800 px-1.5 py-0.5 text-[10px] font-bold">
                                T{it.size}
                              </span>{' '}
                              <span className="text-neutral-400">(×{it.quantity})</span>
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="p-4 font-mono font-bold text-white">{o.total.toFixed(2)} TND</td>
                      <td className="p-4">
                        <select
                          value={o.status}
                          disabled={updateStatusMutation.isPending}
                          onChange={(e) =>
                            updateStatusMutation.mutate({ id: o.id, newStatus: e.target.value })
                          }
                          className="text-xs font-bold px-2 py-1 border border-neutral-700 bg-[#141414] text-white cursor-pointer"
                        >
                          {STATUSES.map((st) => (
                            <option key={st} value={st}>{t(`status.${st}`)}</option>
                          ))}
                        </select>
                      </td>
                      <td className="p-4 text-right space-x-2 whitespace-nowrap">
                        <Link
                          to={`/admin/commandes/${o.id}`}
                          className="btn-primary text-[10px] px-2.5 py-1.5 inline-block"
                        >
                          Gérer
                        </Link>
                        <button
                          onClick={() => handlePrintPDF(o.id)}
                          className="btn-secondary text-[10px] px-2 py-1.5 inline-block"
                          title="Imprimer le bon"
                        >
                          📄
                        </button>
                        <button
                          onClick={() => setOrderToDelete(o)}
                          className="bg-red-600 hover:bg-red-500 text-white text-[10px] px-2.5 py-1.5 font-bold"
                          title="Supprimer la commande"
                        >
                          🗑️
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )
      ) : (
        <div className="text-center py-16 dark-card">
          <div className="text-3xl mb-2">📦</div>
          <div className="font-heading font-bold text-white text-lg">Aucune commande trouvée</div>
          <p className="text-neutral-400 text-sm mt-1">
            {search || status
              ? 'Essayez de réinitialiser vos filtres.'
              : 'Les nouvelles commandes apparaîtront ici dès leur validation.'}
          </p>
          {(search || status) && (
            <button
              onClick={() => { setSearch(''); setStatus(''); }}
              className="btn-secondary text-xs mt-4"
            >
              Réinitialiser les filtres
            </button>
          )}
        </div>
      )}

      {/* Pagination */}
      {data?.pagination?.pages > 1 && (
        <div className="flex justify-center items-center gap-2 pt-4">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-3 py-1.5 text-xs font-heading font-bold border border-neutral-800 text-neutral-300 disabled:opacity-30 hover:border-white"
          >
            ← Précédent
          </button>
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
          <button
            onClick={() => setPage((p) => Math.min(data.pagination.pages, p + 1))}
            disabled={page === data.pagination.pages}
            className="px-3 py-1.5 text-xs font-heading font-bold border border-neutral-800 text-neutral-300 disabled:opacity-30 hover:border-white"
          >
            Suivant →
          </button>
        </div>
      )}

      {/* Confirm Delete Order Modal */}
      <ConfirmModal
        isOpen={Boolean(orderToDelete)}
        onClose={() => setOrderToDelete(null)}
        onConfirm={() => orderToDelete && deleteOrderMutation.mutate(orderToDelete.id)}
        isLoading={deleteOrderMutation.isPending}
        title="Supprimer la commande"
        message={
          orderToDelete
            ? `Voulez-vous vraiment supprimer définitivement la commande #${orderToDelete.orderNumber} (${
                orderToDelete.guestName || orderToDelete.user?.name || 'Client'
              }) ? Cette action est irréversible.`
            : ''
        }
        confirmText="Supprimer définitivement"
      />
    </div>
  );
}
