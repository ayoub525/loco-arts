import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Badge from '../ui/Badge';
import SmartImage from '../ui/SmartImage';
import logoMark from '../../assets/logo-mark.png';
import { resolveProduct360Frames } from '../../lib/sneaker360';

export default function ProductCard({ product }) {
  const { t } = useTranslation();
  const rawImage = product.images?.[0]?.url;
  const spin360 = resolveProduct360Frames(product);
  const frames = spin360?.frames || [];
  const hasRealImage = rawImage && rawImage !== '/placeholder-product.jpg';
  const defaultSrc = hasRealImage ? rawImage : spin360?.hero || frames[1] || rawImage;

  const [hoverFrame, setHoverFrame] = useState(null);
  const cardRef = useRef(null);

  const hasStock = product.variants?.some((v) => v.isAvailable && v.stock > 0);
  const hasDiscount = product.oldPrice && product.oldPrice > product.price;

  const handleMouseMove = (e) => {
    if (!frames.length || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const ratio = Math.min(0.999, Math.max(0, (e.clientX - rect.left) / rect.width));
    setHoverFrame(Math.floor(ratio * frames.length));
  };

  const activeSrc = hoverFrame !== null && frames[hoverFrame] ? frames[hoverFrame] : defaultSrc;

  return (
    <Link to={`/produit/${product.slug}`} className="group block animate-slide-up">
      {/* Image with interactive 360° hover scrub */}
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoverFrame(null)}
        className="relative aspect-[3/4] bg-[#eaeaea] border border-neutral-800/80 group-hover:border-white/50 overflow-hidden mb-3 transition-colors duration-300"
      >
        <SmartImage
          src={activeSrc}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-300"
          logoClassName="w-20 h-20 group-hover:opacity-60 group-hover:scale-110 transition-all duration-500"
          fallbackLabel="LOCO ARTS"
        />

        {/* 360° indicator badge */}
        {frames.length > 0 && (
          <span className="absolute top-2 right-2 px-2 py-0.5 bg-black/75 text-white text-[9px] font-heading font-bold uppercase tracking-widest">
            {hoverFrame !== null ? `${hoverFrame * 45}°` : '360°'}
          </span>
        )}

        {/* Corner monogram watermark */}
        <img
          src={logoMark}
          alt=""
          className="w-6 h-6 object-contain absolute bottom-2 right-2 opacity-20 group-hover:opacity-60 transition-opacity pointer-events-none"
        />

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {product.isNew && <Badge variant="new">{t('product.new')}</Badge>}
          {hasDiscount && <Badge variant="danger">{t('product.promo')}</Badge>}
          {!hasStock && <Badge variant="danger">{t('product.soldOut')}</Badge>}
        </div>
      </div>

      {/* Info */}
      <div>
        <p className="text-[11px] text-neutral-500 uppercase tracking-widest mb-1">{product.category?.name}</p>
        <h3 className="font-heading font-semibold text-sm text-white mb-1 group-hover:text-neutral-300 transition-colors">
          {product.name}
        </h3>
        <div className="flex items-center gap-2">
          <span className="font-heading font-bold text-white">{product.price} {t('product.currency')}</span>
          {hasDiscount && (
            <span className="text-neutral-500 line-through text-sm">{product.oldPrice} {t('product.currency')}</span>
          )}
        </div>
      </div>
    </Link>
  );
}
