import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Activity, Heart, Brain, History as HistoryIcon, ArrowRight, Database, Zap, Bell, SlidersHorizontal } from 'lucide-react';
import api from '../api/axiosInstance';
import { useLanguage } from '../context/LanguageContext';
import TopNav from '../components/TopNav';
import PulseLine from '../components/PulseLine';
import PageBackground from '../components/PageBackground';

function Dashboard() {
  const { t } = useLanguage();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const initials = (user?.name || 'U').trim().charAt(0).toUpperCase();
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [reminderDue, setReminderDue] = useState(false);

  useEffect(() => {
    document.title = 'VitalCheck — Dashboard';
    const fetchStats = async () => {
      try {
        const res = await api.get('/health/history');
        const history = res.data.history || [];
        if (history.length > 0) {
          const latestDiabetes = history.find((r) => r.diseaseType === 'diabetes');
          const latestHeart = history.find((r) => r.diseaseType === 'heart');
          const latestStroke = history.find((r) => r.diseaseType === 'stroke');
          setStats({
            total: history.length,
            latestDiabetes: latestDiabetes ? (latestDiabetes.probability * 100).toFixed(1) : null,
            latestDiabetesCategory: latestDiabetes?.category,
            latestHeart: latestHeart ? (latestHeart.probability * 100).toFixed(1) : null,
            latestHeartCategory: latestHeart?.category,
            latestStroke: latestStroke ? (latestStroke.probability * 100).toFixed(1) : null,
            latestStrokeCategory: latestStroke?.category,
          });

          const freq = user?.profile?.reminderFrequency || 'monthly';
          if (freq !== 'off') {
            const daysSince = (Date.now() - new Date(history[0].createdAt).getTime()) / 86400000;
            if ((freq === 'weekly' && daysSince >= 7) || (freq === 'monthly' && daysSince >= 30)) {
              setReminderDue(true);
            }
          }
        }
      } catch {
        // stats are optional
      } finally {
        setStatsLoading(false);
      }
    };
    fetchStats();
  }, []);

  const riskColorClass = (cat, defaultColor) => {
    if (cat === 'High Risk') return 'text-vital-red';
    if (cat === 'Moderate Risk') return 'text-amber-500';
    return defaultColor;
  };

  return (
    <PageBackground>
      <TopNav />

      {/* Top hero banner */}
      <div className="bg-vital-deep relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-40"
          style={{
            background:
              'radial-gradient(circle at 20% 30%, #2DD4B4 0%, transparent 50%), radial-gradient(circle at 90% 70%, #FF6B5E 0%, transparent 50%)',
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        <div className="relative z-10 max-w-5xl mx-auto px-6 py-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className="w-12 h-12 rounded-full bg-gradient-to-br from-vital-teal to-vital-coral
                         flex items-center justify-center font-display text-lg font-semibold text-white
                         shadow-lg shadow-black/20 ring-2 ring-white/20"
            >
              {initials}
            </div>
            <div>
              <h1 className="font-display text-xl font-semibold text-white tracking-tight">
                {t.dashboard.welcome}, {user?.name?.split(' ')[0] || 'there'}
              </h1>
              <p className="font-body text-white/55 text-sm">{t.dashboard.overview}</p>
            </div>
          </div>

          <Link
            to="/profile"
            className="inline-flex items-center gap-2 text-white/80 hover:text-white font-body text-xs
                       bg-white/10 hover:bg-white/20 px-3.5 py-2 rounded-lg border border-white/10 transition-all"
          >
            <SlidersHorizontal size={14} />
            Profile & Goals
          </Link>
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-6 pb-8 flex flex-wrap gap-3">
          <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/10 rounded-full px-4 py-1.5">
            <Zap size={13} className="text-vital-teal" />
            <span className="font-mono text-xs text-white/80">Instant AI Predictions</span>
          </div>
          <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/10 rounded-full px-4 py-1.5">
            <Database size={13} className="text-vital-coral" />
            <span className="font-mono text-xs text-white/80">Trained on Real Clinical Data</span>
          </div>
        </div>

        <PulseLine color="#FF6B5E" className="h-8 w-full opacity-50 relative z-10" />
      </div>

      {/* Main content */}
      <div className="max-w-5xl mx-auto px-6 py-10">
        {reminderDue && (
          <div className="mb-6 bg-amber-500/10 border border-amber-500/25 rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Bell size={18} className="text-amber-500 shrink-0" />
              <p className="font-body text-sm text-vital-ink">
                Time for your periodic VitalCheck screening! Stay on top of your health trends.
              </p>
            </div>
            <Link to="/profile" className="font-body text-xs font-medium text-amber-600 hover:underline">
              Reminder settings
            </Link>
          </div>
        )}

        {/* Loading skeletons */}
        {statsLoading && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="bg-white rounded-2xl border border-vital-ink/5 shadow-sm p-5 animate-pulse">
                <div className="h-8 w-16 bg-vital-ink/10 rounded-lg mx-auto mb-2" />
                <div className="h-3 w-20 bg-vital-ink/5 rounded mx-auto" />
              </div>
            ))}
          </div>
        )}

        {/* Stats bar */}
        {!statsLoading && stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            <div className="bg-white rounded-2xl border border-vital-ink/5 shadow-sm p-5 text-center">
              <p className="font-mono text-3xl font-semibold text-vital-deep">{stats.total}</p>
              <p className="font-body text-xs text-vital-ink/40 mt-1">{t.dashboard.totalChecks}</p>
            </div>
            {stats.latestDiabetes !== null && (
              <div className="bg-white rounded-2xl border border-vital-ink/5 shadow-sm p-5 text-center">
                <p className={`font-mono text-3xl font-semibold ${riskColorClass(stats.latestDiabetesCategory, 'text-vital-teal')}`}>
                  {stats.latestDiabetes}%
                </p>
                <p className="font-body text-xs text-vital-ink/40 mt-1">Last Diabetes</p>
              </div>
            )}
            {stats.latestHeart !== null && (
              <div className="bg-white rounded-2xl border border-vital-ink/5 shadow-sm p-5 text-center">
                <p className={`font-mono text-3xl font-semibold ${riskColorClass(stats.latestHeartCategory, 'text-vital-coral')}`}>
                  {stats.latestHeart}%
                </p>
                <p className="font-body text-xs text-vital-ink/40 mt-1">Last Heart</p>
              </div>
            )}
            {stats.latestStroke !== null && (
              <div className="bg-white rounded-2xl border border-vital-ink/5 shadow-sm p-5 text-center">
                <p className={`font-mono text-3xl font-semibold ${riskColorClass(stats.latestStrokeCategory, 'text-violet-500')}`}>
                  {stats.latestStroke}%
                </p>
                <p className="font-body text-xs text-vital-ink/40 mt-1">Last Stroke</p>
              </div>
            )}
          </div>
        )}

        <h2 className="font-display text-xl font-semibold text-vital-ink mb-1">{t.dashboard.question}</h2>
        <p className="font-body text-vital-ink/50 mb-8">{t.dashboard.subtitle}</p>

        <div className="grid md:grid-cols-3 gap-5 mb-8">
          <Link
            to="/check"
            className="group relative bg-white rounded-2xl p-6 shadow-sm border border-vital-ink/5
                       hover:shadow-2xl hover:shadow-vital-teal/15 hover:-translate-y-1.5 hover:border-vital-teal/30
                       transition-all duration-300 overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-vital-teal to-vital-teal/30" />
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-vital-teal to-vital-teal/70
                            flex items-center justify-center shadow-md shadow-vital-teal/30 mb-5">
              <Activity className="text-white" size={22} />
            </div>
            <h3 className="font-display text-lg font-semibold text-vital-ink mb-2">Diabetes Risk Check</h3>
            <p className="font-body text-sm text-vital-ink/50 mb-5 leading-relaxed">
              Estimate your diabetes risk using BMI, blood pressure, lifestyle, and more.
            </p>
            <div className="flex items-center gap-1.5 text-vital-teal font-body text-sm font-medium">
              {t.dashboard.startCheck}
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          <Link
            to="/check-heart"
            className="group relative bg-white rounded-2xl p-6 shadow-sm border border-vital-ink/5
                       hover:shadow-2xl hover:shadow-vital-coral/15 hover:-translate-y-1.5 hover:border-vital-coral/30
                       transition-all duration-300 overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-vital-coral to-vital-coral/30" />
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-vital-coral to-vital-coral/70
                            flex items-center justify-center shadow-md shadow-vital-coral/30 mb-5">
              <Heart className="text-white" size={22} />
            </div>
            <h3 className="font-display text-lg font-semibold text-vital-ink mb-2">Heart Disease Check</h3>
            <p className="font-body text-sm text-vital-ink/50 mb-5 leading-relaxed">
              Estimate cardiovascular risk using cholesterol, smoking history, and more.
            </p>
            <div className="flex items-center gap-1.5 text-vital-coral font-body text-sm font-medium">
              {t.dashboard.startCheck}
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          <Link
            to="/check-stroke"
            className="group relative bg-white rounded-2xl p-6 shadow-sm border border-vital-ink/5
                       hover:shadow-2xl hover:shadow-violet-500/15 hover:-translate-y-1.5 hover:border-violet-500/30
                       transition-all duration-300 overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-600 to-indigo-400" />
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600
                            flex items-center justify-center shadow-md shadow-violet-600/30 mb-5">
              <Brain className="text-white" size={22} />
            </div>
            <h3 className="font-display text-lg font-semibold text-vital-ink mb-2">Stroke Risk Check</h3>
            <p className="font-body text-sm text-vital-ink/50 mb-5 leading-relaxed">
              Evaluate cerebrovascular stroke risk from blood pressure, age, and clinical markers.
            </p>
            <div className="flex items-center gap-1.5 text-violet-500 font-body text-sm font-medium">
              {t.dashboard.startCheck}
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>

        <Link
          to="/history"
          className="group flex items-center justify-between bg-white rounded-2xl p-6 shadow-sm border border-vital-ink/5
                     hover:shadow-lg hover:border-vital-deep/20 transition-all duration-300"
        >
          <div className="flex items-center gap-4">
            <div className="bg-vital-deep/5 w-12 h-12 rounded-xl flex items-center justify-center group-hover:bg-vital-deep/10 transition-colors">
              <HistoryIcon className="text-vital-deep" size={20} />
            </div>
            <div>
              <h3 className="font-display text-base font-semibold text-vital-ink">{t.dashboard.viewHistory}</h3>
              <p className="font-body text-sm text-vital-ink/50">{t.dashboard.historySub}</p>
            </div>
          </div>
          <ArrowRight size={18} className="text-vital-ink/30 group-hover:translate-x-1 group-hover:text-vital-deep transition-all" />
        </Link>
      </div>
    </PageBackground>
  );
}

export default Dashboard;
