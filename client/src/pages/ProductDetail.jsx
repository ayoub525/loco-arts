import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import api from '../lib/axios';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/product/ProductCard';
import Product360Viewer from '../components/product/Product360Viewer';
import Badge from '../components/ui/Badge';
import Skeleton from '../components/ui/Skeleton';
import SmartImage from '../components/ui/SmartImage';
import { resolveProduct360Frames } from '../lib/sneaker360';

export default function ProductDetail() {
  const { slug } = useParams();
  const { t } = useTranslation();
  const { addToCart } = useCart();
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [viewMode, setViewMode] = useState('360');

  const { data, isLoading } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => api.get(`/products/${slug}`).then(r => r.data),
  });

  if (isLoading) {
    return (
      <div className="container-custom section-padding">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <Skeleton className="aspect-square" />
          <div className="space-y-4">
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="h-8 w-1/4" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      </div>
    );
  }

  const { product, related } = data || {};
  if (!product) {
    return (
      <div className="container-custom section-padding text-center text-neutral-400">
        <p>{t('shop.noProducts')}</p>
      </div>
    );
  }

  const colors = [...new Set(product.variants.map(v => v.color).filter(Boolean))];
  const hasStock = product.variants.some(v => v.isAvailable && v.stock > 0);
  const hasDiscount = product.oldPrice && product.oldPrice > product.price;
  const spin360 = resolveProduct360Frames(product);
  const has360 = Boolean(spin360?.frames?.length);

  const getVariant = () => {
    return product.variants.find(v =>
      v.size === selectedSize && (!selectedColor || v.color === selectedColor)
    );
  };

  const handleAddToCart = () => {
    const variant = getVariant();
    if (!variant) return;
    addToCart(product, variant, quantity);
  };

  return (
    <div className="container-custom section-padding">
      {/* Breadcrumb */}
      <nav className="flex items-center text-sm text-neutral-500 mb-8 space-x-2">
        <Link to="/" className="hover:text-white">Accueil</Link>
        <span>/</span>
        <Link to="/boutique" className="hover:text-white">Boutique</Link>
        <span>/</span>
        <Link to={`/boutique?category=${product.category?.slug}`} className="hover:text-white">{product.category?.name}</Link>
        <span>/</span>
        <span className="text-white">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Gallery / Interactive 360° Viewer */}
        <div>
          {has360 && (
            <div className="flex items-center gap-2 mb-3">
              <button
                type="button"
                onClick={() => setViewMode('360')}
                className={`px-4 py-2 text-xs font-heading font-bold uppercase tracking-widest border transition-colors ${
                  viewMode === '360'
                    ? 'bg-white text-black border-white'
                    : 'bg-[#0d0d0d] text-neutral-300 border-neutral-800 hover:border-white'
                }`}
              >
                ↻ Vue 360° (8 Angles)
              </button>
              <button
                type="button"
                onClick={() => setViewMode('photos')}
                className={`px-4 py-2 text-xs font-heading font-bold uppercase tracking-widest border transition-colors ${
                  viewMode === 'photos'
                    ? 'bg-white text-black border-white'
                    : 'bg-[#0d0d0d] text-neutral-300 border-neutral-800 hover:border-white'
                }`}
              >
                Photos
              </button>
            </div>
          )}

          {has360 && viewMode === '360' ? (
            <Product360Viewer frames={spin360.frames} productName={product.name} />
          ) : (
            <>
              <div className="aspect-square bg-[#0e0e0e] border border-neutral-800 mb-4 overflow-hidden flex items-center justify-center">
                <SmartImage
                  src={product.images?.[activeImage]?.url}
                  alt={product.name}
                  className="w-full h-full object-cover"
                  logoClassName="w-28 h-28"
                  fallbackLabel="LOCO ARTS STUDIO"
                  loading="eager"
                />
              </div>
              {product.images?.length > 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {product.images.map((img, i) => (
                    <button
                      key={img.id}
                      onClick={() => setActiveImage(i)}
                      className={`aspect-square bg-[#0e0e0e] border-2 overflow-hidden ${i === activeImage ? 'border-white' : 'border-neutral-800'}`}
                    >
                      <SmartImage
                        src={img.url}
                        alt=""
                        className="w-full h-full object-cover"
                        logoClassName="w-8 h-8"
                      />
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Info */}
        <div>
          <p className="text-xs text-neutral-400 uppercase tracking-[0.2em] mb-2">{product.category?.name}</p>
          <h1 className="font-heading font-black text-3xl md:text-4xl mb-4 text-white">{product.name}</h1>

          <div className="flex items-center gap-3 mb-6">
            <span className="font-heading font-black text-2xl text-white">{product.price} {t('product.currency')}</span>
            {hasDiscount && (
              <span className="text-neutral-500 line-through text-lg">{product.oldPrice} {t('product.currency')}</span>
            )}
            {!hasStock && <Badge variant="danger">{t('product.soldOut')}</Badge>}
          </div>

          {product.description && (
            <p className="text-neutral-300 leading-relaxed mb-8">{product.description}</p>
          )}

          {/* Colors */}
          {colors.length > 1 && (
            <div className="mb-6">
              <label className="font-heading font-semibold text-sm uppercase tracking-wide mb-3 block text-neutral-300">Couleur</label>
              <div className="flex gap-2">
                {colors.map(c => (
                  <button
                    key={c}
                    onClick={() => setSelectedColor(c)}
                    className={`px-4 py-2 border text-sm ${
                      selectedColor === c
                        ? 'border-white bg-white text-black font-bold'
                        : 'border-neutral-800 text-neutral-300 hover:border-white'
                    } transition-colors`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Sizes */}
          <div className="mb-6">
            <label className="font-heading font-semibold text-sm uppercase tracking-wide mb-3 block text-neutral-300">{t('product.selectSize')}</label>
            <div className="grid grid-cols-5 sm:grid-cols-7 gap-2">
              {product.variants.filter((v, i, arr) => arr.findIndex(x => x.size === v.size) === i).map(v => {
                const variant = product.variants.find(x => x.size === v.size && (!selectedColor || x.color === selectedColor));
                const inStock = variant?.isAvailable && variant?.stock > 0;
                return (
                  <button
                    key={v.size}
                    disabled={!inStock}
                    onClick={() => setSelectedSize(v.size)}
                    className={`py-3 border text-sm font-heading font-semibold transition-all ${
                      !inStock
                        ? 'border-neutral-900 text-neutral-700 line-through cursor-not-allowed'
                        : selectedSize === v.size
                        ? 'border-white bg-white text-black font-bold'
                        : 'border-neutral-800 text-neutral-200 hover:border-white'
                    }`}
                  >
                    {v.size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity */}
          <div className="mb-8">
            <label className="font-heading font-semibold text-sm uppercase tracking-wide mb-3 block text-neutral-300">{t('product.quantity')}</label>
            <div className="flex items-center border border-neutral-800 bg-[#0d0d0d] w-fit">
              <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="px-4 py-3 hover:bg-neutral-800 text-lg text-white">−</button>
              <span className="px-6 py-3 font-heading font-semibold border-x border-neutral-800 text-white">{quantity}</span>
              <button onClick={() => setQuantity(q => Math.min(10, q + 1))} className="px-4 py-3 hover:bg-neutral-800 text-lg text-white">+</button>
            </div>
          </div>

          {/* Add to cart */}
          <button
            onClick={handleAddToCart}
            disabled={!hasStock || !selectedSize}
            className={`w-full py-4 font-heading font-bold text-sm uppercase tracking-widest transition-all ${
              hasStock && selectedSize ? 'btn-primary' : 'bg-neutral-900 text-neutral-600 border border-neutral-800 cursor-not-allowed'
            }`}
          >
            {!hasStock ? t('product.soldOut') : !selectedSize ? t('product.selectSize') : t('product.addToCart')}
          </button>

          {/* Delivery 48h & 8 DT Info */}
          <div className="mt-6 p-4 border border-neutral-800 bg-[#0d0d0d] flex items-start gap-3 text-xs leading-relaxed text-neutral-300">
            <span className="text-xl">🚚</span>
            <div>
              <span className="font-heading font-bold uppercase block text-white mb-1 tracking-wide">
                Livraison express sous 48 heures · 8 DT
              </span>
              <p className="text-neutral-400">
                Livraison partout en Tunisie pendant <strong className="text-white">48 heures</strong> pour un tarif unique de <strong className="text-white">8 DT</strong>. Paiement à la réception.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Related products */}
      {related?.length > 0 && (
        <section className="mt-20">
          <h2 className="font-heading font-black text-2xl mb-8 text-white">{t('product.relatedProducts')}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {related.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
