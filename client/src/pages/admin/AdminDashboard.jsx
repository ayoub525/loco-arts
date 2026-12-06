import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import api from '../../lib/axios';
import Skeleton from '../../components/ui/Skeleton';
import Badge from '../../components/ui/Badge';
import logoMark from '../../assets/logo-mark.png';

export default function AdminDashboard() {
  const { t } = useTranslation();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => api.get('/admin/dashboard').then(r => r.data),
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="font-heading font-black text-3xl text-white">{t('admin.dashboard')}</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
        <Skeleton className="h-80" />
      </div>
    );
  }

  const statCards = [
    {
      label: t('admin.todayOrders'),
      value: data?.todayOrders ?? 0,
      sub: 'Commandes reçues aujourd’hui',
      icon: '📦',
      to: '/admin/commandes',
    },
    {
      label: t('admin.pendingOrders'),
      value: data?.pendingOrders ?? 0,
      sub: 'À confirmer / préparer',
      icon: '⏳',
      to: '/admin/commandes',
      highlight: (data?.pendingOrders ?? 0) > 0,
    },
    {
      label: t('admin.totalSales'),
      value: `${(data?.totalSales ?? 0).toFixed(2)} TND`,
      sub: 'Chiffre d’affaires du mois',
      icon: '💰',
      to: '/admin/commandes',
    },
    {
      label: 'Catalogue & Messages',
      value: `${data?.totalProducts ?? 0} prod.`,
      sub: `${data?.newMessages ?? 0} message(s) non lu(s)`,
      icon: '👟',
      to: data?.newMessages > 0 ? '/admin/messages' : '/admin/produits',
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4 dark-card p-6 relative overflow-hidden">
        <img src={logoMark} alt="" className="w-24 h-24 object-contain absolute -right-4 -bottom-4 opacity-[0.06] pointer-events-none" />
        <div>
          <p className="text-[11px] font-heading uppercase tracking-[0.25em] text-neutral-500 mb-1">
            LOCO Arts · Gestion Boutique
          </p>
          <h1 className="font-heading font-black text-2xl md:text-3xl text-white">
            {t('admin.dashboard')}
          </h1>
          <p className="text-neutral-400 text-sm mt-0.5">
            Vue simple et rapide de vos commandes, ventes et produits
          </p>
        </div>
        <div className="flex flex-wrap gap-3 relative z-10">
          <Link to="/admin/commandes" className="btn-secondary text-xs py-2.5 px-4">
            📦 Gérer les commandes
          </Link>
          <Link to="/admin/produits/nouveau" className="btn-primary text-xs py-2.5 px-4">
            + {t('admin.addProduct')}
          </Link>
        </div>
      </div>

      {/* 4 Clear KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, i) => (
          <Link
            key={i}
            to={card.to}
            className={`p-6 border transition-all block hover:border-white ${
              card.highlight
                ? 'bg-amber-500/10 border-amber-500/40'
                : 'bg-[#0d0d0d] border-neutral-800'
            }`}
          >
            <div className="flex items-center justify-between text-2xl mb-3">
              <span>{card.icon}</span>
              <span className="text-[10px] font-heading uppercase tracking-wider text-neutral-500">
                Voir →
              </span>
            </div>
            <div className="text-xs uppercase font-heading text-neutral-400 font-semibold tracking-wider">
              {card.label}
            </div>
            <div className="text-2xl md:text-3xl font-heading font-black mt-1 text-white">
              {card.value}
            </div>
            <p className="text-[11px] text-neutral-500 mt-1.5">{card.sub}</p>
          </Link>
        ))}
      </div>

      {/* Recent Orders Quick Feed (Simple to read) */}
      <div className="dark-card p-6">
        <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
          <div>
            <h2 className="font-heading font-bold text-lg text-white">
              📋 Dernières commandes reçues
            </h2>
            <p className="text-xs text-neutral-500">
              Classées de la plus récente à la plus ancienne
            </p>
          </div>
          <Link to="/admin/commandes" className="btn-secondary text-xs py-2 px-4">
            Tout voir ({data?.pendingOrders ?? 0} en attente)
          </Link>
        </div>

        {data?.recentOrders?.length > 0 ? (
          <div className="divide-y divide-neutral-800/80">
            {data.recentOrders.map((o) => {
              const name = o.guestName || o.user?.name || 'Client';
              const phone = o.guestPhone || o.user?.phone || o.address?.phone || '-';
              return (
                <div
                  key={o.id}
                  className="py-3.5 flex flex-wrap items-center justify-between gap-4 hover:bg-neutral-900/40 px-2 transition-colors"
                >
                  <div className="min-w-[160px]">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-xs bg-white text-black px-2 py-0.5">
                        #{o.orderNumber}
                      </span>
                      <span className="text-xs text-neutral-500">
                        {new Date(o.createdAt).toLocaleString('fr-TN', {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <p className="font-semibold text-sm text-white mt-1">
                      {name} · <span className="text-neutral-400 font-normal">{phone}</span>
                    </p>
                  </div>

                  <div className="flex-1 min-w-[200px] text-xs text-neutral-300">
                    {o.items?.map((it, idx) => (
                      <span key={idx} className="inline-block mr-2 mb-1 bg-neutral-900 border border-neutral-800 px-2 py-0.5">
                        {it.name} <strong>(T{it.size} × {it.quantity})</strong>
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="font-mono font-bold text-sm text-white">{o.total.toFixed(2)} TND</div>
                      <div className="text-[11px] text-neutral-500">{o.address?.governorate || ''}</div>
                    </div>
                    <Badge variant={o.status}>{t(`status.${o.status}`)}</Badge>
                    <Link
                      to={`/admin/commandes/${o.id}`}
                      className="text-xs font-heading font-bold uppercase underline text-neutral-300 hover:text-white"
                    >
                      Ouvrir
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-neutral-500 text-sm py-4">Aucune commande récente.</p>
        )}
      </div>

      {/* Chart 7 Days */}
      <div className="dark-card p-6">
        <h2 className="font-heading font-bold text-lg mb-6 text-white">Ventes des 7 derniers jours (TND)</h2>
        <div className="h-72 w-full">
          {data?.salesChart && (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.salesChart}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#262626" />
                <XAxis dataKey="date" stroke="#737373" fontSize={11} tickLine={false} />
                <YAxis stroke="#737373" fontSize={11} tickLine={false} />
                <Tooltip
                  formatter={(val) => [`${val} TND`, 'Revenu']}
                  contentStyle={{
                    backgroundColor: '#000',
                    color: '#fff',
                    borderRadius: '0px',
                    border: '1px solid #333',
                  }}
                />
                <Bar dataKey="revenue" fill="#ffffff" radius={[0, 0, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Tables: Low Stock & Best Sellers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Low Stock Alerts */}
        <div className="dark-card p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-heading font-bold text-sm uppercase tracking-wider text-white">
              ⚠️ Alertes stock faible
            </h2>
            <Link to="/admin/produits" className="text-xs underline font-heading font-bold text-neutral-300 hover:text-white">
              Gérer
            </Link>
          </div>
          {data?.lowStock?.length > 0 ? (
            <div className="divide-y divide-neutral-800 text-sm">
              {data.lowStock.map((v) => (
                <div key={v.id} className="py-2.5 flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-white">{v.product?.name}</p>
                    <p className="text-xs text-neutral-400">Taille: {v.size} {v.color && `· ${v.color}`}</p>
                  </div>
                  <span className="font-bold text-amber-300 bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-xs">
                    {v.stock} restant(s)
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-neutral-500 text-sm py-4">Tous les stocks sont normaux.</p>
          )}
        </div>

        {/* Best sellers */}
        <div className="dark-card p-6">
          <h2 className="font-heading font-bold text-sm uppercase tracking-wider text-white mb-4">
            🏆 Meilleures ventes
          </h2>
          {data?.bestSellers?.length > 0 ? (
            <div className="divide-y divide-neutral-800 text-sm">
              {data.bestSellers.map((prod, i) => (
                <div key={i} className="py-2.5 flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-white">{prod.name}</p>
                    <p className="text-xs text-neutral-400">{prod.price} TND</p>
                  </div>
                  <span className="font-bold bg-white text-black px-2 py-0.5 text-xs">
                    {prod.totalSold} vendus
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-neutral-500 text-sm py-4">Pas encore assez de données de vente.</p>
          )}
        </div>
      </div>
    </div>
  );
}
