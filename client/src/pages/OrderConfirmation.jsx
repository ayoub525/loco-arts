import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import logoMark from '../assets/logo-mark.png';

export default function OrderConfirmation() {
  const { orderNumber } = useParams();
  const { t } = useTranslation();

  return (
    <div className="container-custom section-padding text-center max-w-2xl mx-auto">
      <img src={logoMark} alt="LOCO Arts" className="w-16 h-16 object-contain mx-auto mb-6 opacity-90" />
      <h1 className="font-heading font-black text-4xl mb-4 text-white">{t('confirmation.title')}</h1>
      <p className="text-neutral-400 text-lg mb-8">{t('confirmation.subtitle')}</p>

      <div className="dark-card p-8 mb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-neutral-500 mb-2">{t('confirmation.orderNumber')}</p>
        <p className="font-mono font-black text-2xl text-white tracking-wider">{orderNumber}</p>
      </div>

      <p className="text-neutral-300 mb-8 leading-relaxed">{t('confirmation.estimatedDelivery')}</p>

      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link to="/suivre-commande" className="btn-primary">{t('confirmation.trackOrder')}</Link>
        <Link to="/boutique" className="btn-secondary">{t('confirmation.continueShopping')}</Link>
      </div>
    </div>
  );
}
