import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Globe,
  User,
  UserPlus,
  ShoppingCart,
  LogOut,
  ChevronDown,
  ChevronRight,
  LayoutDashboard,
  ShieldAlert,
  PackageCheck,
  Menu,
  X,
  Search,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import Logo from './Logo';
import NotificationBell from './NotificationBell';
import { SUPPORTED_LANGUAGES } from '../i18n';
import { productsCatalog } from '../data/productsCatalog';

const LANGUAGES = SUPPORTED_LANGUAGES;

const CATEGORY_TABS = [
  { slug: 'smartphones', labelKey: 'categories.smartphones' },
  { slug: 'audio', labelKey: 'categories.audioSound' },
  { slug: 'chargers-cables', labelKey: 'categories.chargersCables' },
  { slug: 'accessories', labelKey: 'categories.accessories' },
  { slug: 'home-appliances', labelKey: 'categories.homeAppliances' },
].filter((c) => productsCatalog.some((p) => p.categorySlug === c.slug));

const NAV_LINKS = {
  smartphones: {
    'Mobile Phones': ['Samsung', 'iPhone', 'Tecno', 'Infinix', 'Huawei'],
    'Phone Accessories': ['Chargers', 'Cases & Covers', 'Screen Protectors', 'Power Banks'],
    'Smart Devices': ['Smart Watches', 'Tablets', 'Earbuds'],
  },
  audio: {
    'Audio Devices': ['Headphones', 'Earbuds', 'Speakers', 'Soundbars'],
    'Brands': ['JBL', 'Sony', 'Oraimo', 'Anker'],
  },
  'chargers-cables': {
    'Charging': ['Fast Chargers', 'Wireless Chargers', 'Car Chargers'],
    'Cables': ['USB-C Cables', 'Lightning Cables', 'Multi Cables'],
  },
  accessories: {
    'Phone Accessories': ['Phone Holders', 'Selfie Sticks', 'Tripods'],
    'Computer Accessories': ['Mouse', 'Keyboards', 'USB Hubs'],
  },
  'home-appliances': {
    'Kitchen': ['Kettles', 'Blenders', 'Cookers'],
    'Home': ['Fans', 'Irons', 'Extension Cables'],
  },
};

