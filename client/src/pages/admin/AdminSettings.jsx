import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../../lib/axios';
import toast from 'react-hot-toast';

export default function AdminSettings() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const [settings, setSettings] = useState({
    shopName: '',
    tagline: '',
    phone: '',
    email: '',
    address: '',
    deliveryFee: '8',
    freeShippingThreshold: '0',
    heroTitle: '',
    heroSubtitle: '',
    instagram: '',
    facebook: '',
    tiktok: '',
  });

  const { data, isSuccess } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: () => api.get('/admin/settings').then(r => r.data),
  });

  useEffect(() => {
    if (isSuccess && data) {
      setSettings(prev => ({ ...prev, ...data }));
    }
  }, [isSuccess, data]);

  const updateMutation = useMutation({
    mutationFn: (newSettings) => api.put('/admin/settings', newSettings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-settings'] });
      queryClient.invalidateQueries({ queryKey: ['public-settings'] });
      toast.success('Paramètres enregistrés avec succès');
    },
    onError: () => toast.error("Erreur lors de l'enregistrement"),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    updateMutation.mutate(settings);
  };

  return (
    <div className="space-y-6 max-w-3xl pb-16">
      <div>
        <h1 className="font-heading font-black text-3xl text-white">{t('admin.settings')}</h1>
        <p className="text-neutral-400 text-sm">Configurez les coordonnées, frais de livraison (8 DT) et textes du site</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="dark-card p-6 space-y-4">
          <h2 className="font-heading font-bold text-sm uppercase tracking-wide text-white">
            🏪 1. Boutique
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1 text-neutral-300">{t('admin.shopName')}</label>
              <input
                type="text"
                value={settings.shopName}
                onChange={(e) => setSettings({ ...settings, shopName: e.target.value })}
                className="w-full dark-input px-4 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1 text-neutral-300">Slogan</label>
              <input
                type="text"
                value={settings.tagline}
                onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                className="w-full dark-input px-4 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="dark-card p-6 space-y-4">
          <h2 className="font-heading font-bold text-sm uppercase tracking-wide text-white">
            🚚 2. Livraison 48h & Tarifs
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1 text-neutral-300">{t('admin.deliveryFee')}</label>
              <input
                type="number"
                step="0.5"
                value={settings.deliveryFee}
                onChange={(e) => setSettings({ ...settings, deliveryFee: e.target.value })}
                className="w-full dark-input px-4 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1 text-neutral-300">{t('admin.freeShippingThreshold')}</label>
              <input
                type="number"
                step="5"
                value={settings.freeShippingThreshold}
                onChange={(e) => setSettings({ ...settings, freeShippingThreshold: e.target.value })}
                className="w-full dark-input px-4 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="dark-card p-6 space-y-4">
          <h2 className="font-heading font-bold text-sm uppercase tracking-wide text-white">
            📞 3. Contact & Réseaux Sociaux
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1 text-neutral-300">Téléphone</label>
              <input
                type="text"
                value={settings.phone}
                onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                className="w-full dark-input px-4 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1 text-neutral-300">Email</label>
              <input
                type="email"
                value={settings.email}
                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                className="w-full dark-input px-4 py-2 text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold mb-1 text-neutral-300">Adresse</label>
              <input
                type="text"
                value={settings.address}
                onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                className="w-full dark-input px-4 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1 text-neutral-300">Instagram URL</label>
              <input
                type="text"
                value={settings.instagram}
                onChange={(e) => setSettings({ ...settings, instagram: e.target.value })}
                className="w-full dark-input px-4 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1 text-neutral-300">Facebook URL</label>
              <input
                type="text"
                value={settings.facebook}
                onChange={(e) => setSettings({ ...settings, facebook: e.target.value })}
                className="w-full dark-input px-4 py-2 text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold mb-1 text-neutral-300">TikTok URL</label>
              <input
                type="text"
                value={settings.tiktok}
                onChange={(e) => setSettings({ ...settings, tiktok: e.target.value })}
                className="w-full dark-input px-4 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="dark-card p-6 space-y-4">
          <h2 className="font-heading font-bold text-sm uppercase tracking-wide text-white">
            🎨 4. Bannière d'accueil
          </h2>
          <div>
            <label className="block text-sm font-semibold mb-1 text-neutral-300">Titre principal</label>
            <input
              type="text"
              value={settings.heroTitle}
              onChange={(e) => setSettings({ ...settings, heroTitle: e.target.value })}
              className="w-full dark-input px-4 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1 text-neutral-300">Sous-titre</label>
            <textarea
              rows={2}
              value={settings.heroSubtitle}
              onChange={(e) => setSettings({ ...settings, heroSubtitle: e.target.value })}
              className="w-full dark-input px-4 py-2 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={updateMutation.isPending}
          className="btn-primary py-3 px-8 text-sm"
        >
          {updateMutation.isPending ? 'Enregistrement...' : t('admin.save')}
        </button>
      </form>
    </div>
  );
}
