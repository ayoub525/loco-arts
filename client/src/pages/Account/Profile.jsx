import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

export default function Profile() {
  const { user } = useAuth();
  const { t } = useTranslation();

  return (
    <div className="container-custom section-padding max-w-2xl mx-auto">
      <h1 className="font-heading font-black text-3xl md:text-4xl mb-6 text-white">{t('auth.profile')}</h1>

      <div className="dark-card p-6 md:p-8 space-y-6">
        <div>
          <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-1">{t('auth.name')}</label>
          <div className="font-medium text-lg text-white">{user?.name}</div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-1">{t('auth.email')}</label>
          <div className="font-medium text-lg text-white">{user?.email}</div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-1">{t('auth.phone')}</label>
          <div className="font-medium text-lg text-white">{user?.phone || 'Non renseigné'}</div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-1">Rôle</label>
          <div className="font-medium text-xs inline-block px-2.5 py-1 bg-neutral-800 text-neutral-200 uppercase">{user?.role}</div>
        </div>

        <div className="pt-4 border-t border-neutral-800 flex flex-wrap gap-4">
          <Link to="/compte/commandes" className="btn-secondary text-sm">
            {t('auth.myOrders')}
          </Link>
          {user?.role === 'ADMIN' && (
            <Link to="/admin" className="btn-primary text-sm">
              Panneau d'administration
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
