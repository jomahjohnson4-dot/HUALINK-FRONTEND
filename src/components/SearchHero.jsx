import { useTranslation } from 'react-i18next';
import { productsCatalog } from '../data/productsCatalog';

const HERO_IMAGES = [
  productsCatalog.find((p) => p.id === 'iphone-pro-used')?.image,
  productsCatalog.find((p) => p.id === 'jbl-flip6-speaker')?.image,
  productsCatalog.find((p) => p.id === 'decakila-electric-kettle')?.image,
].filter(Boolean);

export default function SearchHero() {
  const { t } = useTranslation();

  return (
    <section className="bg-[#F4F4F4]">
      <div className="max-w-[1700px] mx-auto px-4 sm:px-6 pt-4 sm:pt-5">
        <div className="bg-[#0A0F1F] text-white rounded-[4px] min-h-[220px] sm:min-h-[260px] lg:min-h-[300px] overflow-hidden">
          <div className="h-full min-h-[220px] sm:min-h-[260px] lg:min-h-[300px] flex items-center justify-between gap-6 px-6 sm:px-10 lg:px-16 py-8">
            <div className="max-w-3xl">
              <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-brand-red mb-3">
                Hualink Distribution
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-[52px] font-black tracking-tight leading-[1.1] text-white">
                {t('landing.heroHeadline', { defaultValue: 'Wholesale electronics, delivered across Tanzania' })}
              </h1>
              <p className="mt-4 text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
                {t('landing.heroSubheadline', {
                  defaultValue: 'Browse electronics and home appliances from Hualink Distribution.',
                })}
              </p>
            </div>

            <div className="hidden lg:flex items-center gap-4 shrink-0">
              {HERO_IMAGES.map((src, i) => (
                <div key={src} className={`w-[150px] h-[150px] xl:w-[180px] xl:h-[180px] bg-white rounded-[4px] p-3 flex items-center justify-center ${i === 1 ? '-mt-6' : 'mt-6'}`}>
                  <img src={src} alt="" loading="lazy" className="w-full h-full object-contain" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
