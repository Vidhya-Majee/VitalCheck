import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, Activity, Heart, TrendingUp, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axiosInstance';
import PulseLine from '../components/PulseLine';
import { useSlowLoading } from '../hooks/useSlowLoading';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const slowServer = useSlowLoading(loading || demoLoading);
  const navigate = useNavigate();

  const handleDemoLogin = async () => {
    setError('');
    setDemoLoading(true);
    try {
      const existingGuestId = localStorage.getItem('vitalcheck_guest_id');
      const res = await api.post('/auth/demo', existingGuestId ? { guestId: existingGuestId } : {});
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      if (res.data.user?.id) {
        localStorage.setItem('vitalcheck_guest_id', res.data.user.id);
      }
      toast.success(
        (res.data.user?.guestChecksUsed || 0) >= 1
          ? 'Welcome back! Guest demo check already used — sign up for unlimited checks.'
          : 'Signed in as Guest! You have 1 free screening ✨'
      );
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.error || 'Could not start demo session';
      setError(msg);
      toast.error(msg);
    } finally {
      setDemoLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      toast.success('Welcome back! 👋');
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.error || 'Something went wrong';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* LEFT — Brand panel (desktop only) */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-vital-deep overflow-hidden flex-col justify-between p-12">
        <div className="absolute inset-0 opacity-40"
             style={{
               background: 'radial-gradient(circle at 30% 20%, #2DD4B4 0%, transparent 50%), radial-gradient(circle at 80% 80%, #FF6B5E 0%, transparent 50%)',
             }} />
        <div className="absolute inset-0 opacity-[0.07]"
             style={{
               backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
               backgroundSize: '24px 24px',
             }} />

        <div className="relative z-10">
          <h1 className="font-display text-3xl font-semibold text-white tracking-tight">
            Vital<span className="text-vital-coral">Check</span>
          </h1>
        </div>

        <div className="relative z-10">
          <h2 className="font-display text-5xl font-semibold text-white leading-tight mb-4">
            Know your risk.<br />Before it knows you.
          </h2>
          <p className="font-body text-white/60 text-lg max-w-md mb-10">
            AI-driven screening for diabetes and heart disease, trained on real clinical health data.
          </p>

          <PulseLine glow color="#FF6B5E" className="h-16 w-full max-w-md" />

          <div className="flex gap-4 mt-10">
            <div className="animate-float bg-white/10 backdrop-blur-md border border-white/10 rounded-xl px-5 py-4"
                 style={{ animationDelay: '0s' }}>
              <div className="flex items-center gap-2 text-vital-teal mb-1">
                <Activity size={16} />
                <span className="font-mono text-xs uppercase tracking-wide">Diabetes</span>
              </div>
              <p className="font-display text-2xl text-white font-semibold">Screen</p>
            </div>
            <div className="animate-float bg-white/10 backdrop-blur-md border border-white/10 rounded-xl px-5 py-4"
                 style={{ animationDelay: '1.3s' }}>
              <div className="flex items-center gap-2 text-vital-coral mb-1">
                <Heart size={16} />
                <span className="font-mono text-xs uppercase tracking-wide">Heart</span>
              </div>
              <p className="font-display text-2xl text-white font-semibold">Screen</p>
            </div>
            <div className="animate-float bg-white/10 backdrop-blur-md border border-white/10 rounded-xl px-5 py-4"
                 style={{ animationDelay: '0.6s' }}>
              <div className="flex items-center gap-2 text-white/70 mb-1">
                <TrendingUp size={16} />
                <span className="font-mono text-xs uppercase tracking-wide">Trends</span>
              </div>
              <p className="font-display text-2xl text-white font-semibold">Track</p>
            </div>
          </div>
        </div>

        <p className="relative z-10 font-body text-white/40 text-xs">
          Not a medical diagnosis. Always consult a doctor.
        </p>
      </div>

      {/* RIGHT — Form panel */}
      <div className="flex-1 flex items-center justify-center bg-vital-bg px-6 py-12">
        <div className="w-full max-w-md animate-fade-up">

          {/* Mobile header band (replaces desktop panel on small screens) */}
          <div className="lg:hidden mb-8 -mx-6 -mt-12 px-6 pt-10 pb-8 relative overflow-hidden bg-vital-deep">
            <div className="absolute inset-0 opacity-40"
                 style={{
                   background: 'radial-gradient(circle at 30% 20%, #2DD4B4 0%, transparent 50%), radial-gradient(circle at 80% 80%, #FF6B5E 0%, transparent 50%)',
                 }} />
            <div className="relative z-10 text-center">
              <h1 className="font-display text-3xl font-semibold text-white tracking-tight">
                Vital<span className="text-vital-coral">Check</span>
              </h1>
              <p className="font-body text-white/60 text-sm mt-1 mb-4">
                AI-driven health risk screening
              </p>
              <PulseLine glow color="#FF6B5E" className="h-10 w-40 mx-auto" />
            </div>
          </div>

          <h2 className="font-display text-3xl font-semibold text-vital-ink mb-2">
            Welcome back
          </h2>
          <p className="font-body text-vital-ink/50 mb-8">
            Sign in to check your health risk
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block font-body text-sm font-medium text-vital-ink/70 mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-vital-ink/30" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-vital-ink/10 bg-white
                             font-body text-vital-ink placeholder:text-vital-ink/30 shadow-sm
                             focus:outline-none focus:ring-2 focus:ring-vital-teal/40 focus:border-vital-teal
                             transition-all"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div>
              <label className="block font-body text-sm font-medium text-vital-ink/70 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-vital-ink/30" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-vital-ink/10 bg-white
                             font-body text-vital-ink placeholder:text-vital-ink/30 shadow-sm
                             focus:outline-none focus:ring-2 focus:ring-vital-teal/40 focus:border-vital-teal
                             transition-all"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {error && (
              <div className="bg-vital-red/10 border border-vital-red/20 rounded-xl px-4 py-3">
                <p className="font-body text-sm text-vital-red">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || demoLoading}
              className="w-full bg-vital-deep text-white font-body font-medium py-3.5 rounded-xl
                         shadow-lg shadow-vital-deep/20
                         hover:bg-vital-deep/90 hover:shadow-xl hover:shadow-vital-deep/30
                         active:scale-[0.98] transition-all duration-200
                         disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>

            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={loading || demoLoading}
              className="w-full flex items-center justify-center gap-2 border-2 border-vital-teal/35 text-vital-deep
                         font-body font-medium py-3 rounded-xl hover:bg-vital-teal/10 active:scale-[0.98]
                         transition-all disabled:opacity-60"
            >
              <Sparkles size={16} className="text-vital-teal" />
              {demoLoading ? 'Starting Demo...' : 'Try Guest Demo (1 Free Check)'}
            </button>
            {slowServer && (
              <p className="font-body text-xs text-center text-vital-ink/50">
                Waking up the server (free hosting takes ~30s on first request)…
              </p>
            )}
          </form>

          <p className="text-center font-body text-sm text-vital-ink/60 mt-8">
            Don't have an account?{' '}
            <Link to="/signup" className="text-vital-teal font-medium hover:underline">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;