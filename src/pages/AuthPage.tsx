import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, QrCode, ShieldCheck, Sparkles } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Button, Card, Input } from '@/components/ui/Primitives';

export function AuthPage() {
  const {
    isSupabaseConfigured,
    enterDemoMode,
    signIn,
    signUp,
    signInWithGoogle,
    resetPassword,
  } = useApp();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  const handleDemo = () => {
    enterDemoMode();
    navigate('/dashboard');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);

    if (mode === 'login') {
      const res = await signIn(email, password);
      if (res.error) setError(res.error);
      else navigate('/dashboard');
    } else if (mode === 'signup') {
      if (!fullName.trim()) {
        setError('Please enter your full name.');
        setLoading(false);
        return;
      }
      const res = await signUp(email, password, fullName);
      if (res.error) setError(res.error);
      else navigate('/profile');
    } else {
      const res = await resetPassword(email);
      if (res.error) setError(res.error);
      else setInfo('Password reset link sent to your email.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center mb-6">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/25 mb-4">
          <QrCode className="w-6 h-6" />
        </div>
        <h1 className="font-display font-extrabold text-3xl text-slate-900 tracking-tight">
          Founder Connect
        </h1>
        <p className="mt-1.5 text-sm font-medium text-slate-500">
          Scan. Connect. Collaborate.
        </p>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md space-y-4">
        {/* Interactive Demo Callout */}
        <Card className="p-5 border-indigo-200 bg-indigo-50/60">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <h2 className="text-sm font-semibold text-slate-900">
                Try the Interactive MVP Demo
              </h2>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Explore QR scanning, two-way connection requests, private notes, and{' '}
                <strong>Chennai Startup Summit 2026</strong> with sample founders—no setup needed.
              </p>
              <Button onClick={handleDemo} className="mt-3 w-full" size="md">
                Launch Interactive Demo
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </Card>

        <Card className="p-6 sm:p-8">
          {!isSupabaseConfigured && (
            <div className="mb-5 p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-800">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              <div>
                <strong>Supabase not configured:</strong> Add{' '}
                <code className="bg-amber-100 px-1 rounded">VITE_SUPABASE_URL</code> and{' '}
                <code className="bg-amber-100 px-1 rounded">VITE_SUPABASE_ANON_KEY</code> to{' '}
                <code className="bg-amber-100 px-1 rounded">.env</code> for live auth &amp; PostgreSQL.
              </div>
            </div>
          )}

          <div className="flex gap-2 p-1 bg-slate-100 rounded-xl mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                mode === 'login' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError('');
              }}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                mode === 'signup' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Full Name
                </label>
                <Input
                  type="text"
                  required
                  placeholder="Arjun Sundaram"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Email Address
              </label>
              <Input
                type="email"
                required
                placeholder="you@startup.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-medium text-slate-700">
                    Password
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => setMode('forgot')}
                      className="text-xs text-indigo-600 hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <Input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            )}

            {error && (
              <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg p-2.5">
                {error}
              </p>
            )}
            {info && (
              <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-2.5">
                {info}
              </p>
            )}

            <Button type="submit" disabled={loading} className="w-full">
              {mode === 'login'
                ? 'Sign In'
                : mode === 'signup'
                ? 'Create Account'
                : 'Send Reset Link'}
            </Button>
          </form>

          {mode !== 'forgot' && (
            <>
              <div className="relative my-5">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-white px-2 text-slate-400">or continue with</span>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={async () => {
                  const res = await signInWithGoogle();
                  if (res.error) setError(res.error);
                }}
              >
                <ShieldCheck className="w-4 h-4 text-indigo-600" />
                Continue with Google
              </Button>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
