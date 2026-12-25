import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  MapPin, 
  Phone, 
  Mail, 
  Globe, 
  Share2, 
  MessageSquare, 
  ArrowRight
} from 'lucide-react';

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="bg-[#0A0F1F] text-white pt-12 pb-8 border-t border-white/10">
      <div className="max-w-[1700px] mx-auto px-4 sm:px-6">
        
        {/* Main Grid Section */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-white/10">
          
          {/* Column 1: Brand Info */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-3">
              <div className="w-10 h-10 rounded-full border-2 border-brand-red flex items-center justify-center font-black tracking-tighter text-base bg-white">
                <span className="text-brand-red italic">H</span>
                <span className="text-black italic -ml-0.5">L</span>
              </div>
              <div className="flex flex-col">
                <div className="text-xl font-black italic tracking-wide">
                  <span className="text-brand-red">HUA</span>
                  <span className="text-white">LINK</span>
                </div>
                <span className="text-[9px] text-gray-400 font-extrabold tracking-[0.25em] uppercase">
                  {t('footer.brandTag')}
                </span>
              </div>
            </Link>

            <p className="text-sm text-gray-300 leading-relaxed max-w-sm">
              {t('footer.aboutDesc')}
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div className="space-y-4">
            <h4 className="text-xs font-black uppercase tracking-widest text-brand-red">
              {t('footer.quickLinks')}
            </h4>
            <ul className="space-y-2.5 text-sm text-gray-300">
              <li>
                <Link to="/shop" className="hover:text-white transition-colors flex items-center gap-1.5">
                  <ArrowRight size={12} className="text-brand-red" />
                  <span>{t('footer.marketplaceCatalog')}</span>
                </Link>
              </li>
              <li>
                <Link to="/outlets" className="hover:text-white transition-colors flex items-center gap-1.5">
                  <ArrowRight size={12} className="text-brand-red" />
                  <span>{t('footer.regionalDepots')}</span>
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-white transition-colors flex items-center gap-1.5">
                  <ArrowRight size={12} className="text-brand-red" />
                  <span>{t('footer.servicesTeKel')}</span>
                </Link>
              </li>
              <li>
                <Link to="/explore" className="hover:text-white transition-colors flex items-center gap-1.5">
                  <ArrowRight size={12} className="text-brand-red" />
                  <span>{t('footer.exploreNetwork')}</span>
                </Link>
              </li>
              <li>
                <Link to="/help" className="hover:text-white transition-colors flex items-center gap-1.5">
                  <ArrowRight size={12} className="text-brand-red" />
                  <span>{t('footer.helpCenter', { defaultValue: 'Help Center' })}</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Categories */}
          <div className="space-y-4">
            <h4 className="text-xs font-black uppercase tracking-widest text-brand-red">
              {t('common.categories', { defaultValue: 'Categories' })}
            </h4>
            <ul className="space-y-2.5 text-sm text-gray-300">
              <li><Link to="/?category=smartphones#featured" className="hover:text-white transition-colors">{t('categories.smartphones')}</Link></li>
              <li><Link to="/?category=audio#featured" className="hover:text-white transition-colors">{t('categories.audioSound')}</Link></li>
              <li><Link to="/?category=chargers-cables#featured" className="hover:text-white transition-colors">{t('categories.chargersCables')}</Link></li>
              <li><Link to="/?category=accessories#featured" className="hover:text-white transition-colors">{t('categories.accessories')}</Link></li>
              <li><Link to="/?category=home-appliances#featured" className="hover:text-white transition-colors">{t('categories.homeAppliances')}</Link></li>
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div className="space-y-4">
            <h4 className="text-xs font-black uppercase tracking-widest text-brand-red">
              {t('footer.contactInfo')}
            </h4>
            <div className="space-y-4 pt-1 text-sm text-gray-300">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-[4px] bg-white/5 border border-white/10 text-brand-red mt-0.5">
                  <MapPin size={16} />
                </div>
                <div>
                  <span className="block text-[10px] text-gray-500 font-bold uppercase tracking-wider">{t('footer.mainAddress')}</span>
                  <span className="font-medium text-white">{t('footer.darEsSalaam')}</span>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-[4px] bg-white/5 border border-white/10 text-brand-red mt-0.5">
                  <Phone size={16} />
                </div>
                <div>
                  <span className="block text-[10px] text-gray-500 font-bold uppercase tracking-wider">{t('footer.directHotline')}</span>
                  <span className="font-medium text-white">{t('footer.hotlineNumber')}</span>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-[4px] bg-white/5 border border-white/10 text-brand-red mt-0.5">
                  <Mail size={16} />
                </div>
                <div>
                  <span className="block text-[10px] text-gray-500 font-bold uppercase tracking-wider">{t('footer.officialEmail')}</span>
                  <span className="font-medium text-white">{t('footer.emailAddress')}</span>
                </div>
              </div>
            </div>
          </div>

        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-400">
          <p>{t('footer.copyright')}</p>
          <div className="flex items-center gap-4">
            <Link to="/help" className="hover:text-white transition-colors">{t('footer.helpCenter', { defaultValue: 'Help Center' })}</Link>
            <Link to="/orders" className="hover:text-white transition-colors">{t('common.myOrders', { defaultValue: 'My Orders' })}</Link>
          </div>
        </div>

      </div>
    </footer>
  );
}