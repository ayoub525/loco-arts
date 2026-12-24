import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import api from '../lib/axios';
import ProductCard from '../components/product/ProductCard';
import Product360Viewer from '../components/product/Product360Viewer';
import { ProductCardSkeleton } from '../components/ui/Skeleton';
import { SNEAKER_360_COLLECTION } from '../lib/sneaker360';
import logoMark from '../assets/logo-mark.png';
import logoWordmark from '../assets/logo-wordmark.png';

export default function Home() {
  const { t } = useTranslation();
  const [activeShowcaseIdx, setActiveShowcaseIdx] = useState(0);

  const { data: featured, isLoading: loadingFeatured } = useQuery({
    queryKey: ['featured-products'],
    queryFn: () => api.get('/products/featured').then(r => r.data),
  });

  const { data: newArrivals, isLoading: loadingNew } = useQuery({
    queryKey: ['new-arrivals'],
    queryFn: () => api.get('/products/new-arrivals').then(r => r.data),
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get('/categories').then(r => r.data),
  });

  return (
    <div className="text-white">
      {/* HERO SECTION */}
      <section className="relative min-h-[88vh] flex items-center bg-loco-grid overflow-hidden border-b border-neutral-900">
        {/* Subtle radial spotlight */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_35%,rgba(255,255,255,0.08),transparent_55%)] pointer-events-none" />
        {/* Giant background watermark */}
        <img
          src={logoMark}
          alt=""
          className="w-[520px] h-[520px] object-contain absolute -left-24 -bottom-24 opacity-[0.03] pointer-events-none select-none"
        />

        <div className="container-custom grid grid-cols-1 lg:grid-cols-2 gap-12 items-center py-16 relative z-10">
          <div className="animate-slide-up">
            <div className="inline-flex items-center gap-2.5 px-3 py-1.5 border border-neutral-800 bg-[#0d0d0d] mb-6">
              <img src={logoMark} alt="" className="w-4 h-4 object-contain" />
              <span className="font-heading text-[11px] uppercase tracking-[0.3em] text-neutral-300">
                CR.EATIVE STUDIO · TUNIS
              </span>
            </div>

            <h1 className="font-heading font-black text-5xl md:text-7xl leading-[0.95] mb-6 text-white">
              {t('home.heroTitle')}
            </h1>
            <p className="text-neutral-400 text-lg mb-8 max-w-md font-body leading-relaxed">
              {t('home.heroSubtitle')}
            </p>

            {/* Delivery 48h / 8 DT badge */}
            <div className="inline-flex items-center gap-3 px-4 py-2.5 bg-[#0f0f0f] border border-neutral-800 mb-8 text-xs text-neutral-200">
              <span>🚚</span>
              <span>
                Livraison express sous <strong className="text-white">48 heures</strong> partout en Tunisie ·{' '}
                <strong className="text-white">8 DT</strong>
              </span>
            </div>

            <div className="flex flex-wrap gap-4">
              <Link to="/boutique" className="btn-primary">{t('home.shopNow')}</Link>
              <Link to="/boutique?category=personnalise" className="btn-secondary">{t('home.customOrders')}</Link>
            </div>
          </div>

          {/* Right: Interactive 360° Sneaker Showcase */}
          <div className="animate-fade-in">
            <div className="relative max-w-lg mx-auto bg-[#0a0a0a] border border-neutral-800 p-4 md:p-6">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <img src={logoMark} alt="" className="w-4 h-4 object-contain opacity-80" />
                  <span className="text-[10px] font-heading uppercase tracking-[0.25em] text-neutral-300">
                    {SNEAKER_360_COLLECTION[activeShowcaseIdx].name}
                  </span>
                </div>
                <span className="text-[10px] font-heading uppercase tracking-[0.2em] text-neutral-500">
                  {SNEAKER_360_COLLECTION[activeShowcaseIdx].colorway}
                </span>
              </div>

              <Product360Viewer
                frames={SNEAKER_360_COLLECTION[activeShowcaseIdx].frames}
                productName={SNEAKER_360_COLLECTION[activeShowcaseIdx].name}
                autoPlay
                compact
              />

              {/* Model switcher for the 3 Kilim sneakers */}
              <div className="grid grid-cols-3 gap-2 mt-3">
                {SNEAKER_360_COLLECTION.map((model, idx) => (
                  <button
                    key={model.key}
                    type="button"
                    onClick={() => setActiveShowcaseIdx(idx)}
                    className={`flex items-center gap-2 p-2 border text-left transition-all ${
                      idx === activeShowcaseIdx
                        ? 'border-white bg-white text-black'
                        : 'border-neutral-800 bg-[#111] text-neutral-300 hover:border-neutral-600'
                    }`}
                  >
                    <img
                      src={model.hero}
                      alt={model.name}
                      className="w-9 h-9 object-cover bg-[#eaeaea] flex-shrink-0"
                    />
                    <span className="text-[10px] font-heading font-bold uppercase tracking-wider leading-tight line-clamp-2">
                      {model.colorway}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BRAND SIGNATURE STRIP */}
      <div className="bg-black border-b border-neutral-900 py-4 overflow-hidden">
        <div className="container-custom flex flex-wrap items-center justify-center md:justify-between gap-6 text-[11px] font-heading uppercase tracking-[0.25em] text-neutral-400">
          <span className="flex items-center gap-2"><img src={logoMark} alt="" className="w-4 h-4 object-contain opacity-70" /> CUSTOM ARTS</span>
          <span className="text-neutral-700">·</span>
          <span>RENOVATION</span>
          <span className="text-neutral-700">·</span>
          <span>REPAIR & MAKING</span>
          <span className="text-neutral-700">·</span>
          <span className="text-white font-bold">LIVRAISON 48H · 8 DT</span>
        </div>
      </div>

      {/* FEATURED PRODUCTS */}
      <section className="section-padding">
        <div className="container-custom">
          <div className="flex flex-col items-center mb-12">
            <img src={logoMark} alt="" className="w-8 h-8 object-contain opacity-60 mb-3" />
            <h2 className="font-heading font-black text-3xl md:text-4xl text-center">{t('home.featured')}</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {loadingFeatured
              ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
              : featured?.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} />)
            }
          </div>
          <div className="text-center mt-10">
            <Link to="/boutique" className="btn-secondary">{t('home.shopNow')}</Link>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="section-padding bg-white/[0.02] border-y border-neutral-900">
        <div className="container-custom">
          <h2 className="font-heading font-black text-3xl md:text-4xl text-center mb-12">{t('home.categories')}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {(categories || []).map((cat) => (
              <Link
                key={cat.id}
                to={`/boutique?category=${cat.slug}`}
                className="group relative aspect-[3/4] bg-[#111] border border-neutral-800 hover:border-white overflow-hidden transition-all duration-300"
              >
                <div className="absolute inset-0 flex items-center justify-center">
                  <img
                    src={logoMark}
                    alt=""
                    className="w-24 h-24 object-contain opacity-15 group-hover:opacity-40 group-hover:scale-110 transition-all duration-500"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                <div className="absolute inset-0 flex flex-col justify-end p-6">
                  <span className="text-[10px] font-heading uppercase tracking-[0.25em] text-neutral-400 mb-1">
                    Collection
                  </span>
                  <h3 className="font-heading font-bold text-white text-xl uppercase tracking-wide">
                    {cat.name}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* NEW ARRIVALS */}
      {newArrivals?.length > 0 && (
        <section className="section-padding">
          <div className="container-custom">
            <h2 className="font-heading font-black text-3xl md:text-4xl text-center mb-12">{t('home.newArrivals')}</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {loadingNew
                ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
                : newArrivals?.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} />)
              }
            </div>
          </div>
        </section>
      )}

      {/* BRAND STORY */}
      <section className="section-padding bg-white/[0.02] border-t border-neutral-900">
        <div className="container-custom grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="font-heading text-xs uppercase tracking-[0.3em] text-neutral-500 mb-3">CR.EATIVE STUDIO</p>
            <h2 className="font-heading font-black text-3xl md:text-4xl mb-6">{t('home.brandStoryTitle')}</h2>
            <p className="text-neutral-400 leading-relaxed mb-6">{t('home.brandStory')}</p>
            <p className="font-heading font-bold text-lg text-white">{t('home.madeWith')}</p>
          </div>
          <div>
            <div className="aspect-square max-w-md mx-auto bg-black border border-neutral-800 p-10 flex flex-col items-center justify-center relative overflow-hidden">
              <img src={logoMark} alt="" className="w-56 h-56 object-contain opacity-10 absolute" />
              <img src={logoWordmark} alt="LOCO Arts" className="w-60 object-contain relative z-10 mb-4" />
              <p className="text-[11px] font-heading uppercase tracking-[0.3em] text-neutral-400 relative z-10">
                TUNIS · ARTISANAT
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="section-padding bg-black/65 text-white border-t border-neutral-900">
        <div className="container-custom">
          <h2 className="font-heading font-black text-3xl md:text-4xl text-center mb-12">{t('home.servicesTitle')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { title: t('home.customArts'), desc: t('home.customArtsDesc'), icon: '🎨' },
              { title: t('home.renovation'), desc: t('home.renovationDesc'), icon: '✨' },
              { title: t('home.repair'), desc: t('home.repairDesc'), icon: '🔧' },
            ].map((s, i) => (
              <div key={i} className="bg-[#0b0b0b] border border-neutral-800 p-8 hover:border-white transition-colors duration-300 relative overflow-hidden group">
                <img src={logoMark} alt="" className="w-16 h-16 object-contain absolute -bottom-3 -right-3 opacity-[0.06] group-hover:opacity-20 transition-opacity" />
                <span className="text-4xl mb-4 block">{s.icon}</span>
                <h3 className="font-heading font-bold text-xl mb-3 text-white">{s.title}</h3>
                <p className="text-neutral-400 text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