export default function Navbar() {
  const { t, i18n } = useTranslation();
  const { user, isAuthenticated, logout } = useAuth();
  const { totalCount: cartCount, openCart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMegaOpen, setIsMegaOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileSearch, setMobileSearch] = useState('');
  const megaCloseTimer = useRef(null);

  const activeCategory = searchParams.get('category') || '';
  const currentLang = (i18n.resolvedLanguage || i18n.language || 'en').slice(0, 2);
  const activeLang = LANGUAGES.find((l) => l.code === currentLang) || LANGUAGES[0];

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsUserMenuOpen(false);
    setIsLangMenuOpen(false);
    setIsMegaOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => () => clearTimeout(megaCloseTimer.current), []);

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    setIsLangMenuOpen(false);
  };

  const handleSearch = (e) => {
    e?.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
  };

  const handleMobileSearch = (e) => {
    e.preventDefault();
    const q = mobileSearch.trim();
    setIsMobileMenuOpen(false);
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
  };

  const handleLogout = () => {
    logout();
    setIsUserMenuOpen(false);
    navigate('/');
  };

  const getDashboardPath = () => {
    if (user?.role === 'ADMIN') return '/dashboard/admin';
    if (user?.role === 'SELLER') return '/dashboard/seller';
    return '/dashboard/customer';
  };

  const userRole = user?.role;
  const accountLabel = user?.name || user?.fullName || user?.email?.split('@')[0] || t('common.account', { defaultValue: 'Account' });

  return (
    <header className="sticky top-0 z-50 font-sans">
      {/* 1. Top bar */}
      <div className="bg-[#0A0F1F] text-white">
        <div className="max-w-[1700px] mx-auto px-4 sm:px-6 min-h-[45px] flex items-center justify-between gap-4 text-[12px]">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-white/80">{t('common.deliverTo')}</span>
            <span className="font-bold text-white">TZ</span>
          </div>

          <div className="hidden md:flex items-center gap-4 lg:gap-5">
            {!isAuthenticated ? (
              <>
                <Link to="/login" className="hover:text-white/80 transition-colors font-medium">
                  {t('common.signIn')}
                </Link>
                <Link to="/register" className="hover:text-white/80 transition-colors font-medium">
                  {t('common.createAccount')}
                </Link>
              </>
            ) : (
              <Link to={getDashboardPath()} className="hover:text-white/80 transition-colors font-medium truncate max-w-[180px]">
                {accountLabel}
              </Link>
            )}
            <Link to="/services" className="hover:text-white/80 transition-colors font-medium">
              {t('common.hualinkServices', { defaultValue: t('common.services') })}
            </Link>

            <div className="relative">
              <button
                type="button"
                onClick={() => setIsLangMenuOpen((o) => !o)}
                className="inline-flex items-center gap-1.5 hover:text-white/80 transition-colors font-medium cursor-pointer"
                aria-label={t('common.languageSelector')}
                aria-expanded={isLangMenuOpen}
              >
                <Globe size={14} className="text-white/75" />
                <span>{activeLang?.label || 'English'}</span>
                <ChevronDown size={13} className="text-white/70" />
              </button>
              {isLangMenuOpen && (
                <div className="absolute right-0 mt-2 w-44 bg-white border border-gray-200 shadow-lg py-2 z-50 rounded text-gray-800">
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => changeLanguage(lang.code)}
                      className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2 ${
                        lang.code === currentLang ? 'bg-red-50 text-brand-red font-bold' : 'hover:bg-gray-50'
                      }`}
                    >
                      <span>{lang.flag}</span>
                      <span>{lang.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Mobile top bar right */}
          <div className="md:hidden flex items-center gap-3 text-[11px]">
            <Link to="/services" className="text-white/90 font-medium">{t('common.services')}</Link>
          </div>
        </div>
      </div>

      {/* 2. Main row */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-[1700px] mx-auto px-4 sm:px-6 min-h-[72px] md:min-h-[93px] flex items-center gap-3 md:gap-5">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((o) => !o)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded border border-gray-200 bg-white text-gray-800 cursor-pointer shrink-0"
            aria-label={t('common.menu', { defaultValue: 'Menu' })}
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <div className="shrink-0">
            <Logo />
          </div>

          {/* All categories (desktop) */}
          <div
            className="hidden lg:block relative shrink-0"
            onMouseEnter={() => { clearTimeout(megaCloseTimer.current); setIsMegaOpen(true); }}
            onMouseLeave={() => { megaCloseTimer.current = setTimeout(() => setIsMegaOpen(false), 180); }}
          >
            <button
              type="button"
              onClick={() => setIsMegaOpen((o) => !o)}
              className="inline-flex items-center gap-2 h-[44px] px-4 border border-gray-300 bg-white text-sm font-semibold text-[#0A0F1F] hover:border-gray-400 cursor-pointer whitespace-nowrap"
              aria-haspopup="menu"
              aria-expanded={isMegaOpen}
            >
              <Menu size={16} />
              <span>{t('common.allCategories')}</span>
              <ChevronDown size={14} className={`text-gray-500 transition-transform ${isMegaOpen ? 'rotate-180' : ''}`} />
            </button>

            {isMegaOpen && (
              <div className="absolute left-0 top-full pt-2 z-50">
                <div className="w-[560px] max-w-[calc(100vw-2rem)] bg-white border border-gray-200 shadow-xl rounded p-4 grid grid-cols-2 gap-4">
                  {CATEGORY_TABS.map((cat) => (
                    <div key={cat.slug}>
                      <Link
                        to={`/?category=${encodeURIComponent(cat.slug)}#featured`}
                        onClick={() => setIsMegaOpen(false)}
                        className="block text-sm font-bold text-[#0A0F1F] hover:text-brand-red mb-2"
                      >
                        {t(cat.labelKey)}
                      </Link>
                      <div className="space-y-1">
                        {(Object.values(NAV_LINKS[cat.slug] || {}).flat().slice(0, 4)).map((item) => (
                          <Link
                            key={item}
                            to={`/shop?search=${encodeURIComponent(item)}`}
                            onClick={() => setIsMegaOpen(false)}
                            className="block text-xs text-gray-600 hover:text-brand-red"
                          >
                            {item}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Search (desktop/tablet) */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 min-w-0">
            <div className="flex w-full min-w-0 border border-gray-300 rounded overflow-hidden bg-white focus-within:border-brand-red">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('landing.searchPlaceholder', { defaultValue: 'Search for products...' })}
                className="flex-1 min-w-0 h-[46px] px-4 text-sm text-gray-900 placeholder:text-gray-400 outline-none bg-white"
                aria-label={t('common.search', { defaultValue: 'Search' })}
              />
              <button
                type="submit"
                className="h-[46px] px-6 bg-brand-red hover:bg-brand-red-dark text-white font-bold text-sm cursor-pointer shrink-0"
              >
                {t('landing.searchButton', { defaultValue: 'Search' })}
              </button>
            </div>
          </form>

          <div className="ml-auto flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="hidden md:block"><NotificationBell /></div>

            {/* Account */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsUserMenuOpen((o) => !o)}
                  className="flex items-center gap-2 text-[#0A0F1F] hover:text-brand-red cursor-pointer"
                  aria-label={t('common.account', { defaultValue: 'Account' })}
                  aria-expanded={isUserMenuOpen}
                >
                  <div className="w-9 h-9 rounded-full border border-gray-300 bg-gray-50 flex items-center justify-center">
                    <User size={18} />
                  </div>
                  <span className="hidden lg:block text-sm font-semibold max-w-[120px] truncate">{accountLabel}</span>
                  <ChevronDown size={14} className="hidden lg:block text-gray-500" />
                </button>

                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white border border-gray-200 shadow-xl z-50 rounded-lg overflow-hidden">
                    <div className="px-4 py-3 bg-gray-50 border-b border-gray-100">
                      <p className="text-[11px] text-gray-500 font-medium">{t('common.authenticatedAs')}</p>
                      <p className="text-sm font-bold text-gray-900 truncate mt-0.5">{user?.name || user?.fullName || user?.email?.split('@')[0]}</p>
                      <p className="text-[10px] text-gray-500 truncate mt-1">{user?.email}</p>
                    </div>
                    <div className="py-1.5">
                      <Link to={getDashboardPath()} onClick={() => setIsUserMenuOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-xs text-gray-800 hover:bg-gray-50 font-bold">
                        <LayoutDashboard size={15} className="text-brand-red" />
                        <span>{t('common.myDashboard')}</span>
                      </Link>
                      <Link to="/orders" onClick={() => setIsUserMenuOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-xs text-gray-700 hover:bg-gray-50 font-semibold">
                        <PackageCheck size={15} className="text-gray-500" />
                        <span>{t('common.myOrders')}</span>
                      </Link>
                    </div>
                    {(userRole === 'SELLER' || userRole === 'ADMIN') && (
                      <div className="py-1.5 border-t border-gray-100">
                        <Link to="/dashboard/seller" onClick={() => setIsUserMenuOpen(false)} className="block px-4 py-2.5 text-xs text-gray-800 hover:bg-gray-50 font-bold">{t('common.supplierPortal')}</Link>
                        {userRole === 'ADMIN' && (
                          <Link to="/dashboard/admin" onClick={() => setIsUserMenuOpen(false)} className="block px-4 py-2.5 text-xs text-brand-red hover:bg-red-50 font-bold">{t('common.adminConsole')}</Link>
                        )}
                      </div>
                    )}
                    {userRole === 'ADMIN' && (
                      <div className="py-1.5 border-t border-gray-100">
                        <Link to="/users" onClick={() => setIsUserMenuOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-xs text-gray-800 hover:bg-gray-50 font-bold">
                          <ShieldAlert size={15} className="text-brand-red" />
                          <span>{t('common.manageUsers')}</span>
                        </Link>
                      </div>
                    )}
                    <div className="p-2 bg-gray-50 border-t border-gray-100">
                      <button type="button" onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-2.5 text-xs text-brand-red hover:bg-red-50 font-bold text-left cursor-pointer">
                        <LogOut size={15} />
                        <span>{t('common.signOut')}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="flex items-center gap-2 text-[#0A0F1F] hover:text-brand-red" aria-label={t('common.signIn')}>
                <div className="w-9 h-9 rounded-full border border-gray-300 bg-gray-50 flex items-center justify-center">
                  <User size={18} />
                </div>
                <span className="hidden lg:block text-sm font-semibold">{t('common.signIn')}</span>
              </Link>
            )}

            {/* Cart */}
            <button
              type="button"
              onClick={openCart}
              className="relative flex items-center gap-2 text-[#0A0F1F] hover:text-brand-red cursor-pointer"
              aria-label={t('common.openCart')}
            >
              <div className="relative w-9 h-9 rounded-full border border-gray-300 bg-gray-50 flex items-center justify-center">
                <ShoppingCart size={18} />
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 bg-brand-red text-white text-[10px] font-black rounded-full flex items-center justify-center tabular-nums">
                    {cartCount > 99 ? '99+' : cartCount}
                  </span>
                )}
              </div>
              <span className="hidden lg:block text-sm font-semibold">{t('common.cart', { defaultValue: 'Cart' })}</span>
            </button>
          </div>
        </div>

        {/* Mobile search below */}
        <div className="md:hidden px-4 sm:px-6 pb-3">
          <form onSubmit={handleMobileSearch} className="flex w-full border border-gray-300 rounded overflow-hidden bg-white focus-within:border-brand-red">
            <input
              type="search"
              value={mobileSearch}
              onChange={(e) => setMobileSearch(e.target.value)}
              placeholder={t('landing.searchPlaceholder', { defaultValue: 'Search for products...' })}
              className="flex-1 min-w-0 h-[42px] px-3 text-sm text-gray-900 placeholder:text-gray-400 outline-none bg-white"
              aria-label={t('common.search', { defaultValue: 'Search' })}
            />
            <button type="submit" className="h-[42px] px-4 bg-brand-red text-white font-bold text-sm cursor-pointer shrink-0">
              <Search size={18} />
            </button>
          </form>
        </div>

        {/* Mobile menu panel */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 bg-white px-4 sm:px-6 py-4 space-y-4">
            <div className="flex flex-wrap gap-2">
              {!isAuthenticated ? (
                <>
                  <Link to="/login" onClick={() => setIsMobileMenuOpen(false)} className="px-4 py-2 rounded border border-gray-300 text-sm font-semibold text-[#0A0F1F]">{t('common.signIn')}</Link>
                  <Link to="/register" onClick={() => setIsMobileMenuOpen(false)} className="px-4 py-2 rounded bg-brand-red text-white text-sm font-semibold">{t('common.createAccount')}</Link>
                </>
              ) : (
                <Link to={getDashboardPath()} onClick={() => setIsMobileMenuOpen(false)} className="px-4 py-2 rounded border border-gray-300 text-sm font-semibold text-[#0A0F1F]">{t('common.myDashboard')}</Link>
              )}
              <Link to="/services" onClick={() => setIsMobileMenuOpen(false)} className="px-4 py-2 rounded border border-gray-300 text-sm font-semibold text-[#0A0F1F]">{t('common.services')}</Link>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-2">{t('common.languageSelector')}</p>
              <div className="flex flex-wrap gap-2">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => { changeLanguage(lang.code); setIsMobileMenuOpen(false); }}
                    className={`px-3 py-2 rounded border text-xs font-semibold cursor-pointer ${lang.code === currentLang ? 'border-brand-red text-brand-red bg-red-50' : 'border-gray-200 text-gray-700 bg-white'}`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-2">{t('common.allCategories')}</p>
              <div className="grid grid-cols-1 gap-1">
                {CATEGORY_TABS.map((cat) => (
                  <Link key={cat.slug} to={`/?category=${encodeURIComponent(cat.slug)}#featured`} onClick={() => setIsMobileMenuOpen(false)} className="flex items-center justify-between py-2 text-sm text-gray-800">
                    <span>{t(cat.labelKey)}</span>
                    <ChevronRight size={14} className="text-gray-400" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3. Menu strip */}
      <div className="bg-[#F4F4F4] border-b border-gray-200">
        <div className="max-w-[1700px] mx-auto px-4 sm:px-6">
          <nav className="hidden md:grid" style={{ gridTemplateColumns: `repeat(${CATEGORY_TABS.length}, minmax(0, 1fr))` }} aria-label={t('common.allCategories')}>
            {CATEGORY_TABS.map((cat) => {
              const active = activeCategory === cat.slug;
              return (
                <Link
                  key={cat.slug}
                  to={`/?category=${encodeURIComponent(cat.slug)}#featured`}
                  className={`h-[48px] flex items-center justify-center text-sm font-semibold border-b-2 transition-colors px-2 text-center ${
                    active ? 'text-brand-red border-brand-red bg-white' : 'text-[#444] border-transparent hover:text-brand-red hover:bg-white'
                  }`}
                >
                  <span className="truncate">{t(cat.labelKey)}</span>
                </Link>
              );
            })}
          </nav>

          {/* Mobile: scrollable category tabs */}
          <nav className="md:hidden flex overflow-x-auto no-scrollbar -mx-4 px-4" aria-label={t('common.allCategories')}>
            {CATEGORY_TABS.map((cat) => {
              const active = activeCategory === cat.slug;
              return (
                <Link
                  key={cat.slug}
                  to={`/?category=${encodeURIComponent(cat.slug)}#featured`}
                  className={`h-[44px] shrink-0 inline-flex items-center px-4 text-sm font-semibold border-b-2 whitespace-nowrap ${
                    active ? 'text-brand-red border-brand-red bg-white' : 'text-[#444] border-transparent'
                  }`}
                >
                  {t(cat.labelKey)}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
