/**
 * Maps products (or fallback showcase models) to their 8-frame 360-degree turnaround assets.
 * Frame order: 0°, 45°, 90°, 135°, 180°, 225°, 270°, 315°.
 */
export const SNEAKER_360_COLLECTION = [
  {
    key: 'kilim-grey',
    name: 'Kilim Urbain Gris & Noir',
    colorway: 'Gris · Noir · Écru',
    hero: '/360/kilim-grey/hero.jpg',
    frames: Array.from({ length: 8 }, (_, i) => `/360/kilim-grey/${i}.jpg`),
  },
  {
    key: 'kilim-green',
    name: 'Kilim Émeraude & Magenta',
    colorway: 'Vert · Rose · Beige',
    hero: '/360/kilim-green/hero.jpg',
    frames: Array.from({ length: 8 }, (_, i) => `/360/kilim-green/${i}.jpg`),
  },
  {
    key: 'kilim-purple',
    name: 'Kilim Prune & Or',
    colorway: 'Violet · Or · Noir',
    hero: '/360/kilim-purple/hero.jpg',
    frames: Array.from({ length: 8 }, (_, i) => `/360/kilim-purple/${i}.jpg`),
  },
];

const KEYWORD_MAP = [
  { key: 'kilim-green', regex: /vert|green|rose|pink|magenta|emeraude|émeraude/i },
  { key: 'kilim-purple', regex: /violet|purple|prune|plum|or|gold|chelsea|marron|beige/i },
  { key: 'kilim-grey', regex: /gris|grey|gray|noir|black|blanc|white/i },
];

export function resolveProduct360Frames(product) {
  if (!product) return null;

  // 1. If product explicitly has >= 4 uploaded images, use them directly as 360° frames
  if (Array.isArray(product.images) && product.images.length >= 4) {
    const valid = product.images.map((i) => i?.url).filter((u) => u && u !== '/placeholder-product.jpg');
    if (valid.length >= 4) {
      return {
        key: product.slug || product.id,
        name: product.name,
        frames: valid,
      };
    }
  }

  // 2. Match by product name / slug / variant color to one of the 3 generated 360° Kilim sneakers
  const haystack = [
    product.name,
    product.slug,
    ...(product.variants?.map((v) => v.color) || []),
  ]
    .filter(Boolean)
    .join(' ');

  for (const entry of KEYWORD_MAP) {
    if (entry.regex.test(haystack)) {
      return SNEAKER_360_COLLECTION.find((s) => s.key === entry.key);
    }
  }

  // 3. Deterministic fallback across the 3 sneaker models so every product has a 360° spin view
  const seed = (product.slug || product.name || '').split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return SNEAKER_360_COLLECTION[seed % SNEAKER_360_COLLECTION.length];
}
