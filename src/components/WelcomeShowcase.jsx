import { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { productsCatalog } from '../data/productsCatalog';

const CATEGORY_TILES = [
  { slug: 'smartphones', labelKey: 'categories.smartphones' },
  { slug: 'audio', labelKey: 'categories.audioSound' },
  { slug: 'chargers-cables', labelKey: 'categories.chargersCables' },
  { slug: 'accessories', labelKey: 'categories.accessories' },
  { slug: 'home-appliances', labelKey: 'categories.homeAppliances' },
];

function imageForCategory(slug) {
  const match = productsCatalog.find((p) => p.categorySlug === slug && p.image);
  return match?.image || '';
}

export default function WelcomeShowcase() {
  const { t } = useTranslation();
  const scrollerRef = useRef(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const tiles = CATEGORY_TILES.filter((c) => productsCatalog.some((p) => p.categorySlug === c.slug));

  const update = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft < max - 4);
  };

  useEffect(() => {
    update();
    const el = scrollerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      ro.disconnect();
      el.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [tiles.length]);

  const scroll = (dir) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(el.clientWidth * 0.7, 220), behavior: 'smooth' });
  };

  return (
    <section className="bg-[#F4F4F4]" aria-labelledby="category-row-heading">
      <div className="max-w-[1700px] mx-auto px-4 sm:px-6 pt-5">
        <div className="bg-white rounded-[4px] border border-gray-200">
          <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-4 border-b border-gray-100">
            <h2 id="category-row-heading" className="text-[20px] sm:text-[22px] font-bold text-[#555]">
              {t('landing.browseCategories', { defaultValue: 'Browse categories' })}
            </h2>
            <div className="hidden sm:flex items-center gap-2">
              {canLeft && (
                <button type="button" onClick={() => scroll(-1)} aria-label={t('common.previous', { defaultValue: 'Previous' })} className="w-9 h-9 rounded-full bg-[#F0F0F0] text-[#666] hover:bg-[#e6e6e6] flex items-center justify-center cursor-pointer">
                  <ChevronLeft size={18} />
                </button>
              )}
              {canRight && (
                <button type="button" onClick={() => scroll(1)} aria-label={t('common.next', { defaultValue: 'Next' })} className="w-9 h-9 rounded-full bg-[#F0F0F0] text-[#666] hover:bg-[#e6e6e6] flex items-center justify-center cursor-pointer">
                  <ChevronRight size={18} />
                </button>
              )}
            </div>
          </div>

          <div ref={scrollerRef} className="flex overflow-x-auto no-scrollbar">
            {tiles.map((cat) => {
              const image = imageForCategory(cat.slug);
              return (
                <Link
                  key={cat.slug}
                  to={`/?category=${encodeURIComponent(cat.slug)}#featured`}
                  className="group shrink-0 w-[150px] sm:w-[190px] lg:w-0 lg:flex-1 min-w-[150px] px-4 py-6 text-center hover:bg-[#FAFAFA] transition-colors"
                >
                  <div className="w-[140px] h-[140px] sm:w-[170px] sm:h-[170px] lg:w-[180px] lg:h-[180px] mx-auto flex items-center justify-center">
                    {image ? (
                      <img src={image} alt={t(cat.labelKey)} loading="lazy" className="max-w-full max-h-full object-contain" />
                    ) : null}
                  </div>
                  <p className="mt-3 text-sm sm:text-[15px] font-medium text-[#444] leading-snug line-clamp-2">
                    {t(cat.labelKey)}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
