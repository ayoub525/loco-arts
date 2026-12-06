import { useTranslation } from 'react-i18next';
import logoFull from '../../assets/logo.png';
import logoMark from '../../assets/logo-mark.png';

export default function About() {
  const { t } = useTranslation();

  return (
    <div className="container-custom section-padding space-y-16">
      <div className="max-w-3xl">
        <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-neutral-500 mb-3 font-heading">
          <img src={logoMark} alt="" className="w-4 h-4 object-contain opacity-60" />
          <span>Artisanat Tunisien</span>
        </div>
        <h1 className="font-heading font-black text-4xl md:text-5xl mb-6 text-white">{t('pages.about.title')}</h1>
        <p className="text-neutral-300 text-lg leading-relaxed">{t('pages.about.story')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
        <div>
          <h2 className="font-heading font-black text-2xl md:text-3xl mb-4 text-white">{t('pages.about.mission')}</h2>
          <p className="text-neutral-400 leading-relaxed mb-6">{t('pages.about.missionText')}</p>
          <div className="space-y-4">
            <div className="border-l-2 border-white pl-4">
              <h3 className="font-heading font-bold text-base text-white">{t('pages.about.handmade')}</h3>
              <p className="text-sm text-neutral-400">{t('pages.about.handmadeDesc')}</p>
            </div>
            <div className="border-l-2 border-white pl-4">
              <h3 className="font-heading font-bold text-base text-white">{t('pages.about.quality')}</h3>
              <p className="text-sm text-neutral-400">{t('pages.about.qualityDesc')}</p>
            </div>
            <div className="border-l-2 border-white pl-4">
              <h3 className="font-heading font-bold text-base text-white">{t('pages.about.local')}</h3>
              <p className="text-sm text-neutral-400">{t('pages.about.localDesc')}</p>
            </div>
          </div>
        </div>
        <div className="dark-card p-10 flex items-center justify-center bg-black">
          <img src={logoFull} alt="LOCO Arts Studio" className="w-full max-w-sm object-contain" />
        </div>
      </div>
    </div>
  );
}
