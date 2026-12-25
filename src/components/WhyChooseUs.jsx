import { ShoppingBag, ShoppingCart, ClipboardList, Headphones } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function WhyChooseUs() {
  const { t } = useTranslation();

  const points = [
    {
      Icon: ShoppingBag,
      title: t('landing.why.point1.title', { defaultValue: 'Browse in one place' }),
      description: t('landing.why.point1.description', { defaultValue: 'Find electronics and home appliances from the Hualink catalog on one website.' }),
    },
    {
      Icon: ShoppingCart,
      title: t('landing.why.point2.title', { defaultValue: 'Simple cart and checkout' }),
      description: t('landing.why.point2.description', { defaultValue: 'Add products to your cart and place your order when you are ready.' }),
    },
    {
      Icon: ClipboardList,
      title: t('landing.why.point3.title', { defaultValue: 'Order tracking' }),
      description: t('landing.why.point3.description', { defaultValue: 'Sign in to view your orders and check their status from your account.' }),
    },
    {
      Icon: Headphones,
      title: t('landing.why.point4.title', { defaultValue: 'Help when you need it' }),
      description: t('landing.why.point4.description', { defaultValue: 'Use the help pages to reach Hualink for support.' }),
    },
  ];

  return (
    <section className="bg-[#0A0F1F] text-white py-12 sm:py-16">
      <div className="max-w-[1700px] mx-auto px-4 sm:px-6">
        <div className="max-w-2xl">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-red">
            {t('landing.why.eyebrow', { defaultValue: 'Why Hualink' })}
          </span>
          <h2 className="mt-2 text-[28px] sm:text-[34px] font-black tracking-tight text-white">
            {t('landing.why.title', { defaultValue: 'A simpler way to buy electronics' })}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
            {t('landing.why.subtitle', { defaultValue: 'Hualink Distribution brings product browsing, ordering, and account support together in one place.' })}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {points.map(({ Icon, title, description }) => (
            <div key={title} className="border border-white/10 rounded-[4px] p-5 bg-white/[0.02]">
              <div className="w-10 h-10 rounded-[4px] bg-brand-red/15 text-brand-red flex items-center justify-center">
                <Icon size={20} />
              </div>
              <h3 className="mt-4 text-base font-bold text-white">{title}</h3>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
