import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Mail, Lock, AlertCircle, CheckCircle2, ArrowRight, Loader2, Shield, Zap, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type AuthMode = 'signin' | 'signup' | 'magic';

export const LoginPage = () => {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [manual, setManual] = useState(false);
  const [manualLink, setManualLink] = useState('');

  const clearMessages = () => {
    setError(null);
    setSuccess(null);
  };

  const switchMode = (newMode: AuthMode) => {
    setMode(newMode);
    clearMessages();
  };

  const handleOAuthLogin = async () => {
    if (!supabase || !supabase.auth) {
      setError('Supabase is not configured yet. Make sure your local credentials are correct.');
      return;
    }
    clearMessages();
    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });
    if (error) {
      setError(error.message);
    }
    setLoading(false);
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !supabase.auth) {
      setError('Supabase is not configured yet. Place your variables in .env.');
      return;
    }
    if (!email) {
      setError('Please provide an email address.');
      return;
    }

    clearMessages();
    setLoading(true);

    try {
      if (mode === 'signin') {
        if (!password) {
          setError('Please provide a password.');
          setLoading(false);
          return;
        }
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
      } else if (mode === 'signup') {
        if (!password || password.length < 6) {
          setError('Password must be at least 6 characters long.');
          setLoading(false);
          return;
        }
        const { error, data } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) throw error;
        if (data.user && data.session === null) {
          setSuccess('Signup successful! Check your email to confirm registration.');
        } else {
          setSuccess('Signup successful! Logging you in...');
        }
      } else if (mode === 'magic') {
        const { error } = await supabase.auth.signInWithOtp({
          email,
          options: {
            emailRedirectTo: window.location.origin,
          },
        });
        if (error) throw error;
        setSuccess('Magic Link sent! Please check your email inbox.');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during authentication.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 relative overflow-hidden px-4">
      {/* Dynamic Ambient Background Elements */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-orange-100 rounded-full filter blur-[120px] opacity-60 pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-amber-100 rounded-full filter blur-[120px] opacity-60 pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="w-full max-w-md bg-white border border-slate-100/80 shadow-2xl shadow-slate-100 rounded-3xl p-8 z-10"
      >
        {/* App Branding */}
        <div className="flex flex-col items-center mb-8">
          <div className="bg-orange-500 text-white rounded-2xl p-3 shadow-lg shadow-orange-500/20 mb-3 flex items-center justify-center">
            <Sparkles className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Food<span className="text-orange-500">Fix</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1.5 font-medium">Your personalized smart dining assistant</p>
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-3 bg-slate-100/80 p-1.5 rounded-2xl mb-6">
          {(['signin', 'signup', 'magic'] as AuthMode[]).map((tab) => (
            <button
              key={tab}
              onClick={() => switchMode(tab)}
              className={`py-2 px-1 text-xs font-bold rounded-xl transition-all duration-200 capitalize ${
                mode === tab
                  ? 'bg-white text-orange-600 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab === 'signin' ? 'Sign In' : tab === 'signup' ? 'Register' : 'Magic Link'}
            </button>
          ))}
        </div>

        {/* Status Alerts */}
        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-red-50 border border-red-100 rounded-2xl p-4 mb-5 flex gap-3 text-red-700 text-sm overflow-hidden"
            >
              <AlertCircle className="w-5 h-5 shrink-0 text-red-500" />
              <div>
                <p className="font-semibold">Authentication Error</p>
                <p className="text-xs text-red-600/90 mt-0.5 leading-relaxed">{error}</p>
              </div>
            </motion.div>
          )}

          {success && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 mb-5 flex gap-3 text-emerald-800 text-sm overflow-hidden"
            >
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-500" />
              <div>
                <p className="font-semibold">Success</p>
                <p className="text-xs text-emerald-700/90 mt-0.5 leading-relaxed">{success}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Form */}
        <form onSubmit={handleEmailAuth} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200/80 rounded-2xl py-3.5 pl-11 pr-4 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/10 focus:border-orange-500 text-sm transition-all"
              />
            </div>
          </div>

          {mode !== 'magic' && (
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Password</label>
                {mode === 'signin' && (
                  <button 
                    type="button"
                    onClick={() => switchMode('magic')}
                    className="text-xs text-orange-600 hover:underline font-semibold"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200/80 rounded-2xl py-3.5 pl-11 pr-4 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/10 focus:border-orange-500 text-sm transition-all"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-orange-400 text-white rounded-2xl py-3.5 px-4 font-bold text-sm shadow-xl shadow-orange-500/10 hover:shadow-orange-500/20 active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <span>{mode === 'signin' ? 'Sign In to Account' : mode === 'signup' ? 'Create Account' : 'Send Magic Link'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Separator */}
        <div className="relative my-7">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-100"></div>
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-3 text-slate-400 font-semibold tracking-wider">Or continue with</span>
          </div>
        </div>

        {/* OAuth Buttons */}
        <button
          type="button"
          onClick={handleOAuthLogin}
          disabled={loading}
          className="w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-2xl py-3.5 px-4 font-bold text-sm transition-all flex items-center justify-center gap-3 active:scale-[0.99] cursor-pointer"
        >
          <svg className="w-4.5 h-4.5" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <span className="text-slate-800 font-semibold text-xs py-0.5">Authorize using Google</span>
        </button>

        {/* Manual Redirect link for nested browser environments if needed */}
        <div className="mt-8 text-center">
          {!manual ? (
            <button
              onClick={() => setManual(true)}
              className="text-xs text-slate-400 hover:text-slate-600 underline font-medium transition"
            >
              Paste authentication redirect link manually
            </button>
          ) : (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="flex flex-col gap-2 p-4 bg-slate-50 rounded-2xl border border-slate-100"
            >
              <p className="text-[11px] text-slate-500 font-medium text-left leading-relaxed">
                If the automated redirect gets blocked in the preview frames, paste the returned URL from your address/email link here:
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="https://...#access_token=..."
                  value={manualLink}
                  onChange={(e) => setManualLink(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-xs text-slate-700 focus:outline-none focus:border-slate-400"
                />
                <button
                  onClick={() => {
                    if (manualLink.trim()) {
                      window.location.href = manualLink.trim();
                    }
                  }}
                  className="bg-slate-900 hover:bg-slate-800 text-white rounded-xl px-4 py-2 text-xs font-bold transition-all shrink-0 cursor-pointer"
                >
                  Confirm
                </button>
              </div>
              <button
                type="button"
                onClick={() => setManual(false)}
                className="text-slate-400 hover:text-slate-500 text-[10px] mt-1 hover:underline"
              >
                Hide manual redirect
              </button>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

