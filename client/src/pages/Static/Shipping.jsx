import { useTranslation } from 'react-i18next';

export default function Shipping() {
  const { t } = useTranslation();

  return (
    <div className="container-custom section-padding max-w-3xl mx-auto space-y-10">
      <h1 className="font-heading font-black text-4xl md:text-5xl mb-6 text-white">{t('pages.shipping.title')}</h1>

      <div className="dark-card p-6 md:p-8 space-y-4">
        <h2 className="font-heading font-bold text-xl text-white">🚚 {t('pages.shipping.deliveryTitle')}</h2>
        <p className="text-neutral-300 leading-relaxed">{t('pages.shipping.deliveryText')}</p>
        <div className="bg-black p-4 border border-neutral-800 text-sm font-semibold text-white">
          {t('pages.shipping.deliveryFee')}
        </div>
      </div>

      <div className="dark-card p-6 md:p-8 space-y-4">
        <h2 className="font-heading font-bold text-xl text-white">🔄 {t('pages.shipping.returnsTitle')}</h2>
        <p className="text-neutral-300 leading-relaxed">{t('pages.shipping.returnsText')}</p>
        <p className="text-neutral-500 text-sm">{t('pages.shipping.contact')}</p>
      </div>
    </div>
  );
}
