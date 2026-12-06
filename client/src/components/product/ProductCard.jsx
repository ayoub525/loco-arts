import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Badge from '../ui/Badge';
import logoMark from '../../assets/logo-mark.png';

export default function ProductCard({ product }) {
  const { t } = useTranslation();
  const image = product.images?.[0]?.url;
  const hasStock = product.variants?.some((v) => v.isAvailable && v.stock > 0);
  const hasDiscount = product.oldPrice && product.oldPrice > product.price;

  return (
    <Link to={`/produit/${product.slug}`} className="group block animate-slide-up">
      {/* Image */}
      <div className="relative aspect-[3/4] bg-[#0f0f0f] border border-neutral-800/80 group-hover:border-white/50 overflow-hidden mb-3 transition-colors duration-300">
        {image && image !== '/placeholder-product.jpg' ? (
          <img
            src={image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#111] to-[#070707] p-6">
            <img
              src={logoMark}
              alt="LOCO Arts"
              className="w-20 h-20 object-contain opacity-30 group-hover:opacity-60 group-hover:scale-110 transition-all duration-500"
            />
            <span className="mt-3 text-[10px] font-heading uppercase tracking-[0.25em] text-neutral-500">
              LOCO ARTS
            </span>
          </div>
        )}

        {/* Corner monogram watermark on photo hover */}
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
