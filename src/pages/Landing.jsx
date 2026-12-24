import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { ArrowRight, UserCheck, Search, PackageCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import SearchHero from '../components/SearchHero';
import SupplierLeaderboardCard from '../components/SupplierLeaderboardCard';
import FloatingToolbar from '../components/FloatingToolbar';
import ProductGrid from '../components/ProductGrid';
import WelcomeShowcase from '../components/WelcomeShowcase';
import WhyChooseUs from '../components/WhyChooseUs';

const STEP_ICONS = {
  step1: UserCheck,
  step2: Search,
  step3: PackageCheck,
};

const STEPS = ['step1', 'step2', 'step3'];

export default function Landing() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div className="bg-[#F5F5F5] min-h-screen font-sans text-slate-900 py-6 sm:py-8 px-4 sm:px-6 space-y-10 sm:space-y-16">
      {/* ================= 2. CENTERED FLOATING SEARCH HERO ================= */}
      <SearchHero className="mt-4 sm:mt-10 mb-4 sm:mb-8" />

      {/* ================= 4. WELCOME SHOWCASE (Welcome bar, categories, showcase cards) ================= */}
      <WelcomeShowcase />

      {/* ================= 5. BOTTOM PRODUCT GRID (Alibaba 6-Column Grid) ================= */}
      <ProductGrid />

      {/* ================= 6. SUPPLIER LEADERBOARD PROMO ================= */}
      <div className="max-w-4xl mx-auto w-full">
        <SupplierLeaderboardCard />
      </div>

      {/* ================= 7. HOW IT WORKS ================= */}
      <section className="py-10 sm:py-20 bg-white my-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto space-y-3 mb-8 sm:mb-16">
            <span className="text-xs font-black uppercase tracking-widest text-brand-red">
              HOW IT WORKS
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              {t('steps.title')} <span className="text-brand-red">{t('steps.titleHighlight')}</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              {t('steps.subtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8 relative">
            {STEPS.map((key) => {
              const IconComponent = STEP_ICONS[key];
              return (
                <div
                  key={key}
                  className="bg-white rounded-3xl p-5 sm:p-8 border border-gray-200/80 shadow-sm hover:shadow-xl hover:border-brand-red/30 transition-all duration-300 flex flex-col justify-between group"
                >
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded-2xl bg-brand-red text-white font-black text-sm flex items-center justify-center shadow-md shadow-brand-red/20">
                        {key === 'step1' ? '01' : key === 'step2' ? '02' : '03'}
                      </div>
                      <div className="p-3 rounded-2xl bg-slate-50 text-slate-600 group-hover:text-brand-red group-hover:bg-brand-red/50 transition-colors">
                        <IconComponent size={22} />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-xl font-extrabold text-slate-900 group-hover:text-brand-red transition-colors">
                        {t(`steps.${key}.title`)}
                      </h3>
                      <p className="text-xs text-slate-500 leading-relaxed font-medium">
                        {t(`steps.${key}.description`)}
                      </p>
                    </div>
                  </div>

                  <div className="pt-6 mt-6 border-t border-gray-100">
                    <Link
                      to={t(`steps.${key}.linkUrl`)}
                      className="text-xs font-bold text-brand-red hover:text-brand-red-dark inline-flex items-center gap-1.5 transition-all group-hover:gap-2"
                    >
                      <span>{t(`steps.${key}.linkText`)}</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= 8. WHY CHOOSE HUALINK + FAQ ================= */}
      <WhyChooseUs />

      {/* Floating right-side toolbar */}
      <FloatingToolbar onCartClick={() => navigate('/cart')} />
    </div>
  );
}
