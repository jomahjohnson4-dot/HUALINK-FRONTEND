import { useNavigate } from 'react-router-dom';
import SearchHero from '../components/SearchHero';
import WelcomeShowcase from '../components/WelcomeShowcase';
import ProductGrid from '../components/ProductGrid';
import SupplierLeaderboardCard from '../components/SupplierLeaderboardCard';
import FloatingToolbar from '../components/FloatingToolbar';
import WhyChooseUs from '../components/WhyChooseUs';
import LandingFaq from '../components/LandingFaq';
import { Link } from 'react-router-dom';
import { ArrowRight, UserCheck, Search, PackageCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function Landing() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const steps = [
    {
      num: '01',
      icon: UserCheck,
      title: t('landing.steps.step1.title', { defaultValue: 'Create an account' }),
      description: t('landing.steps.step1.description', { defaultValue: 'Sign in or create an account to place orders and see your order history.' }),
      linkText: t('landing.steps.step1.linkText', { defaultValue: 'Create account' }),
      linkUrl: '/register',
    },
    {
      num: '02',
      icon: Search,
      title: t('landing.steps.step2.title', { defaultValue: 'Find your products' }),
      description: t('landing.steps.step2.description', { defaultValue: 'Browse the catalog, search for what you need, and add items to your cart.' }),
      linkText: t('landing.steps.step2.linkText', { defaultValue: 'Browse products' }),
      linkUrl: '/shop',
    },
    {
      num: '03',
      icon: PackageCheck,
      title: t('landing.steps.step3.title', { defaultValue: 'Place your order' }),
      description: t('landing.steps.step3.description', { defaultValue: 'Complete checkout and follow your order status from your account.' }),
      linkText: t('landing.steps.step3.linkText', { defaultValue: 'View orders' }),
      linkUrl: '/orders',
    },
  ];

  return (
    <div className="bg-[#F4F4F4] min-h-screen font-sans text-slate-900">
      <SearchHero />
      <WelcomeShowcase />
      <ProductGrid />

      {/* How it works */}
      <section className="bg-[#F4F4F4] py-10 sm:py-12">
        <div className="max-w-[1700px] mx-auto px-4 sm:px-6">
          <div className="bg-white rounded-[4px] border border-gray-200 px-5 sm:px-8 py-10 sm:py-12">
            <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-red">
                {t('landing.howItWorksEyebrow', { defaultValue: 'How it works' })}
              </span>
              <h2 className="mt-2 text-[28px] sm:text-[34px] font-black text-[#0A0F1F] tracking-tight">
                {t('landing.howItWorksTitle', { defaultValue: 'Order in three simple steps' })}
              </h2>
              <p className="mt-2 text-sm text-[#666]">
                {t('landing.howItWorksSubtitle', { defaultValue: 'From browsing to checkout, everything happens in one place.' })}
              </p>
            </div>

            <div className="relative">
              <div className="absolute left-5 top-5 bottom-5 w-px bg-brand-red/40 md:hidden" aria-hidden="true" />
              <div className="hidden md:block absolute top-5 left-[16.67%] right-[16.67%] h-px bg-brand-red/40" aria-hidden="true" />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-6">
                {steps.map((step) => {
                  const IconComponent = step.icon;
                  return (
                    <div key={step.num} className="relative flex md:block gap-4 md:gap-0">
                      <div className="shrink-0 md:flex md:justify-center">
                        <div className="relative z-10 w-10 h-10 rounded-full bg-brand-red text-white font-black text-sm flex items-center justify-center ring-4 ring-white">
                          {step.num}
                        </div>
                      </div>
                      <div className="pt-0 md:pt-5 md:text-center">
                        <div className="hidden md:inline-flex p-2.5 rounded-[4px] bg-[#F5F5F5] text-[#0A0F1F] border border-gray-200 mb-4">
                          <IconComponent size={20} />
                        </div>
                        <h3 className="text-lg font-extrabold text-[#0A0F1F]">{step.title}</h3>
                        <p className="mt-2 text-sm text-[#666] leading-relaxed max-w-xs md:mx-auto">{step.description}</p>
                        <Link to={step.linkUrl} className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-brand-red hover:text-brand-red-dark">
                          <span>{step.linkText}</span>
                          <ArrowRight size={14} />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <WhyChooseUs />

      <div className="bg-[#F4F4F4] py-10 sm:py-12">
        <div className="max-w-[1700px] mx-auto px-4 sm:px-6">
          <SupplierLeaderboardCard />
        </div>
      </div>

      <LandingFaq />

      <FloatingToolbar />
    </div>
  );
}
