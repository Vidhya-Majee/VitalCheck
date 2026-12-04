import { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Activity,
  Heart,
  Brain,
  Inbox,
  TrendingUp,
  Trash2,
  Download,
  GitCompare,
  X,
  ChevronRight,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import api from '../api/axiosInstance';
import { useLanguage } from '../context/LanguageContext';
import TopNav from '../components/TopNav';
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

const DISEASE_STYLE = {
  diabetes: { label: 'Diabetes', Icon: Activity, iconColor: 'text-vital-teal', bg: 'bg-vital-teal/10' },
  heart: { label: 'Heart', Icon: Heart, iconColor: 'text-vital-coral', bg: 'bg-vital-coral/10' },
  stroke: { label: 'Stroke', Icon: Brain, iconColor: 'text-violet-500', bg: 'bg-violet-500/10' },
};

function History() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [compareMode, setCompareMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const navigate = useNavigate();
  const { t } = useLanguage();

  useEffect(() => {
    document.title = 'VitalCheck — Health History';
    const fetchHistory = async () => {
      try {
        const res = await api.get('/health/history');
        setRecords(res.data.history || []);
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

  const filteredRecords = useMemo(() => {
    const base = filter === 'all' ? records : records.filter((r) => r.diseaseType === filter);
    return [...base].sort((a, b) => {
      if (sortBy === 'highest') return b.probability - a.probability;
      if (sortBy === 'lowest') return a.probability - b.probability;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }, [records, filter, sortBy]);

  const chartData = useMemo(() => {
    const sorted = [...records].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    return sorted.map((r, i) => {
      const sameDayPrior = sorted.filter(
        (x, j) =>
          new Date(x.createdAt).toLocaleDateString() === new Date(r.createdAt).toLocaleDateString() &&
          j < i
      ).length;
      const label =
        new Date(r.createdAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short' }) +
        (sameDayPrior > 0 ? ` (${i + 1})` : '');
      const pct = parseFloat((r.probability * 100).toFixed(1));
      return {
        date: label,
        Diabetes: r.diseaseType === 'diabetes' ? pct : undefined,
        Heart: r.diseaseType === 'heart' ? pct : undefined,
        Stroke: r.diseaseType === 'stroke' ? pct : undefined,
      };
    });
  }, [records]);

  const hasDiabetes = records.some((r) => r.diseaseType === 'diabetes');
  const hasHeart = records.some((r) => r.diseaseType === 'heart');
  const hasStroke = records.some((r) => r.diseaseType === 'stroke');

  const handleOpenRecord = (r) => {
    if (compareMode) {
      setSelectedIds((prev) => {
        if (prev.includes(r._id)) return prev.filter((id) => id !== r._id);
        if (prev.length >= 2) return [prev[1], r._id];
        return [...prev, r._id];
      });
      return;
    }

    navigate('/result', {
      state: {
        result: {
          prediction: r.prediction,
          probability: r.probability,
          category: r.category,
          featureImportance: r.featureImportance || [],
          baselineRisk: r.baselineRisk ?? null,
        },
        inputData: r.inputData,
        diseaseType: r.diseaseType,
        createdAt: r.createdAt,
      },
    });
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    try {
      await api.delete(`/health/${id}`);
      setRecords((prev) => prev.filter((r) => r._id !== id));
      setSelectedIds((prev) => prev.filter((sid) => sid !== id));
      toast.success('Check deleted');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not delete check');
    }
  };

  const handleExportCsv = () => {
    if (!filteredRecords.length) return;
    const headers = ['Date', 'Condition', 'Category', 'Probability (%)', 'BMI', 'Smoker', 'HighBP', 'HighChol', 'PhysActivity'];
    const rows = filteredRecords.map((r) => [
      new Date(r.createdAt).toISOString().split('T')[0],
      r.diseaseType,
      r.category,
      (r.probability * 100).toFixed(1),
      r.inputData?.BMI ?? '',
      r.inputData?.Smoker ?? '',
      r.inputData?.HighBP ?? '',
      r.inputData?.HighChol ?? '',
      r.inputData?.PhysActivity ?? '',
    ]);
    const csv = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `VitalCheck-History-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV exported!');
  };

  const comparedPair = useMemo(() => {
    if (selectedIds.length !== 2) return null;
    const [a, b] = selectedIds.map((id) => records.find((r) => r._id === id)).filter(Boolean);
    if (!a || !b) return null;
    return [a, b].sort((x, y) => new Date(x.createdAt) - new Date(y.createdAt));
  }, [selectedIds, records]);

  return (
    <PageBackground>
      <TopNav />
      <div className="max-w-3xl mx-auto px-4 py-8">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-vital-ink/50 hover:text-vital-ink font-body text-sm mb-6 transition-colors"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>

        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl font-semibold text-vital-ink mb-1">{t.history.title}</h2>
            <p className="font-body text-sm text-vital-ink/50">{t.history.subtitle}</p>
          </div>

          {!loading && records.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setCompareMode((prev) => !prev);
                  setSelectedIds([]);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-body text-xs font-medium border transition-all ${
                  compareMode
                    ? 'bg-vital-deep text-white border-vital-deep'
                    : 'bg-white text-vital-ink border-vital-ink/10 hover:border-vital-ink/20'
                }`}
              >
                <GitCompare size={14} />
                {compareMode ? 'Exit Compare' : t.history.compare}
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-body text-xs font-medium
                           bg-white text-vital-ink border border-vital-ink/10 hover:border-vital-ink/20 transition-all"
              >
                <Download size={14} />
                {t.history.exportCsv}
              </button>
            </div>
          )}
        </div>

        {/* Loading skeletons */}
        {loading && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-vital-ink/5 p-6 h-64 animate-pulse" />
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white rounded-2xl border border-vital-ink/5 p-5 h-20 animate-pulse" />
            ))}
          </div>
        )}

        {error && (
          <div className="bg-vital-red/10 border border-vital-red/20 rounded-xl px-4 py-3 mb-6">
            <p className="font-body text-sm text-vital-red">{error}</p>
          </div>
        )}

        {!loading && !error && records.length === 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-vital-ink/5 p-12 text-center">
            <div className="w-14 h-14 rounded-full bg-vital-ink/5 flex items-center justify-center mx-auto mb-4">
              <Inbox className="text-vital-ink/30" size={26} />
            </div>
            <p className="font-body text-vital-ink/60 mb-4">No records yet</p>
            <Link
              to="/dashboard"
              className="inline-block bg-vital-deep text-white font-body font-medium text-sm px-5 py-2.5 rounded-xl hover:bg-vital-deep/90 transition-all"
            >
              Go check your risk
            </Link>
          </div>
        )}

        {!loading && !error && records.length > 0 && (
          <>
            {/* Trend Chart Card */}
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
                      <stop offset="5%" stopColor="#2DD4B4" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#2DD4B4" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gradHeart" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#E1483D" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#E1483D" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gradStroke" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'rgba(14,30,29,0.4)' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'rgba(14,30,29,0.4)' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '12px' }} />

                  {hasDiabetes && (
                    <Area type="monotone" dataKey="Diabetes" stroke="#2DD4B4" strokeWidth={2.5} fill="url(#gradDiabetes)" dot={{ fill: '#2DD4B4', r: 4, strokeWidth: 0 }} connectNulls />
                  )}
                  {hasHeart && (
                    <Area type="monotone" dataKey="Heart" stroke="#E1483D" strokeWidth={2.5} fill="url(#gradHeart)" dot={{ fill: '#E1483D', r: 4, strokeWidth: 0 }} connectNulls />
                  )}
                  {hasStroke && (
                    <Area type="monotone" dataKey="Stroke" stroke="#8B5CF6" strokeWidth={2.5} fill="url(#gradStroke)" dot={{ fill: '#8B5CF6', r: 4, strokeWidth: 0 }} connectNulls />
                  )}
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Compare mode prompt / side-by-side result */}
            {compareMode && (
              <div className="bg-white rounded-2xl border border-vital-teal/30 shadow-sm p-5 mb-6">
                <div className="flex items-center justify-between mb-3">
                  <p className="font-body text-sm font-semibold text-vital-ink">
                    {comparedPair
                      ? 'Side-by-Side Comparison'
                      : `Select 2 checks below to compare (${selectedIds.length}/2 selected)`}
                  </p>
                  {comparedPair && (
                    <button
                      type="button"
                      onClick={() => setSelectedIds([])}
                      className="text-vital-ink/40 hover:text-vital-ink"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>

                {comparedPair && (() => {
                  const [older, newer] = comparedPair;
                  const oldPct = older.probability * 100;
                  const newPct = newer.probability * 100;
                  const diff = (newPct - oldPct).toFixed(1);
                  const improved = newPct <= oldPct;
                  const bmiDiff = (newer.inputData?.BMI ?? 0) - (older.inputData?.BMI ?? 0);
                  return (
                    <div className="grid sm:grid-cols-3 gap-3 pt-2">
                      <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--surface2)' }}>
                        <p className="font-mono text-[11px] text-vital-ink/50">Earlier ({new Date(older.createdAt).toLocaleDateString()})</p>
                        <p className="font-body text-xs font-semibold capitalize text-vital-ink mt-1">{older.diseaseType}</p>
                        <p className="font-mono text-2xl font-bold text-vital-ink mt-1">{oldPct.toFixed(1)}%</p>
                        <p className="font-body text-xs text-vital-ink/50">BMI: {older.inputData?.BMI ?? '—'}</p>
                      </div>
                      <div className="rounded-xl p-4 flex flex-col justify-center items-center text-center" style={{ backgroundColor: 'var(--surface2)' }}>
                        <span className={`font-mono text-lg font-bold ${improved ? 'text-vital-teal' : 'text-vital-red'}`}>
                          {diff > 0 ? `+${diff}%` : `${diff}%`}
                        </span>
                        <span className="font-body text-xs text-vital-ink/60 mt-1">
                          {improved ? 'Risk Improved' : 'Risk Increased'}
                        </span>
                        <span className="font-mono text-[11px] text-vital-ink/40 mt-1">
                          BMI: {bmiDiff > 0 ? `+${bmiDiff}` : bmiDiff}
                        </span>
                      </div>
                      <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--surface2)' }}>
                        <p className="font-mono text-[11px] text-vital-ink/50">Later ({new Date(newer.createdAt).toLocaleDateString()})</p>
                        <p className="font-body text-xs font-semibold capitalize text-vital-ink mt-1">{newer.diseaseType}</p>
                        <p className="font-mono text-2xl font-bold text-vital-ink mt-1">{newPct.toFixed(1)}%</p>
                        <p className="font-body text-xs text-vital-ink/50">BMI: {newer.inputData?.BMI ?? '—'}</p>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* Filter & Sort controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex flex-wrap gap-1.5">
                {['all', 'diabetes', 'heart', 'stroke'].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilter(tab)}
                    className={`px-3.5 py-1.5 rounded-xl font-body text-xs font-medium capitalize transition-all ${
                      filter === tab
                        ? 'bg-vital-deep text-white'
                        : 'bg-white text-vital-ink/60 border border-vital-ink/10 hover:text-vital-ink'
                    }`}
                  >
                    {t.history[tab]}
                  </button>
                ))}
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-vital-ink/10 bg-white font-body text-xs text-vital-ink"
              >
                <option value="newest">Newest first</option>
                <option value="highest">Highest risk</option>
                <option value="lowest">Lowest risk</option>
              </select>
            </div>

            <p className="font-body text-xs text-vital-ink/40 uppercase tracking-wide mb-3">
              Checks ({filteredRecords.length})
            </p>

            <div className="space-y-3">
              {filteredRecords.map((r) => {
                const style = DISEASE_STYLE[r.diseaseType] || DISEASE_STYLE.diabetes;
                const Icon = style.Icon;
                const isSelected = selectedIds.includes(r._id);
                const isHighRisk = r.category === 'High Risk';

                return (
                  <div
                    key={r._id}
                    onClick={() => handleOpenRecord(r)}
                    className={`bg-white rounded-2xl shadow-sm border p-5 flex items-center justify-between gap-3 cursor-pointer
                               hover:shadow-md transition-all ${
                                 isSelected ? 'border-vital-teal ring-2 ring-vital-teal/30' : 'border-vital-ink/5'
                               }`}
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${style.bg}`}>
                        <Icon className={style.iconColor} size={20} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-body text-sm font-medium text-vital-ink capitalize truncate">
                          {style.label} Check
                        </p>
                        <p className="font-body text-xs text-vital-ink/40">
                          {new Date(r.createdAt).toLocaleDateString('en-US', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                          {r.inputData?.BMI ? ` • BMI ${r.inputData.BMI}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <p
                          className={`font-body text-sm font-semibold ${
                            isHighRisk
                              ? 'text-vital-red'
                              : r.category === 'Moderate Risk'
                              ? 'text-amber-500'
                              : 'text-vital-teal'
                          }`}
                        >
                          {r.category}
                        </p>
                        <p className="font-mono text-xs text-vital-ink/40">{(r.probability * 100).toFixed(1)}%</p>
                      </div>

                      {!compareMode && (
                        <button
                          type="button"
                          onClick={(e) => handleDelete(e, r._id)}
                          title="Delete check"
                          className="p-2 rounded-lg text-vital-ink/30 hover:text-vital-red hover:bg-vital-red/10 transition-colors"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                      {!compareMode && <ChevronRight size={16} className="text-vital-ink/25" />}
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
