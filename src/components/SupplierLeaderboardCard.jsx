import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const IMAGES = [
  { src: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=300&q=80', alt: 'Charger adapter' },
  { src: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=300&q=80', alt: 'Wireless earbuds' },
  { src: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=300&q=80', alt: 'Smartphone' },
  { src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/2023_Czajnik_elektryczny_Bosch_%281%29.jpg/960px-2023_Czajnik_elektryczny_Bosch_%281%29.jpg', alt: 'Electric kettle' },
];

export default function SupplierLeaderboardCard() {
  const { t } = useTranslation();
  return (
    <section className="bg-[#0A0F1F] text-white rounded-[4px] overflow-hidden">
      <div className="px-6 py-8 sm:px-8 sm:py-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
        <div className="max-w-xl">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-red">Hualink Distribution</span>
          <h2 className="mt-2 text-[28px] sm:text-[34px] font-black tracking-tight text-white">
            {t('landing.supplierBanner.title', { defaultValue: 'Looking for electronics in bulk?' })}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
            {t('landing.supplierBanner.description', { defaultValue: 'Browse our catalog or contact us for help finding the right products for your order.' })}
          </p>
          <Link to="/shop" className="mt-6 inline-flex items-center gap-2 bg-brand-red hover:bg-brand-red-dark text-white font-bold text-sm px-6 py-3 rounded-[4px] transition-colors">
            <span>{t('landing.supplierBanner.cta', { defaultValue: 'Browse products' })}</span>
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-4 gap-3 sm:gap-4 w-full lg:max-w-md">
          {IMAGES.map((img) => (
            <div key={img.src} className="aspect-square bg-white rounded-[4px] p-2 sm:p-3 flex items-center justify-center">
              <img src={img.src} alt={img.alt} loading="lazy" className="w-full h-full object-contain" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
