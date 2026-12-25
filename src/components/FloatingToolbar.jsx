import { useState, useEffect } from 'react';
import { ChevronUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function FloatingToolbar() {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => setVisible(window.scrollY > 400);
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className="fixed right-4 bottom-4 sm:bottom-6 z-30 w-11 h-11 rounded-full bg-white border border-gray-300 text-[#555] shadow-sm hover:bg-gray-50 hover:text-brand-red transition-colors flex items-center justify-center cursor-pointer"
      aria-label={t('common.backToTop', { defaultValue: 'Back to top' })}
      title={t('common.backToTop', { defaultValue: 'Back to top' })}
    >
      <ChevronUp size={20} />
    </button>
  );
}
