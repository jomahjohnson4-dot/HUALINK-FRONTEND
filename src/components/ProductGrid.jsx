import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ShoppingCart, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { productsCatalog } from '../data/productsCatalog';
import { useCart } from '../context/CartContext';
import { getLocalizedProductName } from '../utils/productI18n';

function getRows(products) {
  const appliances = products.filter((p) => p.categorySlug === 'home-appliances');
  const electronics = products.filter((p) => p.categorySlug !== 'home-appliances');
  const rows = [];
  if (electronics.length > 0) rows.push({ id: 'electronics', titleKey: 'landing.trendingElectronics', fallback: 'Trending in Electronics', products: electronics });
  if (appliances.length > 0) rows.push({ id: 'home-appliances', titleKey: 'landing.trendingHomeAppliances', fallback: 'Trending in Home Appliances', products: appliances });
  return rows;
}

function ProductTile({ product }) {
  const { t, i18n } = useTranslation();
  const { addToCart, openCart } = useCart();
  const [added, setAdded] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
    openCart();
    setAdded(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1200);
  };

  const name = getLocalizedProductName(product, i18n.language) || t('product.productFallback', { defaultValue: 'Product' });
  const price = product.price || t('product.priceOnRequest', { defaultValue: 'Price on request' });
  const image = product.image || product.thumbnails?.[0] || '';

  return (
    <div className="group bg-white rounded-[4px] flex flex-col h-full min-h-[413px] shadow-[0_1px_3px_rgba(0,0,0,0.1)]">
      <Link to={`/product/${product.id}`} className="block px-[9px] pt-[9px]" aria-label={name}>
        <div className="w-full max-w-[250px] h-[240px] mx-auto bg-white flex items-center justify-center overflow-hidden">
          {image ? (
            <img
              src={image}
              alt={name}
              loading="lazy"
              className="w-full h-full object-contain"
            />
          ) : (
            <div className="w-full h-full bg-[#F5F5F5]" aria-hidden="true" />
          )}
        </div>
      </Link>

      <div className="px-[19px] pb-4 pt-5 flex flex-col flex-1 items-start text-left">
        <Link to={`/product/${product.id}`} className="block w-full">
          <h3 className="text-[16px] font-normal text-[#555] leading-[20px] h-[40px] overflow-hidden [display:-webkit-box] [-webkit-line-clamp:2] [-webkit-box-orient:vertical]">
            {name}
          </h3>
        </Link>

        <p className="mt-3 text-[18px] font-bold text-[#111] leading-none">{price}</p>

        {/* Old price / rating / discount badge intentionally hidden until confirmed. */}

        <div className="mt-auto pt-4">
          <button
            type="button"
            onClick={handleAdd}
            className="inline-flex items-center gap-2 bg-brand-red hover:bg-brand-red-dark text-white text-xs font-bold px-4 py-2.5 rounded-[4px] transition-all cursor-pointer sm:opacity-0 sm:pointer-events-none sm:group-hover:opacity-100 sm:group-hover:pointer-events-auto sm:focus-visible:opacity-100 sm:focus-visible:pointer-events-auto"
            aria-label={t('product.addToCart', { defaultValue: 'Add to cart' })}
          >
            {added ? <Check size={14} /> : <ShoppingCart size={14} />}
            <span>{added ? t('product.added', { defaultValue: 'Added' }) : t('product.addToCart', { defaultValue: 'Add to cart' })}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function ProductRow({ title, products }) {
  const { t } = useTranslation();
  const scrollerRef = useRef(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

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
  }, [products.length]);

  const scrollByCards = (dir) => {
    const el = scrollerRef.current;
    if (!el) return;
    const amount = Math.max(el.clientWidth * 0.85, 280);
    el.scrollBy({ left: dir * amount, behavior: 'smooth' });
  };

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-[22px] font-bold text-[#555] leading-tight">{title}</h2>
      </div>

      <div className="relative">
        {canLeft && (
          <button
            type="button"
            onClick={() => scrollByCards(-1)}
            aria-label={t('common.previous', { defaultValue: 'Previous' })}
            className="hidden sm:flex absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 z-10 w-[37px] h-[37px] rounded-full bg-[#E9E9E9] text-[#666] hover:bg-[#dcdcdc] items-center justify-center cursor-pointer shadow-sm"
          >
            <ChevronLeft size={18} />
          </button>
        )}
        {canRight && (
          <button
            type="button"
            onClick={() => scrollByCards(1)}
            aria-label={t('common.next', { defaultValue: 'Next' })}
            className="hidden sm:flex absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 z-10 w-[37px] h-[37px] rounded-full bg-[#E9E9E9] text-[#666] hover:bg-[#dcdcdc] items-center justify-center cursor-pointer shadow-sm"
          >
            <ChevronRight size={18} />
          </button>
        )}

        <div
          ref={scrollerRef}
          className="flex gap-[16px] sm:gap-[19px] overflow-x-auto no-scrollbar scroll-smooth pb-1"
          style={{ scrollSnapType: 'x proximity' }}
        >
          {products.map((product) => (
            <div
              key={product.id}
              className="shrink-0 snap-start w-[calc((100%-16px)/2)] sm:w-[calc((100%-38px)/3)] lg:w-[calc((100%-95px)/6)]"
            >
              <ProductTile product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function ProductGrid() {
  const { t } = useTranslation();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const categoryParam = searchParams.get('category');

  const products = useMemo(() => {
    const list = Array.isArray(productsCatalog) ? [...productsCatalog] : [];
    if (categoryParam) return list.filter((p) => p.categorySlug === categoryParam);
    return list;
  }, [categoryParam]);

  useEffect(() => {
    if (!location.hash) return;
    const target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [location.hash, categoryParam]);

  const rows = useMemo(() => {
    if (categoryParam) {
      const name = products[0]?.category || 'Products';
      return products.length ? [{ id: categoryParam, title: name, products }] : [];
    }
    return getRows(products).map((r) => ({ ...r, title: t(r.titleKey, { defaultValue: r.fallback }) }));
  }, [products, categoryParam, t]);

  return (
    <section className="bg-[#F4F4F4]" id="featured">
      <div className="max-w-[1700px] mx-auto px-4 sm:px-6 pt-6 space-y-8 sm:space-y-10 scroll-mt-28">
        {rows.map((row) => (
          <ProductRow key={row.id} title={row.title} products={row.products} />
        ))}
        {rows.length === 0 && (
          <div className="bg-white rounded-[4px] p-8 text-center text-sm text-gray-600 shadow-[0_1px_3px_rgba(0,0,0,0.1)]">
            {t('common.noProducts', { defaultValue: 'No products found in this category.' })}
          </div>
        )}
      </div>
    </section>
  );
}
