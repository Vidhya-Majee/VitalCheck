import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, User, Target, Bell, Save, CheckCircle2, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axiosInstance';
import TopNav from '../components/TopNav';
import PageBackground from '../components/PageBackground';
import NumberField from '../components/NumberField';
import SelectField from '../components/SelectField';
import { AGE_BRACKET_OPTIONS, SEX_OPTIONS } from '../constants/screeningOptions';

const REMINDER_OPTIONS = [
  { value: 'off', label: 'Off — No reminder banners' },
  { value: 'weekly', label: 'Weekly check-up reminder' },
  { value: 'monthly', label: 'Monthly check-up reminder' },
];

function Profile() {
  const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
  const [name, setName] = useState(storedUser.name || '');
  const [profile, setProfile] = useState({
    ageBracket: storedUser.profile?.ageBracket ?? 5,
    sex: storedUser.profile?.sex ?? 1,
    heightCm: storedUser.profile?.heightCm ?? 170,
    weightKg: storedUser.profile?.weightKg ?? 70,
    targetBmi: storedUser.profile?.targetBmi ?? 23,
    weeklyExerciseGoal: storedUser.profile?.weeklyExerciseGoal ?? 150,
    reminderFrequency: storedUser.profile?.reminderFrequency ?? 'monthly',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    document.title = 'VitalCheck — Profile & Goals';
    const fetchProfile = async () => {
      try {
        const res = await api.get('/auth/profile');
        if (res.data?.user) {
          setName(res.data.user.name || '');
          setProfile((prev) => ({ ...prev, ...(res.data.user.profile || {}) }));
          localStorage.setItem('user', JSON.stringify(res.data.user));
        }
      } catch {
        // use localStorage cache
      }
    };
    fetchProfile();
  }, []);

  const currentBmi =
    profile.heightCm > 0 && profile.weightKg > 0
      ? (profile.weightKg / ((profile.heightCm / 100) ** 2)).toFixed(1)
      : '—';

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put('/auth/profile', { name, profile });
      localStorage.setItem('user', JSON.stringify(res.data.user));
      toast.success('Profile & health goals saved!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not update profile');
    } finally {
      setSaving(false);
    }
  };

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

        <div className="bg-white rounded-3xl shadow-sm border border-vital-ink/5 overflow-hidden">
          <div className="bg-gradient-to-br from-vital-deep to-teal-900 px-7 py-6">
            <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center mb-3">
              <User className="text-vital-teal" size={22} />
            </div>
            <h1 className="font-display text-2xl font-semibold text-white">Profile & Health Goals</h1>
            <p className="font-body text-white/65 text-sm mt-1">
              Save your baseline vitals once to pre-fill screenings automatically.
            </p>
          </div>

          <form onSubmit={handleSave} className="p-7 space-y-8">
            <div>
              <p className="font-body text-xs font-semibold uppercase tracking-wide text-vital-ink/40 mb-4 flex items-center gap-2">
                <User size={14} /> Baseline Information
              </p>
              <div className="grid sm:grid-cols-2 gap-5">
                <div className="sm:col-span-2">
                  <label className="block font-body text-sm font-medium text-vital-ink/70 mb-2">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full px-4 py-3 rounded-xl border border-vital-ink/10 bg-white font-body text-vital-ink shadow-sm
                               focus:outline-none focus:ring-2 focus:ring-vital-teal/40 focus:border-vital-teal transition-all"
                  />
                </div>
                <SelectField
                  label="Age Bracket"
                  name="ageBracket"
                  value={profile.ageBracket}
                  onChange={(e) => setProfile({ ...profile, ageBracket: Number(e.target.value) })}
                  options={AGE_BRACKET_OPTIONS}
                />
                <SelectField
                  label="Sex"
                  name="sex"
                  value={profile.sex}
                  onChange={(e) => setProfile({ ...profile, sex: Number(e.target.value) })}
                  options={SEX_OPTIONS}
                />
                <NumberField
                  label="Height (cm)"
                  name="heightCm"
                  value={profile.heightCm}
                  onChange={(e) => setProfile({ ...profile, heightCm: Number(e.target.value) })}
                  min={80}
                  max={250}
                />
                <NumberField
                  label="Weight (kg)"
                  name="weightKg"
                  value={profile.weightKg}
                  onChange={(e) => setProfile({ ...profile, weightKg: Number(e.target.value) })}
                  min={20}
                  max={300}
                />
              </div>
              <div className="mt-4 rounded-xl px-4 py-3 flex items-center justify-between" style={{ backgroundColor: 'var(--surface2)' }}>
                <span className="font-body text-xs text-vital-ink/60">Auto-calculated baseline BMI:</span>
                <span className="font-mono text-sm font-semibold text-vital-teal">{currentBmi}</span>
              </div>
            </div>

            <div>
              <p className="font-body text-xs font-semibold uppercase tracking-wide text-vital-ink/40 mb-4 flex items-center gap-2">
                <Target size={14} /> Personal Targets & Reminders
              </p>
              <div className="grid sm:grid-cols-2 gap-5">
                <NumberField
                  label="Target BMI"
                  name="targetBmi"
                  value={profile.targetBmi}
                  onChange={(e) => setProfile({ ...profile, targetBmi: Number(e.target.value) })}
                  min={15}
                  max={45}
                  hint="Recommended healthy range: 18.5 – 24.9"
                />
                <NumberField
                  label="Weekly Exercise Goal (mins)"
                  name="weeklyExerciseGoal"
                  value={profile.weeklyExerciseGoal}
                  onChange={(e) => setProfile({ ...profile, weeklyExerciseGoal: Number(e.target.value) })}
                  min={0}
                  max={1000}
                  hint="WHO guideline: 150+ mins/week"
                />
                <div className="sm:col-span-2">
                  <SelectField
                    label="Check-Up Reminder Cadence"
                    name="reminderFrequency"
                    value={profile.reminderFrequency}
                    onChange={(e) => setProfile({ ...profile, reminderFrequency: e.target.value })}
                    options={REMINDER_OPTIONS}
                    icon={Bell}
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 bg-vital-deep text-white font-body font-medium py-3.5 rounded-xl
                         shadow-lg shadow-vital-deep/20 hover:bg-vital-deep/90 active:scale-[0.98] transition-all disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={18} />
                  Save Profile & Goals
                </>
              )}
            </button>

            <p className="font-body text-xs text-vital-ink/40 flex items-center justify-center gap-1.5">
              <CheckCircle2 size={13} className="text-vital-teal" />
              New screenings automatically load your saved Age, Sex, and BMI.
            </p>
          </form>
        </div>
      </div>
    </PageBackground>
  );
}

export default Profile;
