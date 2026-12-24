import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../api/axios';
import { requestSignupOtp, verifyOtp } from '../api/verificationService';
import OtpVerificationModal from '../components/modals/OtpVerificationModal';
import Logo from '../components/Logo';
import { LANGUAGES } from '../hooks/useLanguage';
import {
  User,
  Mail,
  Lock,
  Phone,
  MapPin,
  Eye,
  EyeOff,
  ArrowRight,
  Building2,
  ShoppingBag,
  ShieldCheck,
  AlertCircle,
  AlertTriangle,
  Globe,
} from 'lucide-react';

export default function Register({ onRegisterSuccess }) {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [accountType, setAccountType] = useState('buyer');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Verification code session — opened once the code has been requested.
  const [otpOpen, setOtpOpen] = useState(false);
  const [otpSession, setOtpSession] = useState(null);
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpResendLoading, setOtpResendLoading] = useState(false);
  // The payload captured when the code was requested, replayed on verify.
  const [pendingPayload, setPendingPayload] = useState(null);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    region: 'Dar es Salaam',
    password: '',
    companyName: '',
  });
  const [fallbackBanner, setFallbackBanner] = useState(false);

  const regions = [
    'Dar es Salaam',
    'Mbeya',
    'Arusha',
    'Mwanza',
    'Dodoma',
    'Tanga',
    'Morogoro',
    'Zanzibar',
    'Other Region',
  ];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password.length < 6) {
      setError(t('register.errorPasswordShort'));
      return;
    }

    if (accountType === 'wholesale' && !formData.companyName.trim()) {
      setError(t('register.errorCompanyRequired'));
      return;
    }

    // Map frontend accountType to backend Role enum values
    const roleMap = {
      buyer: 'CUSTOMER',
      wholesale: 'BUSINESS',
    };

    const payload = {
      fullName: formData.fullName,
      email: formData.email,
      phone: formData.phone,
      region: formData.region,
      accountType: roleMap[accountType] || 'CUSTOMER',
      password: formData.password,
      companyName: accountType === 'wholesale' ? formData.companyName : '',
    };

    // Step 1 — request the 6-digit verification code.
    setLoading(true);
    try {
      const session = await requestSignupOtp({
        email: formData.email,
        phone: formData.phone,
      });

      setPendingPayload(payload);
      setOtpSession(session);
      setOtpOpen(true);
    } catch (err) {
      const isNetworkError = !err.response;
      const isNotFound = err.response?.status === 404;

      if (isNetworkError || isNotFound) {
        // The verification service is unreachable — fall back to the direct
        // registration path so the customer is never hard-blocked.
        await completeRegistration(payload);
        return;
      }

      setError(
        err.response?.data?.message || err.message || t('register.errorSendCode')
      );
    } finally {
      setLoading(false);
    }
  };

  /**
   * Step 2 — the code was confirmed, so the account can be created.
   *
   * @param {object} payload  the captured sign-up payload
   * @param {string} [verificationId] the verified code record
   */
  const completeRegistration = async (payload, verificationId) => {
    try {
      setLoading(true);
      const response = await api.post('/auth/register', {
        ...payload,
        ...(verificationId ? { verificationId } : {}),
      });

      const { token, user } = response.data;

      // Persist real JWT session (replaces previous mock localStorage-only flow)
      localStorage.setItem('hualink_token', token);
      localStorage.setItem('hualink_user', JSON.stringify(user));

      // Notify auth listeners of the new session
      window.dispatchEvent(
        new CustomEvent('hualink:session-change', { detail: { user, token } })
      );

      if (onRegisterSuccess) {
        onRegisterSuccess(user);
      }

      // Auto login & redirect to landing marketplace
      setOtpOpen(false);
      navigate('/');
    } catch (err) {
      const isNetworkError = !err.response;
      const isNotFound = err.response?.status === 404;

      if (isNetworkError || isNotFound) {
        setError(t('register.errorFallback'));
        setFallbackBanner(true);
        setTimeout(() => setFallbackBanner(false), 6000);

        // Persist local demo session so flow is never blocked during backend restarts
        const fallbackUser = {
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          region: formData.region,
          accountType,
          companyName: accountType === 'wholesale' ? formData.companyName : '',
          isLoggedIn: true,
          fallback: true,
          registeredAt: new Date().toISOString(),
        };
        localStorage.setItem('hualink_user', JSON.stringify(fallbackUser));
        localStorage.setItem('hualink_token', 'demo_token_123');
        localStorage.setItem('hualink_auth', 'active');
        localStorage.setItem('hualink_registered_email', formData.email);

        // Pre-fill checkout delivery cache with registered details
        const existingCheckoutInfo = JSON.parse(
          localStorage.getItem('checkout_delivery_info') || '{}'
        );
        localStorage.setItem(
          'checkout_delivery_info',
          JSON.stringify({
            ...existingCheckoutInfo,
            fullName: formData.fullName,
            customerPhone: formData.phone,
            region: formData.region,
            address: existingCheckoutInfo.address || ''
          })
        );

        window.dispatchEvent(new Event('storage'));
        window.dispatchEvent(new Event('authChange'));

        if (onRegisterSuccess) {
          onRegisterSuccess(fallbackUser);
        }

        // Auto login & redirect to landing marketplace
        setOtpOpen(false);
        navigate('/');
      } else {
        setError(
          err.response?.data?.message || err.message || t('register.errorRegisterFailed')
        );
        // Re-thrown so the verification modal can surface the failure.
        throw err;
      }
    } finally {
      setLoading(false);
    }
  };

  /**
   * Confirms the code the customer typed. The backend stores the verified
   * status in PostgreSQL and hands back the id of the verification record,
   * which is then attached to the sign-up request.
   */
  const handleVerifyOtp = async (code) => {
    setOtpLoading(true);
    setError('');

    try {
      const result = await verifyOtp({
        code,
        purpose: 'SIGNUP',
        email: formData.email,
        phone: formData.phone,
      });

      if (!result.success) {
        throw new Error(result.message || t('register.errorCodeIncorrect'));
      }

      await completeRegistration(pendingPayload, result.verificationId);
    } catch (err) {
      // The modal renders the failure, but the banner keeps the form context.
      if (err?.response) {
        setError(err.response?.data?.message || t('register.errorCodeIncorrect'));
      }
      throw err;
    } finally {
      setOtpLoading(false);
    }
  };

  /** Requests a fresh code for the same account details. */
  const handleResendOtp = async () => {
    setOtpResendLoading(true);
    setError('');

    try {
      const session = await requestSignupOtp({
        email: formData.email,
        phone: formData.phone,
      });
      setOtpSession(session);
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || t('register.errorResendCode')
      );
    } finally {
      setOtpResendLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] font-sans text-slate-900 flex flex-col">
      {/* Minimal Auth Header — mirrors the Login surface on every screen */}
      <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4 w-full flex items-center justify-between gap-3">
          <div className="min-w-0 shrink-0">
            <Logo className="cursor-pointer" />
          </div>
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsLangOpen((o) => !o)}
                aria-label={t('common.language')}
                aria-expanded={isLangOpen}
                className="flex items-center gap-1.5 px-2.5 sm:px-4 py-1.5 border border-gray-200 bg-gray-50 rounded-full text-xs font-semibold text-gray-900 hover:bg-gray-100 transition-all cursor-pointer"
              >
                <Globe size={14} className="text-gray-500 shrink-0" />
                <span className="hidden sm:inline font-bold">
                  {LANGUAGES.find((lang) => lang.code === i18n.language)?.label || 'English'}
                </span>
                <span className="sm:hidden font-bold uppercase">
                  {i18n.language?.slice(0, 2) || 'EN'}
                </span>
              </button>

              {isLangOpen && (
                <div className="absolute right-0 mt-2 w-44 bg-white border border-gray-200 shadow-lg py-2 z-50 rounded-lg">
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => {
                        i18n.changeLanguage(lang.code);
                        setIsLangOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 text-xs font-semibold flex items-center gap-2 hover:bg-gray-50 transition-colors cursor-pointer"
                    >
                      <span>{lang.flag}</span>
                      <span
                        className={
                          i18n.language === lang.code
                            ? 'text-[#E50914] font-bold'
                            : 'text-gray-600'
                        }
                      >
                        {lang.label}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <Link
              to="/login"
              className="flex items-center gap-1.5 px-3 sm:px-4 py-1.5 border border-gray-200 rounded-full bg-gray-50 text-gray-800 hover:bg-gray-100 hover:text-[#E50914] font-bold text-xs cursor-pointer transition-all"
            >
              <span>{t('register.signIn')}</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Ken Burns zoom + fade-in animations for the hero image & badges */}
      <style>{`
        @keyframes kenBurns { from { transform: scale(1); } to { transform: scale(1.05); } }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes floatBadge {
          0% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
          100% { transform: translateY(0); }
        }
        .fade-in { animation: fadeInUp 0.6s ease-out forwards; }
      `}</style>

      {/* Split 2-Column Layout: form first on phones, hero + form on md+ */}
      <div className="w-full grid grid-cols-1 md:grid-cols-2 items-stretch">
        {/* Hero Column - hidden on mobile so the form is immediately usable */}
        <div className="hidden md:flex md:order-1 relative w-full min-h-[calc(100vh-76px)] overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1505075489807-bfee9915866e?auto=format&fit=crop&q=80&w=1200"
            alt={t('register.altWarehouse')}
            className="w-full h-full object-cover md:rounded-r-3xl"
            style={{ animation: 'kenBurns 20s ease-in-out infinite alternate' }}
          />

          {/* Floating Feature Badges */}
          <div className="absolute top-10 right-3 lg:right-8 bg-white/95 backdrop-blur-md px-3 lg:px-5 py-2 lg:py-2.5 rounded-full text-[10px] lg:text-xs font-bold text-slate-900 shadow-xl border-l-4 border-[#E50914] animate-bounce max-w-[calc(100%-1.5rem)] truncate">
            {t('register.badgeVerified')}
          </div>
          <div className="absolute top-1/3 left-3 lg:left-8 bg-white/95 backdrop-blur-md px-3 lg:px-5 py-2 lg:py-2.5 rounded-full text-[10px] lg:text-xs font-bold text-slate-900 shadow-xl border-l-4 border-[#E50914] animate-pulse max-w-[calc(100%-1.5rem)] truncate">
            {t('register.badgeFactory')}
          </div>
          <div className="absolute bottom-1/3 right-4 lg:right-12 bg-white/95 backdrop-blur-md px-3 lg:px-5 py-2 lg:py-2.5 rounded-full text-[10px] lg:text-xs font-bold text-slate-900 shadow-xl border-l-4 border-[#E50914] animate-[floatBadge_4s_ease-in-out_infinite] max-w-[calc(100%-2rem)] truncate">
            {t('register.badgeDelivery')}
          </div>

          {/* Disclaimer */}
          <div className="absolute bottom-3 left-4 lg:left-6 text-[10px] text-white/80 max-w-[calc(100%-2rem)]">
            {t('register.disclaimer')}
          </div>
        </div>

        {/* Registration Form */}
        <div className="order-1 md:order-2 flex flex-col justify-center w-full max-w-lg mx-auto px-4 py-8 sm:px-6 sm:py-10 md:px-8 lg:px-12 md:min-h-[calc(100vh-76px)]">
          {/* Header */}
          <div className="mb-6 sm:mb-8">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mb-2">
              {t('register.title')}
            </h2>
            <p className="text-sm font-semibold text-slate-500">
              {t('register.subtitle')}
            </p>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="p-4 bg-rose-50 border border-rose-200 text-rose-600 rounded-2xl text-xs font-bold flex items-center gap-2 mb-6">
              <AlertCircle size={18} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Backend Unreachable Fallback Banner */}
          {fallbackBanner && (
            <div className="p-4 bg-amber-50 border border-amber-200 text-amber-700 rounded-2xl text-xs font-bold flex items-center gap-2 mb-6">
              <AlertTriangle size={18} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleRegister}>
            {/* Account Type Switcher */}
            <div className="p-1.5 bg-slate-100 rounded-2xl flex items-center gap-1">
              <button
                type="button"
                onClick={() => setAccountType('buyer')}
                className={`flex-1 min-w-0 py-2.5 sm:py-3 rounded-xl text-[11px] sm:text-xs font-extrabold transition-all flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer ${
                  accountType === 'buyer'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <ShoppingBag size={16} className={`shrink-0 ${accountType === 'buyer' ? 'text-red-600' : ''}`} />
                <span className="truncate">{t('register.buyer')}</span>
              </button>
              <button
                type="button"
                onClick={() => setAccountType('wholesale')}
                className={`flex-1 min-w-0 py-2.5 sm:py-3 rounded-xl text-[11px] sm:text-xs font-extrabold transition-all flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer ${
                  accountType === 'wholesale'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Building2 size={16} className={`shrink-0 ${accountType === 'wholesale' ? 'text-red-600' : ''}`} />
                <span className="truncate">{t('register.wholesale')}</span>
              </button>
            </div>

            {/* Business Field */}
            {accountType === 'wholesale' && (
              <div className="fade-in">
                <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                  {t('register.companyName')}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                    <Building2 size={20} />
                  </div>
                  <input
                    type="text"
                    name="companyName"
                    required
                    value={formData.companyName}
                    onChange={handleChange}
                    placeholder={t('register.companyPlaceholder')}
                    className="block w-full pl-11 sm:pl-12 pr-4 py-3 sm:py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold focus:bg-white focus:border-red-600 focus:outline-none transition-colors"
                  />
                </div>
              </div>
            )}

            {/* Name */}
            <div>
              <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                {t('register.fullName')}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                  <User size={20} />
                </div>
                <input
                  type="text"
                  name="fullName"
                  required
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder={t('register.fullNamePlaceholder')}
                  className="block w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold focus:bg-white focus:border-red-600 focus:outline-none transition-colors"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                {t('register.emailAddress')}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                  <Mail size={20} />
                </div>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder={t('register.emailPlaceholder')}
                  className="block w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold focus:bg-white focus:border-red-600 focus:outline-none transition-colors"
                />
              </div>
            </div>

            {/* Phone & Region */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                  {t('register.phoneNumber')}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                    <Phone size={18} />
                  </div>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder={t('register.phonePlaceholder')}
                    className="block w-full pl-11 pr-3 py-3 sm:py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold focus:bg-white focus:border-red-600 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                  {t('register.region')}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                    <MapPin size={18} />
                  </div>
                  <select
                    name="region"
                    value={formData.region}
                    onChange={handleChange}
                    className="block w-full pl-11 pr-8 py-3 sm:py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold focus:bg-white focus:border-red-600 focus:outline-none transition-colors appearance-none cursor-pointer"
                  >
                    {regions.map((reg) => (
                      <option key={reg} value={reg}>
                        {reg}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                {t('register.password')}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                  <Lock size={20} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="block w-full pl-11 sm:pl-12 pr-12 py-3 sm:py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold focus:bg-white focus:border-red-600 focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-800 cursor-pointer"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Action */}
            <button
              type="submit"
              className="w-full mt-2 bg-[#E50914] text-white font-bold py-3.5 rounded-xl hover:bg-[#C0040F] transition-all flex items-center justify-center gap-2 cursor-pointer"
              disabled={loading}
            >
              {loading ? t('register.sendingCode') : t('register.createAccount')}
              <ArrowRight size={18} />
            </button>

            <p className="text-[10px] font-semibold text-slate-400 text-center leading-relaxed">
              {t('register.codeNotice')}
            </p>
          </form>

          {/* Footer Info */}
          <div className="mt-6 sm:mt-8 border-t border-slate-100 pt-5 sm:pt-6 space-y-4">
            <div className="flex items-center justify-center gap-2 text-xs text-slate-500 font-semibold">
              <ShieldCheck size={16} className="text-red-600" />
              <span>{t('register.securePortal')}</span>
            </div>

            <p className="text-center text-xs text-slate-600 font-medium">
              {t('register.alreadyHaveAccount')}{' '}
              <Link to="/login" className="font-extrabold text-red-600 hover:text-red-700">
                {t('register.signInHere')}
              </Link>
              &nbsp;•&nbsp;
              <Link to="/forgot-password" className="font-extrabold text-[#E50914] hover:text-[#C0040F]">
                {t('register.forgotPassword')}
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Verification Code Modal */}
      <OtpVerificationModal
        isOpen={otpOpen}
        onClose={() => setOtpOpen(false)}
        onVerify={handleVerifyOtp}
        onResend={handleResendOtp}
        title={t('register.verifyTitle')}
        subtitle={t('register.verifySubtitle')}
        length={otpSession?.length || 6}
        demoCode={otpSession?.demoCode || null}
        isDemo={Boolean(otpSession?.isDemo)}
        destination={formData.email}
        loading={otpLoading}
        resendLoading={otpResendLoading}
        expiresAt={otpSession?.expiresAt || null}
      />
    </div>
  );
}
