import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Sparkles, 
  Store, 
  Lock, 
  Mail, 
  ArrowRight, 
  CheckCircle2, 
  ShieldCheck, 
  Eye, 
  EyeOff,
  User,
  MapPin,
  AlertCircle
} from 'lucide-react';

export const AuthPage: React.FC = () => {
  const { login, register, setCurrentView } = useApp();
  const [tab, setTab] = useState<'login' | 'signup' | 'forgot'>('login');
  const [name, setName] = useState('');
  const [storeName, setStoreName] = useState('');
  const [city, setCity] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [forgotSubmitted, setForgotSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const switchTab = (nextTab: 'login' | 'signup' | 'forgot') => {
    setTab(nextTab);
    setForgotSubmitted(false);
    setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (tab === 'forgot') {
      if (!email.trim()) {
        setErrorMsg('Please enter your registered email address.');
        return;
      }
      setForgotSubmitted(true);
      return;
    }

    if (tab === 'signup') {
      if (!name.trim()) {
        setErrorMsg('Please enter your full name.');
        return;
      }
      if (!storeName.trim()) {
        setErrorMsg('Please enter your shop or business name.');
        return;
      }
      if (password.length < 6) {
        setErrorMsg('Password must be at least 6 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match.');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      if (tab === 'login') {
        await login(email.trim(), password, rememberMe);
      } else {
        await register(
          {
            name: name.trim(),
            storeName: storeName.trim(),
            email: email.trim(),
            password,
            city: city.trim() || 'India'
          },
          rememberMe
        );
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Authentication failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#060a12] flex items-center justify-center p-4 lg:p-8 relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 rounded-3xl border border-slate-800/80 bg-slate-900/80 backdrop-blur-2xl shadow-2xl overflow-hidden relative z-10">
        {/* Left Side: Auth Form */}
        <div className="p-8 sm:p-10 flex flex-col justify-between">
          <div>
            {/* Logo */}
            <div 
              onClick={() => setCurrentView('landing')}
              className="flex items-center gap-2.5 mb-8 cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 p-0.5 shadow-md">
                <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-brand-400" />
                </div>
              </div>
              <span className="font-extrabold text-base tracking-tight text-white">
                PricePilot <span className="text-brand-400">AI</span>
              </span>
            </div>

            {/* Tabs */}
            <div className="flex items-center p-1 bg-slate-950/70 border border-slate-800 rounded-xl mb-6">
              <button
                type="button"
                onClick={() => switchTab('login')}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  tab === 'login' ? 'bg-brand-600 text-white shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchTab('signup')}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  tab === 'signup' ? 'bg-brand-600 text-white shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                Create Account
              </button>
            </div>

            {/* Error Alert */}
            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Form */}
            {tab === 'forgot' ? (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-white">Reset Password</h3>
                <p className="text-xs text-slate-400">
                  Enter your registered merchant email address to receive password instructions.
                </p>

                {forgotSubmitted ? (
                  <div className="p-4 rounded-xl bg-emerald-950/50 border border-emerald-500/30 text-emerald-300 text-xs font-medium space-y-2">
                    <div className="flex items-center gap-2 font-bold text-white">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>Password reset request recorded!</span>
                    </div>
                    <p>If an account exists for <strong className="text-white">{email}</strong>, password reset instructions would be sent there.</p>
                    <button
                      type="button"
                      onClick={() => switchTab('login')}
                      className="text-xs text-brand-400 font-bold underline block mt-2"
                    >
                      Return to Sign In
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label className="text-xs font-medium text-slate-300 block mb-1.5">Email Address</label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full bg-slate-950/80 border border-slate-800 focus:border-brand-500 rounded-xl py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors"
                          placeholder="you@yourstore.com"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-xs font-bold text-white transition-colors"
                    >
                      Send Reset Instructions
                    </button>
                    <button
                      type="button"
                      onClick={() => switchTab('login')}
                      className="w-full text-center text-xs text-slate-400 hover:text-white"
                    >
                      Cancel & Return
                    </button>
                  </form>
                )}
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                {tab === 'signup' && (
                  <>
                    <div>
                      <label className="text-xs font-medium text-slate-300 block mb-1.5">Full Name</label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="w-full bg-slate-950/80 border border-slate-800 focus:border-brand-500 rounded-xl py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors"
                          placeholder="Enter your full name"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-medium text-slate-300 block mb-1.5">Shop / Business Name</label>
                      <div className="relative">
                        <Store className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                        <input
                          type="text"
                          required
                          value={storeName}
                          onChange={(e) => setStoreName(e.target.value)}
                          className="w-full bg-slate-950/80 border border-slate-800 focus:border-brand-500 rounded-xl py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors"
                          placeholder="e.g. Metro Supermarket & Snacks"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-medium text-slate-300 block mb-1.5">City (Optional)</label>
                      <div className="relative">
                        <MapPin className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                        <input
                          type="text"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full bg-slate-950/80 border border-slate-800 focus:border-brand-500 rounded-xl py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors"
                          placeholder="e.g. Bengaluru"
                        />
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label className="text-xs font-medium text-slate-300 block mb-1.5">Merchant Email</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-slate-950/80 border border-slate-800 focus:border-brand-500 rounded-xl py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors"
                      placeholder="you@yourstore.com"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-medium text-slate-300">Password</label>
                    {tab === 'login' && (
                      <button
                        type="button"
                        onClick={() => switchTab('forgot')}
                        className="text-[11px] text-brand-400 hover:text-brand-300 font-medium"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={tab === 'signup' ? 6 : 1}
                      autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-slate-950/80 border border-slate-800 focus:border-brand-500 rounded-xl py-2.5 pl-10 pr-10 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors"
                      placeholder={tab === 'signup' ? 'Create a password (min 6 chars)' : 'Enter your password'}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-3 text-slate-500 hover:text-slate-300"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {tab === 'signup' && (
                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1.5">Confirm Password</label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full bg-slate-950/80 border border-slate-800 focus:border-brand-500 rounded-xl py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors"
                        placeholder="Re-enter your password"
                      />
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between text-xs pt-1">
                  <label className="flex items-center gap-2 text-slate-400 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded bg-slate-950 border-slate-800 text-brand-600 focus:ring-0"
                    />
                    <span>Remember me on this terminal</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 disabled:opacity-60 disabled:cursor-wait text-xs font-bold text-white shadow-lg shadow-brand-500/20 transition-all transform hover:-translate-y-0.5 mt-2"
                >
                  <span>
                    {isSubmitting
                      ? (tab === 'login' ? 'Signing In...' : 'Creating Account...')
                      : (tab === 'login' ? 'Sign In to Dashboard' : 'Create Merchant Account')}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <p className="text-center text-[11px] text-slate-400 pt-1">
                  {tab === 'login' ? (
                    <>
                      New to PricePilot AI?{' '}
                      <button
                        type="button"
                        onClick={() => switchTab('signup')}
                        className="text-brand-400 hover:text-brand-300 font-semibold"
                      >
                        Create an account
                      </button>
                    </>
                  ) : (
                    <>
                      Already have an account?{' '}
                      <button
                        type="button"
                        onClick={() => switchTab('login')}
                        className="text-brand-400 hover:text-brand-300 font-semibold"
                      >
                        Sign in
                      </button>
                    </>
                  )}
                </p>
              </form>
            )}
          </div>

          <div className="mt-8 pt-4 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Hashed Passwords & Signed Tokens
            </span>
            <button
              type="button"
              onClick={() => setCurrentView('landing')}
              className="text-slate-400 hover:text-slate-200"
            >
              Back to Home
            </button>
          </div>
        </div>

        {/* Right Side: Visual Showcase Banner */}
        <div className="hidden md:flex flex-col justify-between p-10 bg-gradient-to-tr from-brand-950 via-slate-900 to-indigo-950 border-l border-slate-800/80 relative">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/20 border border-brand-500/30 text-brand-300 text-xs font-semibold">
              <Sparkles className="w-3 h-3 text-brand-400" />
              <span>Smart Retail AI Engine</span>
            </div>

            <h3 className="text-2xl font-black text-white leading-snug">
              Stop Guessing Prices.<br />
              Start Capturing Margins.
            </h3>

            <p className="text-xs text-slate-300 leading-relaxed">
              PricePilot AI combines local weather forecasts, festive rushes, shelf inventory velocity, and competitor price ranges to recommend the sweet spot for your goods.
            </p>

            {/* Testimonial Box */}
            <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-brand-500/20 flex items-center justify-center text-xs font-bold text-brand-300">
                  RS
                </div>
                <div>
                  <span className="text-xs font-bold text-white block">Ramesh Sharma</span>
                  <span className="text-[10px] text-slate-400">Sharma Kirana & Cafe, Indiranagar</span>
                </div>
              </div>
              <p className="text-[11px] text-slate-300 italic">
                "On hot festival weekends, PricePilot told us to adjust cold drinks to ₹43 while competitors charged ₹42. We made an extra ₹14,000 without losing a single customer!"
              </p>
            </div>
          </div>

          <div className="space-y-2 pt-6">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-brand-400 shrink-0" />
              <span>Zero automatic pricing — full human seller approval</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-brand-400 shrink-0" />
              <span>Instant demand forecasts with confidence ratings</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
