import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Search,
  SlidersHorizontal,
  ShieldCheck,
  ChevronRight,
  Zap,
  Filter,
  RefreshCw,
  WifiOff,
} from 'lucide-react';
import API from '../api/axios';
import { productsCatalog } from '../data/productsCatalog';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';
import { ProductQuickView } from '../components/ProductModal';
import {
  SHOP_CATEGORIES as CATEGORIES,
  matchesShopCategory as matchesCategory,
} from '../data/shopCategories';
import { getMegaMenuFilter } from '../data/megaMenuFilters';

export default function Products() {
  // The signed-in shopper is passed to the chat widget so inquiries carry a
  // real name instead of a generic guest label.
  const { user } = useAuth();

  // Every label on this page is resolved through i18next, so switching the
  // header language instantly re-renders the categories, filters and buttons
  // in the selected language.
  const { t } = useTranslation();

  // The verified local catalogue is the guaranteed default state, so /shop
  // shows every inventory item immediately — never "No Inventory Items found".
  const [products, setProducts] = useState(() => productsCatalog);
  const [feedOffline, setFeedOffline] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [wishlist, setWishlist] = useState(() => new Set());
  const [quickView, setQuickView] = useState(null);

  // Deep-link from "All Categories" mega-menu: /shop?category=<slug>
  const [searchParams, setSearchParams] = useSearchParams();
  const megaFilter = getMegaMenuFilter(searchParams.get('category'));
  const activeSidebar = megaFilter ? megaFilter.shelfId : selectedCategory;

  const handleSidebarSelect = (categoryId) => {
    setSelectedCategory(categoryId);
    // Clicking a sidebar category clears any mega-menu deep link
    if (searchParams.get('category')) {
      setSearchParams({}, { replace: true });
    }
  };

  // Enhance the local catalogue with the live feed when the Express server is
  // reachable. Any failure only flags the feed as offline — the full local
  // catalogue stays on screen, so the grid can never end up empty.
  const loadProducts = () =>
    API.get('/products', { timeout: 5000 })
      .then((response) => {
        const data = response.data?.products || response.data?.data || response.data;
        if (Array.isArray(data) && data.length > 0) {
          setProducts((previous) => {
            const known = new Set(previous.map((item) => String(item.id)));
            const extras = data.filter(
              (item) => !known.has(String(item.id ?? item.productId ?? item._id))
            );
            return extras.length ? [...previous, ...extras] : previous;
          });
        }
        setFeedOffline(false);
      })
      .catch((err) => {
        console.warn('[Shop] Live inventory feed unreachable — using local catalogue:', err.message);
        setFeedOffline(true);
      });

  useEffect(() => {
    loadProducts();
  }, []);

  const toggleWishlist = (product) => {
    setWishlist((current) => {
      const next = new Set(current);
      if (next.has(product.id)) next.delete(product.id);
      else next.add(product.id);
      return next;
    });
  };

  // Inquiry items are the only ones that need a page-level handler — cart
  // actions go through the shared cart context.
  const handleQuickAction = (product) => {
    if (product.action === 'inquiry') {
      setQuickView(null);
    }
  };

  // Robust category & search filtering (case/space tolerant, "All" is total).
  // A mega-menu sub-category deep link wins and shows ONLY that sub-category.
  const filteredProducts = products.filter((product) => {
    if (megaFilter) {
      if (!megaFilter.match(product)) return false;
    } else {
      if (!matchesCategory(product, activeSidebar)) return false;
    }

    const query = searchQuery.trim().toLowerCase();
    if (!query) return true;

    return [product.name, product.title, product.description, product.category].some((field) =>
      String(field || '').toLowerCase().includes(query)
    );
  });

  return (
    <div className="bg-gray-50 min-h-screen text-gray-900 pt-6 pb-20 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Top Distribution Banner */}
        <div className="bg-gradient-to-r from-red-600 to-black rounded-3xl p-5 sm:p-8 lg:p-10 mb-6 sm:mb-8 border border-red-900/40 shadow-2xl relative overflow-hidden">
          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-black/50 border border-red-500/30 rounded-full px-3 py-1 text-[10px] sm:text-xs font-bold text-red-400 mb-3 sm:mb-4 uppercase tracking-wider">
              <Zap size={14} className="shrink-0" />
              <span>{t('shop.eyebrow')}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black italic tracking-tight text-white uppercase">
              {t('shop.title')}
            </h1>
            <p className="text-xs sm:text-sm text-gray-300 mt-2 font-medium">
              {t('shop.subtitle')}
            </p>
          </div>
        </div>

        {/* Main Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 sm:gap-6 lg:gap-8">
          {/* Left Sidebar Filters */}
          <div className="lg:col-span-1 space-y-6">
            {/* Search Input */}
            <div className="relative">
              <Search size={18} className="absolute left-3.5 top-3.5 text-gray-400" />
              <input
                type="text"
                placeholder={t('shop.searchPlaceholder')}
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                className="w-full bg-white border border-gray-200 rounded-2xl pl-10 pr-4 py-3 text-xs text-gray-900 placeholder-gray-400 shadow-sm focus:outline-none focus:border-[#E50914] focus:ring-2 focus:ring-[#E50914]/10 transition-colors"
              />
            </div>

            {/* Category Navigation Panel — horizontal chips on small screens */}
            <div className="bg-white border border-gray-200 rounded-2xl p-3 sm:p-4 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-gray-500 mb-3 px-2">
                <Filter size={14} className="text-[#E50914]" />
                <span>{t('shop.categories')}</span>
              </div>
              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 lg:flex-col lg:space-y-1 lg:overflow-visible lg:pb-0">
                {CATEGORIES.map((category) => {
                  const Icon = category.icon;
                  const isActive = activeSidebar === category.id;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => handleSidebarSelect(category.id)}
                      className={`shrink-0 flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer lg:w-full lg:justify-between lg:whitespace-normal ${
                        isActive
                          ? 'bg-[#E50914] text-white shadow-md shadow-[#E50914]/25'
                          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon size={16} className="shrink-0" />
                        <span className="truncate">{t(category.nameKey)}</span>
                      </div>
                      <ChevronRight
                        size={14}
                        className={`hidden lg:block ${isActive ? 'text-white' : 'text-gray-400'}`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Distribution Verification Badge Box */}
            <div className="hidden lg:block bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <ShieldCheck className="text-[#E50914] shrink-0 mt-0.5" size={20} />
                <div>
                  <h4 className="text-xs font-extrabold text-gray-900 uppercase">
                    {t('shop.guaranteedQuality')}
                  </h4>
                  <p className="text-[11px] text-gray-500 mt-1">
                    {t('shop.guaranteedQualityDesc')}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Product Grid */}
          <div className="lg:col-span-3">
            {/* Header bar for product list */}
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4 sm:mb-6 pb-3 border-b border-gray-200">
              <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                {t('shop.showing')}{' '}
                <span className="text-gray-900 font-extrabold">{filteredProducts.length}</span>{' '}
                {t('shop.products')}
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <SlidersHorizontal size={14} />
                <span>{t('shop.sortLabel')}</span>
              </div>
            </div>

            {/* Offline live-feed notice (the local catalogue keeps rendering) */}
            {feedOffline && (
              <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-gray-200 rounded-xl px-4 py-3 mb-5 shadow-sm">
                <div className="flex items-center gap-2 text-xs font-semibold text-gray-600">
                  <WifiOff size={15} className="text-amber-500 shrink-0" />
                  <span>{t('shop.offlineNotice')}</span>
                </div>
                <button
                  type="button"
                  onClick={loadProducts}
                  className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#E50914] hover:underline cursor-pointer"
                >
                  <RefreshCw size={12} />
                  <span>{t('shop.retry')}</span>
                </button>
              </div>
            )}

            {/* Empty State */}
            {filteredProducts.length === 0 && (
              <div className="text-center py-20 bg-white rounded-2xl border border-gray-200">
                <p className="text-gray-700 font-bold text-sm">{t('shop.emptyTitle')}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {t('shop.emptyHint')}
                </p>
              </div>
            )}

            {/* Product Grid */}
            {filteredProducts.length > 0 && (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
                {filteredProducts.map((product, index) => (
                  <ProductCard
                    key={product.id || product._id || `item-${index}`}
                    index={index}
                    product={product}
                    isWishlisted={wishlist.has(product.id)}
                    onToggleWishlist={toggleWishlist}
                    onQuickView={setQuickView}
                    onAction={handleQuickAction}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick view keeps cart actions off the resting card */}
      <ProductQuickView
        product={quickView}
        onClose={() => setQuickView(null)}
        onAction={handleQuickAction}
        currentUser={user}
      />
    </div>
  );
}
