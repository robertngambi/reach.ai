import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldCheck,
  Lock,
  Mail,
  KeyRound,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Clock,
  LogOut,
  RefreshCw,
  Building2,
  User,
  CreditCard,
  Zap,
  Check,
  Smartphone,
  ChevronRight,
  AlertCircle,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SubscriptionPlan } from '../../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'signin' | 'signup' | 'subscription' | 'profile';
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, initialMode = 'signin' }) => {
  const {
    currentUser,
    loginWithGoogle,
    loginWithApple,
    loginWithPassword,
    verify2FACode,
    registerUser,
    logoutUser,
    subscribeToPlan,
    getTrialHoursRemaining,
    isTrialExpired,
    addToast,
    celebrate,
  } = useApp();

  const [mode, setMode] = useState<'signin' | 'signup' | '2fa' | 'subscription' | 'profile'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [twoFactorMethod, setTwoFactorMethod] = useState<'email-otp' | 'authenticator-app'>('email-otp');
  const [enable2FAOnSignup, setEnable2FAOnSignup] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan>('starter-growth');
  const [countdown, setCountdown] = useState(60);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleGoogleAuth = async () => {
    setIsSubmitting(true);
    const res = await loginWithGoogle(email || undefined, fullName || undefined);
    setIsSubmitting(false);
    if (res.success) {
      onClose();
    }
  };

  const handleAppleAuth = async () => {
    setIsSubmitting(true);
    const res = await loginWithApple(email || undefined, fullName || undefined);
    setIsSubmitting(false);
    if (res.success) {
      onClose();
    }
  };

  useEffect(() => {
    if (currentUser) {
      if (initialMode === 'subscription' || isTrialExpired) {
        setMode('subscription');
      } else {
        setMode('profile');
      }
    } else {
      setMode(initialMode === 'subscription' ? 'signin' : initialMode);
    }
  }, [isOpen, currentUser, initialMode, isTrialExpired]);

  useEffect(() => {
    let timer: any;
    if (mode === '2fa' && countdown > 0) {
      timer = setInterval(() => setCountdown((c) => c - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [mode, countdown]);

  if (!isOpen) return null;

  const hoursRemaining = getTrialHoursRemaining();

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      addToast('Input Required', 'Please enter your email and password.', 'warning');
      return;
    }
    setIsSubmitting(true);
    const res = await loginWithPassword(email, password);
    setIsSubmitting(false);

    if (res.requires2FA) {
      setMode('2fa');
      setCountdown(60);
      addToast('2FA Verification Required', 'Security code dispatched to your registered address (Demo code: 123456)', 'info');
    } else if (res.success) {
      celebrate();
      addToast('Welcome back!', `Logged in as ${currentUser?.fullName || email}`, 'success');
      onClose();
    } else {
      addToast('Authentication Failed', res.error || 'Check credentials and retry.', 'error');
    }
  };

  const handleVerify2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    if (twoFactorCode.length < 6) {
      addToast('Code Incomplete', 'Please enter your 6-digit verification code.', 'warning');
      return;
    }
    setIsSubmitting(true);
    const ok = await verify2FACode(twoFactorCode);
    setIsSubmitting(false);
    if (ok) {
      celebrate();
      addToast('Security Verified', 'Two-Factor Authentication successful!', 'success');
      onClose();
    } else {
      addToast('Invalid Security Code', 'Use demo code 123456 or request a new code.', 'error');
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !fullName || !password) {
      addToast('Missing Fields', 'Please complete your name, email, and password.', 'warning');
      return;
    }
    setIsSubmitting(true);
    const res = await registerUser({
      email,
      fullName,
      companyName: companyName || `${fullName}'s Brand`,
      password,
      isTwoFactorEnabled: enable2FAOnSignup,
      twoFactorMethod,
    });
    setIsSubmitting(false);

    if (res.requires2FA) {
      setMode('2fa');
      setCountdown(60);
      addToast('2-Way Authentication Code Sent', 'Enter the 6-digit confirmation code (Demo: 123456)', 'info');
    } else if (res.success) {
      celebrate();
      addToast('Account Created!', 'Your 48-Hour Full Access Free Trial has started.', 'success');
      onClose();
    } else {
      addToast('Signup Error', res.error || 'Could not register account.', 'error');
    }
  };

  const handleSubscribe = async () => {
    setIsSubmitting(true);
    await subscribeToPlan(selectedPlan);
    setIsSubmitting(false);
    celebrate();
    addToast('Subscription Activated', `You are now on the ${selectedPlan.toUpperCase()} tier!`, 'success');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="relative w-full max-w-lg rounded-3xl glass-panel border border-white/15 bg-gradient-to-b from-[#121226]/98 via-[#0F0F20]/98 to-[#090914]/98 p-6 sm:p-8 shadow-2xl overflow-hidden"
      >
        {/* Glow backdrop decorative */}
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-pink-500/15 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* ========================================================= */}
        {/* VIEW 1: SIGN IN FORM */}
        {/* ========================================================= */}
        {mode === 'signin' && (
          <div className="space-y-5">
            <div className="text-center space-y-1">
              <div className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/30 mb-1">
                <Lock className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-black text-white">Sign In</h2>
            </div>

            {/* 1-Click Multi-Provider Sign In */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={handleGoogleAuth}
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-3 py-2.5 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs shadow-md shadow-white/10 transition-all cursor-pointer border border-slate-200"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                <span>Continue with Google</span>
              </button>

              <button
                type="button"
                onClick={handleAppleAuth}
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-3 py-2.5 px-4 rounded-xl bg-black hover:bg-neutral-900 text-white font-bold text-xs shadow-md shadow-black/40 transition-all cursor-pointer border border-white/20"
              >
                <svg className="w-4 h-4 fill-white shrink-0" viewBox="0 0 170 170">
                  <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.69-3.04-7.6-7.77-11.73-14.2-5.46-8.5-9.76-18.06-12.9-28.69-3.14-10.63-4.71-20.91-4.71-30.85 0-14.28 3.65-25.79 10.96-34.54 7.31-8.74 16.5-13.18 27.56-13.32 4.12 0 9.07 1.05 14.85 3.17 5.78 2.12 9.5 3.24 11.16 3.35 2.22 0 6.09-1.23 11.6-3.7 5.51-2.47 10.37-3.59 14.59-3.35 11.22.64 20.31 4.77 27.27 12.4-9.7 5.9-14.43 14.21-14.2 24.93.22 8.44 3.38 15.42 9.48 20.93 6.1 5.51 13.33 8.65 21.68 9.42-2.12 6.53-4.7 13.04-7.74 19.53zM119.22 31.84c0-7.39 2.65-14.24 7.95-20.55 5.3-6.31 11.75-10.49 19.35-12.54-.22 1.37-.33 2.74-.33 4.12 0 7.29-2.8 14.31-8.4 21.05-5.6 6.74-12.24 10.84-19.92 12.3-.33-1.48-.65-2.94-.65-4.38z" />
                </svg>
                <span>Continue with Apple</span>
              </button>
            </div>

            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-white/10" />
              <span className="shrink mx-3 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                Or Email
              </span>
              <div className="flex-grow border-t border-white/10" />
            </div>

            <form onSubmit={handleSignIn} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Password</label>
                <div className="relative">
                  <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-600 to-pink-500 hover:from-indigo-600 hover:to-pink-600 text-white font-bold text-xs shadow-lg shadow-indigo-500/25 transition-all cursor-pointer"
              >
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="pt-3 border-t border-white/10 text-center">
              <span className="text-xs text-slate-400">Don't have an account yet? </span>
              <button
                type="button"
                onClick={() => setMode('signup')}
                className="text-xs font-bold text-pink-400 hover:underline cursor-pointer"
              >
                Sign up for 48h Free Trial
              </button>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* VIEW 2: SIGN UP WITH 48H TRIAL */}
        {/* ========================================================= */}
        {mode === 'signup' && (
          <div className="space-y-4">
            <div className="text-center space-y-1">
              <div className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-tr from-pink-500 via-purple-600 to-indigo-600 text-white shadow-lg shadow-pink-500/30 mb-1">
                <Sparkles className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-black text-white">Create Account</h2>
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-[11px] font-bold">
                <Clock className="w-3 h-3 text-emerald-400" />
                <span>48-Hour Free Trial</span>
              </div>
            </div>

            {/* 1-Click Multi-Provider Sign Up */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={handleGoogleAuth}
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-3 py-2.5 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs shadow-md shadow-white/10 transition-all cursor-pointer border border-slate-200"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                <span>Sign up with Google</span>
              </button>

              <button
                type="button"
                onClick={handleAppleAuth}
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-3 py-2.5 px-4 rounded-xl bg-black hover:bg-neutral-900 text-white font-bold text-xs shadow-md shadow-black/40 transition-all cursor-pointer border border-white/20"
              >
                <svg className="w-4 h-4 fill-white shrink-0" viewBox="0 0 170 170">
                  <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.69-3.04-7.6-7.77-11.73-14.2-5.46-8.5-9.76-18.06-12.9-28.69-3.14-10.63-4.71-20.91-4.71-30.85 0-14.28 3.65-25.79 10.96-34.54 7.31-8.74 16.5-13.18 27.56-13.32 4.12 0 9.07 1.05 14.85 3.17 5.78 2.12 9.5 3.24 11.16 3.35 2.22 0 6.09-1.23 11.6-3.7 5.51-2.47 10.37-3.59 14.59-3.35 11.22.64 20.31 4.77 27.27 12.4-9.7 5.9-14.43 14.21-14.2 24.93.22 8.44 3.38 15.42 9.48 20.93 6.1 5.51 13.33 8.65 21.68 9.42-2.12 6.53-4.7 13.04-7.74 19.53zM119.22 31.84c0-7.39 2.65-14.24 7.95-20.55 5.3-6.31 11.75-10.49 19.35-12.54-.22 1.37-.33 2.74-.33 4.12 0 7.29-2.8 14.31-8.4 21.05-5.6 6.74-12.24 10.84-19.92 12.3-.33-1.48-.65-2.94-.65-4.38z" />
                </svg>
                <span>Sign up with Apple</span>
              </button>
            </div>

            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-white/10" />
              <span className="shrink mx-3 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                Or Email
              </span>
              <div className="flex-grow border-t border-white/10" />
            </div>

            <form onSubmit={handleSignUp} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-300">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Sarah Connor"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white/[0.05] border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-indigo-400"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-300">Company</label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Apex Digital Inc."
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white/[0.05] border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-indigo-400"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-300">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="sarah@apexdigital.com"
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-white/[0.05] border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-indigo-400"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-300">Password</label>
                <div className="relative">
                  <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a secure password"
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-white/[0.05] border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-indigo-400"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/30 space-y-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={enable2FAOnSignup}
                    onChange={(e) => setEnable2FAOnSignup(e.target.checked)}
                    className="w-4 h-4 rounded text-indigo-500 focus:ring-indigo-400"
                  />
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-indigo-400" />
                    <span>Enable 2-Way Authentication</span>
                  </span>
                </label>

                {enable2FAOnSignup && (
                  <div className="grid grid-cols-2 gap-2 pl-6">
                    <button
                      type="button"
                      onClick={() => setTwoFactorMethod('email-otp')}
                      className={`p-1.5 rounded-lg border text-[11px] font-semibold text-center transition-all ${
                        twoFactorMethod === 'email-otp'
                          ? 'bg-indigo-600/30 border-indigo-400 text-white'
                          : 'bg-white/5 border-white/10 text-slate-400'
                      }`}
                    >
                      Email OTP
                    </button>
                    <button
                      type="button"
                      onClick={() => setTwoFactorMethod('authenticator-app')}
                      className={`p-1.5 rounded-lg border text-[11px] font-semibold text-center transition-all ${
                        twoFactorMethod === 'authenticator-app'
                          ? 'bg-indigo-600/30 border-indigo-400 text-white'
                          : 'bg-white/5 border-white/10 text-slate-400'
                      }`}
                    >
                      Authenticator App
                    </button>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600 hover:from-pink-600 hover:to-indigo-600 text-white font-bold text-xs shadow-lg shadow-pink-500/25 transition-all cursor-pointer"
              >
                <span>Create Account & Start Trial</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="pt-2 border-t border-white/10 text-center">
              <span className="text-xs text-slate-400">Already have an account? </span>
              <button
                type="button"
                onClick={() => setMode('signin')}
                className="text-xs font-bold text-indigo-400 hover:underline cursor-pointer"
              >
                Sign In
              </button>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* VIEW 3: 2-WAY VERIFICATION */}
        {/* ========================================================= */}
        {mode === '2fa' && (
          <div className="space-y-5">
            <div className="text-center space-y-1.5">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 via-purple-600 to-pink-500 text-white shadow-xl shadow-indigo-500/30">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-black text-white">2-Way Verification</h2>
              <div className="font-mono text-xs text-indigo-300 font-bold bg-white/5 px-3 py-1 rounded-lg inline-block border border-white/10">
                {email || 'registered email'}
              </div>
            </div>

            <form onSubmit={handleVerify2FA} className="space-y-4">
              <div className="space-y-2">
                <label className="text-center block text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Enter 6-Digit PIN
                </label>
                <div className="flex justify-center">
                  <input
                    type="text"
                    maxLength={6}
                    autoFocus
                    value={twoFactorCode}
                    onChange={(e) => setTwoFactorCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="••••••"
                    className="w-48 text-center tracking-[0.5em] text-2xl font-mono py-3 rounded-2xl bg-white/[0.07] border-2 border-indigo-500 text-white focus:outline-none focus:ring-4 focus:ring-indigo-500/30 shadow-inner"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-400 px-2">
                <button
                  type="button"
                  onClick={() => {
                    setCountdown(60);
                    addToast('New Code Sent', 'Check your inbox for a fresh 6-digit PIN.', 'info');
                  }}
                  disabled={countdown > 0}
                  className="hover:text-white disabled:opacity-40 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Resend {countdown > 0 ? `(${countdown}s)` : ''}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMode('signin')}
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  Back
                </button>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || twoFactorCode.length < 6}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-600 to-pink-500 text-white font-bold text-xs shadow-lg shadow-indigo-500/30 disabled:opacity-40 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                <span>Verify</span>
              </button>
            </form>
          </div>
        )}

        {/* ========================================================= */}
        {/* VIEW 4: SUBSCRIPTION PLANS ($15, $29, $65) */}
        {/* ========================================================= */}
        {mode === 'subscription' && (
          <div className="space-y-4">
            <div className="text-center space-y-1">
              <div className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-500 to-rose-600 text-white shadow-lg shadow-amber-500/25">
                <Zap className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-black text-white">Subscription Plans</h2>
              {isTrialExpired ? (
                <div className="p-2 rounded-xl bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-semibold flex items-center justify-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-400" />
                  <span>48-Hour Trial Expired. Subscribe to continue.</span>
                </div>
              ) : (
                <p className="text-xs text-slate-400">
                  <span className="text-emerald-400 font-bold">{hoursRemaining}h</span> remaining in free trial
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-2.5 max-h-72 overflow-y-auto pr-1">
              {[
                {
                  id: 'starter-growth' as SubscriptionPlan,
                  name: 'Starter Growth',
                  price: '$15 / mo',
                  badge: 'Popular',
                  features: ['Up to 500 Verified Leads/mo', 'Social Posts & Brochures', '10 Video Ads/mo'],
                  gradient: 'from-indigo-600/30 to-purple-600/30 border-indigo-400/50',
                },
                {
                  id: 'scale-pro' as SubscriptionPlan,
                  name: 'Scale Pro',
                  price: '$29 / mo',
                  badge: 'Best Value',
                  features: ['Unlimited Leads & Websites', 'Full Book Publishing', '4K Artwork & Voiceover'],
                  gradient: 'from-pink-600/30 to-purple-600/30 border-pink-400/50',
                },
                {
                  id: 'enterprise' as SubscriptionPlan,
                  name: 'Enterprise Agency',
                  price: '$65 / mo',
                  badge: 'Teams',
                  features: ['Multi-seat Logins', 'Custom Domain Publishing', 'Priority Rendering'],
                  gradient: 'from-amber-600/30 to-rose-600/30 border-amber-400/50',
                },
              ].map((plan) => (
                <div
                  key={plan.id}
                  onClick={() => setSelectedPlan(plan.id)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer relative ${
                    selectedPlan === plan.id
                      ? `${plan.gradient} ring-1 ring-white/30 shadow-lg`
                      : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.06]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-white">{plan.name}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-indigo-300 font-semibold">
                          {plan.badge}
                        </span>
                      </div>
                      <span className="text-xs font-extrabold text-white/90 mt-0.5 block">{plan.price}</span>
                    </div>

                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                      selectedPlan === plan.id ? 'bg-indigo-500 border-indigo-400' : 'border-white/30'
                    }`}>
                      {selectedPlan === plan.id && <Check className="w-3 h-3 text-white" />}
                    </div>
                  </div>

                  <ul className="mt-2 text-[11px] text-slate-300 space-y-1">
                    {plan.features.map((feat, idx) => (
                      <li key={idx} className="flex items-center gap-1.5">
                        <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <button
              onClick={handleSubscribe}
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-600 to-pink-500 hover:from-indigo-600 hover:to-pink-600 text-white font-bold text-xs shadow-lg shadow-indigo-500/30 transition-all cursor-pointer"
            >
              <CreditCard className="w-4 h-4" />
              <span>Subscribe to {selectedPlan.replace('-', ' ').toUpperCase()} Plan</span>
            </button>
          </div>
        )}

        {/* ========================================================= */}
        {/* VIEW 5: CLIENT PROFILE & SUBSCRIPTION STATUS */}
        {/* ========================================================= */}
        {mode === 'profile' && currentUser && (
          <div className="space-y-5">
            <div className="text-center space-y-1">
              <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 p-0.5 mx-auto shadow-lg shadow-indigo-500/25">
                <div className="w-full h-full rounded-full bg-[#0F0F1E] flex items-center justify-center text-lg font-black text-white">
                  {currentUser.fullName.charAt(0) || 'C'}
                </div>
              </div>
              <h2 className="text-xl font-black text-white">{currentUser.fullName}</h2>
              <p className="text-xs text-slate-400 font-mono">{currentUser.email}</p>
            </div>

            {/* Account Details Box */}
            <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-white/5">
                <span className="text-slate-400">Company / Brand:</span>
                <span className="font-bold text-white">{currentUser.companyName}</span>
              </div>
              <div className="flex items-center justify-between pb-2 border-b border-white/5">
                <span className="text-slate-400">Sign-In Provider:</span>
                <span className="inline-flex items-center gap-1.5 font-bold text-xs">
                  {currentUser.authProvider === 'google' ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 text-[11px]">
                      <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                      </svg>
                      <span>Google Verified</span>
                    </span>
                  ) : currentUser.authProvider === 'apple' ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-white border border-white/20 text-[11px]">
                      <svg className="w-3.5 h-3.5 fill-white shrink-0" viewBox="0 0 170 170">
                        <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.69-3.04-7.6-7.77-11.73-14.2-5.46-8.5-9.76-18.06-12.9-28.69-3.14-10.63-4.71-20.91-4.71-30.85 0-14.28 3.65-25.79 10.96-34.54 7.31-8.74 16.5-13.18 27.56-13.32 4.12 0 9.07 1.05 14.85 3.17 5.78 2.12 9.5 3.24 11.16 3.35 2.22 0 6.09-1.23 11.6-3.7 5.51-2.47 10.37-3.59 14.59-3.35 11.22.64 20.31 4.77 27.27 12.4-9.7 5.9-14.43 14.21-14.2 24.93.22 8.44 3.38 15.42 9.48 20.93 6.1 5.51 13.33 8.65 21.68 9.42-2.12 6.53-4.7 13.04-7.74 19.53zM119.22 31.84c0-7.39 2.65-14.24 7.95-20.55 5.3-6.31 11.75-10.49 19.35-12.54-.22 1.37-.33 2.74-.33 4.12 0 7.29-2.8 14.31-8.4 21.05-5.6 6.74-12.24 10.84-19.92 12.3-.33-1.48-.65-2.94-.65-4.38z" />
                      </svg>
                      <span>Apple ID</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[11px]">
                      <Mail className="w-3.5 h-3.5" />
                      <span>Email & 2-Way PIN</span>
                    </span>
                  )}
                </span>
              </div>
              <div className="flex items-center justify-between pb-2 border-b border-white/5">
                <span className="text-slate-400">2-Way Authentication:</span>
                <span className="inline-flex items-center gap-1 text-emerald-400 font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Active ({currentUser.twoFactorMethod === 'email-otp' ? 'Email OTP' : 'TOTP'})</span>
                </span>
              </div>
              <div className="flex items-center justify-between pb-2 border-b border-white/5">
                <span className="text-slate-400">Subscription Status:</span>
                <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase tracking-wider ${
                  currentUser.subscriptionStatus === 'subscribed'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : isTrialExpired
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                }`}>
                  {currentUser.subscriptionStatus === 'subscribed'
                    ? `Subscribed (${currentUser.subscriptionPlan})`
                    : isTrialExpired
                    ? 'Trial Expired (48h)'
                    : `Active 48h Trial (${hoursRemaining}h remaining)`}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Member Since:</span>
                <span className="text-slate-300">{currentUser.createdAt.slice(0, 10)}</span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setMode('subscription')}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold text-xs shadow-md shadow-indigo-500/20 transition-all cursor-pointer"
              >
                Manage Subscription
              </button>

              <button
                type="button"
                onClick={() => {
                  logoutUser();
                  onClose();
                }}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-rose-500/20 text-slate-300 hover:text-rose-300 border border-white/10 hover:border-rose-500/30 text-xs font-semibold transition-all cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};
