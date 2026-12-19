export const HERO_FONTS = [
  { id: 'Montserrat', label: 'Montserrat', style: 'Moderna', weight: 800, tracking: '0.12em', sample: 'QUALIDADE' },
  { id: 'Outfit', label: 'Outfit', style: 'Clean', weight: 800, tracking: '0.08em', sample: 'PROCEDÊNCIA' },
  { id: 'Cinzel', label: 'Cinzel', style: 'Luxo Clássico', weight: 700, tracking: '0.14em', sample: 'EXCLUSIVIDADE' },
  { id: 'Playfair Display', label: 'Playfair Display', style: 'Editorial', weight: 700, tracking: '0.04em', sample: 'Sofisticação' },
  { id: 'Bebas Neue', label: 'Bebas Neue', style: 'Impacto', weight: 400, tracking: '0.1em', sample: 'PREÇO JUSTO' },
  { id: 'Oswald', label: 'Oswald', style: 'Esportiva', weight: 700, tracking: '0.08em', sample: 'PERFORMANCE' },
  { id: 'Barlow Condensed', label: 'Barlow Condensed', style: 'Automotiva', weight: 800, tracking: '0.08em', sample: 'SHOWROOM' },
  { id: 'Russo One', label: 'Russo One', style: 'Bold / Forte', weight: 400, tracking: '0.06em', sample: 'BRITO MOTORS' },
  { id: 'Space Grotesk', label: 'Space Grotesk', style: 'Contemporânea', weight: 700, tracking: '0.06em', sample: 'QUALIDADE' },
  { id: 'Syne', label: 'Syne', style: 'Exclusiva', weight: 800, tracking: '0.04em', sample: 'PREMIUM' },
  { id: 'Cormorant Garamond', label: 'Cormorant Garamond', style: 'Serif Elegante', weight: 700, tracking: '0.08em', sample: 'Tradição' },
  { id: 'Anton', label: 'Anton', style: 'Extra Pesada', weight: 400, tracking: '0.05em', sample: 'DESTAQUE' },
];

export const GOOGLE_FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Anton&family=Barlow+Condensed:wght@700;800&family=Bebas+Neue&family=Cinzel:wght@600;700;800&family=Cormorant+Garamond:wght@600;700&family=Montserrat:wght@400;600;700;800;900&family=Oswald:wght@600;700&family=Outfit:wght@600;700;800;900&family=Playfair+Display:wght@600;700;800&family=Russo+One&family=Space+Grotesk:wght@600;700&family=Syne:wght@700;800&display=swap';

export function getHeroFontMeta(fontId) {
  return HERO_FONTS.find(f => f.id === fontId) || HERO_FONTS[0];
}

export function getHeroFontFamily(fontId) {
  const meta = getHeroFontMeta(fontId);
  const fallback = ['Cinzel', 'Playfair Display', 'Cormorant Garamond'].includes(meta.id)
    ? 'serif'
    : 'sans-serif';
  return `'${meta.id}', ${fallback}`;
}

export function ensureGoogleFontsLoaded() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('bm-hero-google-fonts')) return;
  const link = document.createElement('link');
  link.id = 'bm-hero-google-fonts';
  link.rel = 'stylesheet';
  link.href = GOOGLE_FONTS_HREF;
  document.head.appendChild(link);
}
