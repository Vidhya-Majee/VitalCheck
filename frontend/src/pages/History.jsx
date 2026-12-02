import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Activity, Heart, Inbox, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import api from '../api/axiosInstance';
import PageBackground from '../components/PageBackground';

/* ── Custom Recharts tooltip ── */
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-vital-ink/10 rounded-xl px-4 py-3 shadow-lg">
      <p className="font-body text-xs text-vital-ink/50 mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.name} className="font-mono text-sm font-semibold" style={{ color: p.color }}>
          {p.name}: {p.value.toFixed(1)}%
        </p>
      ))}
    </div>
  );
};

function History() {
  const [records, setRecords]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const navigate                = useNavigate();

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get('/health/history');
        setRecords(res.data.history);
      } catch (err) {
        const msg = err.response?.data?.error || 'Failed to load history';
        setError(msg);
        toast.error(msg, { id: 'history-error' });
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  /* ── Build chart data ── */
  const buildChartData = () => {
    // Sort oldest → newest
    const sorted = [...records].sort(
      (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
    );

    // Give every record its own X slot so both lines always render
    // We accumulate the latest known value for each type as we walk forward
    let lastDiabetes = null;
    let lastHeart    = null;

    return sorted.map((r, i) => {
      const label = new Date(r.createdAt).toLocaleDateString('en-US', {
        day: 'numeric', month: 'short',
      }) + (sorted.filter((x, j) =>
        new Date(x.createdAt).toLocaleDateString() ===
        new Date(r.createdAt).toLocaleDateString() && j < i
      ).length > 0 ? ` (${i + 1})` : '');

      const pct = parseFloat((r.probability * 100).toFixed(1));
      if (r.diseaseType === 'diabetes') lastDiabetes = pct;
      else lastHeart = pct;

      return {
        date:     label,
        Diabetes: r.diseaseType === 'diabetes' ? pct : undefined,
        Heart:    r.diseaseType === 'heart'    ? pct : undefined,
      };
    });
  };

  const chartData   = buildChartData();
  const hasDiabetes = records.some((r) => r.diseaseType === 'diabetes');
  const hasHeart    = records.some((r) => r.diseaseType === 'heart');

  return (
    <PageBackground>
      <div className="max-w-3xl mx-auto px-4 py-10">
        {/* Back */}
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-vital-ink/50 hover:text-vital-ink
                     font-body text-sm mb-6 transition-colors"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>

        <h2 className="font-display text-2xl font-semibold text-vital-ink mb-1">
          Your Health History
        </h2>
        <p className="font-body text-vital-ink/50 mb-8">
          Every risk check you've done, in one place
        </p>

        {/* ── Loading ── */}
        {loading && (
          <div className="bg-white rounded-2xl shadow-sm border border-vital-ink/5 p-10 text-center">
            <div className="w-8 h-8 border-2 border-vital-teal border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="font-body text-vital-ink/50 text-sm">Loading your history…</p>
          </div>
        )}

        {/* ── Error ── */}
        {error && (
          <div className="bg-vital-red/10 border border-vital-red/20 rounded-xl px-4 py-3 mb-6">
            <p className="font-body text-sm text-vital-red">{error}</p>
          </div>
        )}

        {/* ── Empty ── */}
        {!loading && !error && records.length === 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-vital-ink/5 p-12 text-center">
            <div className="w-14 h-14 rounded-full bg-vital-ink/5 flex items-center justify-center mx-auto mb-4">
              <Inbox className="text-vital-ink/30" size={26} />
            </div>
            <p className="font-body text-vital-ink/60 mb-4">No records yet</p>
            <Link
              to="/dashboard"
              className="inline-block bg-vital-deep text-white font-body font-medium text-sm px-5 py-2.5 rounded-xl
                         hover:bg-vital-deep/90 transition-all"
            >
              Go check your risk
            </Link>
          </div>
        )}

        {/* ── Chart + Records ── */}
        {!loading && !error && records.length > 0 && (
          <>
            {/* ── Trend Chart Card ── */}
            <div className="bg-white rounded-2xl shadow-sm border border-vital-ink/5 p-6 mb-6">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-8 h-8 rounded-lg bg-vital-teal/10 flex items-center justify-center">
                  <TrendingUp className="text-vital-teal" size={16} />
                </div>
                <div>
                  <p className="font-body text-sm font-semibold text-vital-ink">Risk Trend</p>
                  <p className="font-body text-xs text-vital-ink/40">Probability % over time</p>
                </div>
              </div>

              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gradDiabetes" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#2DD4B4" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#2DD4B4" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gradHeart" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#E1483D" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#E1483D" stopOpacity={0} />
                    </linearGradient>
                  </defs>

                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11, fill: 'rgba(14,30,29,0.4)', fontFamily: 'inherit' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 11, fill: 'rgba(14,30,29,0.4)', fontFamily: 'inherit' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `${v}%`}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend
                    wrapperStyle={{ fontSize: '12px', fontFamily: 'inherit', paddingTop: '12px' }}
                  />

                  {hasDiabetes && (
                    <Area
                      type="monotone"
                      dataKey="Diabetes"
                      stroke="#2DD4B4"
                      strokeWidth={2.5}
                      fill="url(#gradDiabetes)"
                      dot={{ fill: '#2DD4B4', r: 4, strokeWidth: 0 }}
                      activeDot={{ r: 6, strokeWidth: 0 }}
                      connectNulls
                    />
                  )}
                  {hasHeart && (
                    <Area
                      type="monotone"
                      dataKey="Heart"
                      stroke="#E1483D"
                      strokeWidth={2.5}
                      fill="url(#gradHeart)"
                      dot={{ fill: '#E1483D', r: 4, strokeWidth: 0 }}
                      activeDot={{ r: 6, strokeWidth: 0 }}
                      connectNulls
                    />
                  )}
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* ── Records list ── */}
            <p className="font-body text-xs text-vital-ink/40 uppercase tracking-wide mb-3">
              All Checks ({records.length})
            </p>
            <div className="space-y-3">
              {[...records]
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .map((r) => {
                  const isHighRisk  = r.category === 'High Risk';
                  const isDiabetes  = r.diseaseType === 'diabetes';
                  return (
                    <div
                      key={r._id}
                      className="bg-white rounded-2xl shadow-sm border border-vital-ink/5 p-5
                                 flex items-center justify-between hover:shadow-md transition-all"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0
                                        ${isDiabetes ? 'bg-vital-teal/10' : 'bg-vital-coral/10'}`}>
                          {isDiabetes
                            ? <Activity className="text-vital-teal" size={20} />
                            : <Heart    className="text-vital-coral" size={20} />
                          }
                        </div>
                        <div>
                          <p className="font-body text-sm font-medium text-vital-ink capitalize">
                            {r.diseaseType} Check
                          </p>
                          <p className="font-body text-xs text-vital-ink/40">
                            {new Date(r.createdAt).toLocaleDateString('en-US', {
                              day: 'numeric', month: 'short', year: 'numeric',
                            })}
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className={`font-body text-sm font-semibold
                                       ${isHighRisk ? 'text-vital-red' : r.category === 'Moderate Risk' ? 'text-amber-500' : 'text-vital-teal'}`}>
                          {r.category}
                        </p>
                        <p className="font-mono text-xs text-vital-ink/40">
                          {(r.probability * 100).toFixed(1)}%
                        </p>
                      </div>
                    </div>
                  );
                })}
            </div>
          </>
        )}
      </div>
    </PageBackground>
  );
}

export default History;