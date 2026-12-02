import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Activity, ArrowLeft, Weight, Droplet, Cigarette, Dumbbell, HeartPulse, CalendarClock, Loader2, Sparkles, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axiosInstance';
import YesNoToggle from '../components/YesNoToggle';
import NumberField from '../components/NumberField';
import SelectField from '../components/SelectField';
import BmiCalculator from '../components/BmiCalculator';
import RiskSummary from '../components/RiskSummary';
import PageBackground from '../components/PageBackground';
import { useSlowLoading } from '../hooks/useSlowLoading';
import {
  DEFAULT_SHARED_FIELDS,
  SAMPLE_HEALTHY,
  SAMPLE_HIGH_RISK,
  GEN_HEALTH_OPTIONS,
  AGE_BRACKET_OPTIONS,
  SEX_OPTIONS,
  EDUCATION_OPTIONS,
  INCOME_OPTIONS,
} from '../constants/screeningOptions';

const INITIAL_FORM = {
  ...DEFAULT_SHARED_FIELDS,
  HeartDiseaseorAttack: 0,
};

function HealthForm() {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const slowServer = useSlowLoading(loading);

  const [formData, setFormData] = useState(INITIAL_FORM);

  useEffect(() => {
    document.title = 'VitalCheck — Diabetes Risk Check';
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: Number(value) });
  };

  const applySample = (preset, label) => {
    setFormData({ ...preset, HeartDiseaseorAttack: label === 'High-Risk' ? 1 : 0 });
    toast.success(`${label} sample loaded`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (step < 3) {
      setStep(step + 1);
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/health/submit', {
        diseaseType: 'diabetes',
        inputData: formData,
      });
      navigate('/result', { state: { result: res.data.result, inputData: formData, diseaseType: 'diabetes' } });
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const factors = [
    { label: 'High Blood Pressure', active: formData.HighBP === 1 },
    { label: 'High Cholesterol', active: formData.HighChol === 1 },
    { label: 'Smoker', active: formData.Smoker === 1 },
    { label: 'Not Physically Active', active: formData.PhysActivity === 0 },
    { label: 'BMI 30+ (Obese range)', active: formData.BMI >= 30 },
    { label: 'General Health rated Poor', active: formData.GenHlth >= 4 },
  ];

  return (
    <PageBackground>
      <div className="py-10 px-4">
        <div className="max-w-4xl mx-auto">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-vital-ink/50 hover:text-vital-ink font-body text-sm mb-6 transition-colors"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </Link>

          <div className="grid lg:grid-cols-[1fr_320px] gap-6 items-start">
            <div className="bg-white rounded-2xl shadow-sm border border-vital-ink/5 overflow-hidden">
              <div className="bg-gradient-to-br from-vital-teal to-vital-teal/70 px-7 py-6">
                <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center mb-3">
                  <Activity className="text-white" size={22} />
                </div>
                <h2 className="font-display text-2xl font-semibold text-white">
                  Diabetes Risk Check
                </h2>
                <p className="font-body text-white/70 text-sm mt-1">
                  Answer a few questions for an instant AI-powered estimate
                </p>
              </div>

              {/* Stepper */}
              <div className="px-7 py-4 border-b border-vital-ink/5">
                <div className="flex items-center justify-between mb-3">
                  {['Body & Vitals', 'Lifestyle', 'Medical History'].map((label, i) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setStep(i + 1)}
                      className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity"
                    >
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold
                        ${step > i + 1 ? 'bg-vital-teal text-white' : step === i + 1 ? 'bg-vital-deep text-white' : 'bg-vital-ink/10 text-vital-ink/40'}`}
                      >
                        {step > i + 1 ? '✓' : i + 1}
                      </div>
                      <span
                        className={`font-body text-xs hidden sm:inline ${step === i + 1 ? 'text-vital-ink font-semibold' : 'text-vital-ink/40'}`}
                      >
                        {label}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="w-full bg-vital-ink/5 rounded-full h-1.5">
                  <div className="bg-vital-teal h-1.5 rounded-full transition-all duration-500" style={{ width: `${(step / 3) * 100}%` }} />
                </div>
              </div>

              {/* 1-Click Sample Profiles */}
              <div className="px-7 py-3 border-b border-vital-ink/5 flex flex-wrap items-center justify-between gap-2" style={{ backgroundColor: 'var(--surface2)' }}>
                <span className="inline-flex items-center gap-1.5 font-body text-xs text-vital-ink/50">
                  <Sparkles size={13} className="text-vital-teal" />
                  Quick fill sample:
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => applySample(SAMPLE_HEALTHY, 'Healthy')}
                    className="px-2.5 py-1 rounded-lg font-body text-xs font-medium bg-vital-teal/12 text-vital-teal hover:bg-vital-teal/20 transition-colors"
                  >
                    Healthy Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => applySample(SAMPLE_HIGH_RISK, 'High-Risk')}
                    className="px-2.5 py-1 rounded-lg font-body text-xs font-medium bg-vital-coral/12 text-vital-coral hover:bg-vital-coral/20 transition-colors"
                  >
                    High-Risk Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData(INITIAL_FORM)}
                    title="Reset form"
                    className="p-1.5 rounded-lg text-vital-ink/40 hover:text-vital-ink hover:bg-vital-ink/5 transition-colors"
                  >
                    <RotateCcw size={13} />
                  </button>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="p-7 space-y-8">
                {/* Step 1: Body & Vitals */}
                {step === 1 && (
                  <div>
                    <p className="font-body text-xs font-semibold uppercase tracking-wide text-vital-ink/40 mb-4">
                      Body & Vitals
                    </p>
                    <div className="space-y-5">
                      <div>
                        <NumberField
                          label="BMI (Body Mass Index)"
                          name="BMI"
                          value={formData.BMI}
                          onChange={handleChange}
                          min={12}
                          max={80}
                          icon={Weight}
                          hint="18.5–24.9 is normal, 25–29.9 overweight, 30+ obese"
                        />
                        <BmiCalculator
                          accent="teal"
                          onApply={(bmi) => setFormData((prev) => ({ ...prev, BMI: bmi }))}
                        />
                      </div>
                      <SelectField
                        label="General Health"
                        name="GenHlth"
                        value={formData.GenHlth}
                        onChange={handleChange}
                        options={GEN_HEALTH_OPTIONS}
                        icon={HeartPulse}
                        hint="How would you rate your overall health?"
                      />
                      <SelectField
                        label="Age Bracket"
                        name="Age"
                        value={formData.Age}
                        onChange={handleChange}
                        options={AGE_BRACKET_OPTIONS}
                        icon={CalendarClock}
                      />
                    </div>
                  </div>
                )}

                {/* Step 2: Lifestyle */}
                {step === 2 && (
                  <div>
                    <p className="font-body text-xs font-semibold uppercase tracking-wide text-vital-ink/40 mb-4">
                      Lifestyle
                    </p>
                    <div className="grid sm:grid-cols-2 gap-5">
                      <YesNoToggle label="Smoker?" name="Smoker" value={formData.Smoker} onChange={handleChange} icon={Cigarette} />
                      <YesNoToggle label="Physically Active?" name="PhysActivity" value={formData.PhysActivity} onChange={handleChange} icon={Dumbbell} />
                      <YesNoToggle label="Eat Fruits Daily?" name="Fruits" value={formData.Fruits} onChange={handleChange} />
                      <YesNoToggle label="Eat Veggies Daily?" name="Veggies" value={formData.Veggies} onChange={handleChange} />
                      <YesNoToggle label="Heavy Alcohol Consumption?" name="HvyAlcoholConsump" value={formData.HvyAlcoholConsump} onChange={handleChange} />
                    </div>
                  </div>
                )}

                {/* Step 3: Medical History */}
                {step === 3 && (
                  <div>
                    <p className="font-body text-xs font-semibold uppercase tracking-wide text-vital-ink/40 mb-4">
                      Medical History
                    </p>
                    <div className="grid sm:grid-cols-2 gap-5">
                      <YesNoToggle label="High Blood Pressure?" name="HighBP" value={formData.HighBP} onChange={handleChange} icon={Droplet} />
                      <YesNoToggle label="High Cholesterol?" name="HighChol" value={formData.HighChol} onChange={handleChange} icon={Droplet} />
                      <YesNoToggle label="Cholesterol Check (past 5 yrs)?" name="CholCheck" value={formData.CholCheck} onChange={handleChange} />
                      <YesNoToggle label="Had a Stroke?" name="Stroke" value={formData.Stroke} onChange={handleChange} />
                      <YesNoToggle label="Heart Disease or Attack?" name="HeartDiseaseorAttack" value={formData.HeartDiseaseorAttack} onChange={handleChange} icon={HeartPulse} />
                      <YesNoToggle label="Difficulty Walking?" name="DiffWalk" value={formData.DiffWalk} onChange={handleChange} />
                      <YesNoToggle label="Any Healthcare Coverage?" name="AnyHealthcare" value={formData.AnyHealthcare} onChange={handleChange} />
                      <YesNoToggle label="Cost Barrier to Doctor?" name="NoDocbcCost" value={formData.NoDocbcCost} onChange={handleChange} />
                    </div>
                    <div className="space-y-5 mt-5">
                      <NumberField label="Mental Health (bad days/month)" name="MentHlth" value={formData.MentHlth} onChange={handleChange} min={0} max={30} hint="0–30 days in the past month" />
                      <NumberField label="Physical Health (bad days/month)" name="PhysHlth" value={formData.PhysHlth} onChange={handleChange} min={0} max={30} hint="0–30 days in the past month" />
                      <SelectField label="Sex" name="Sex" value={formData.Sex} onChange={handleChange} options={SEX_OPTIONS} />
                      <SelectField label="Education Level" name="Education" value={formData.Education} onChange={handleChange} options={EDUCATION_OPTIONS} />
                      <SelectField label="Household Income" name="Income" value={formData.Income} onChange={handleChange} options={INCOME_OPTIONS} />
                    </div>
                  </div>
                )}

                {error && (
                  <div className="bg-vital-red/10 border border-vital-red/20 rounded-xl px-4 py-3">
                    <p className="font-body text-sm text-vital-red">{error}</p>
                  </div>
                )}

                {/* Navigation buttons */}
                <div className="space-y-2">
                  <div className="flex gap-3">
                    {step > 1 && (
                      <button
                        type="button"
                        onClick={() => setStep(step - 1)}
                        className="flex-1 py-3.5 rounded-xl font-body font-medium border-2 border-vital-ink/10 text-vital-ink/60 hover:border-vital-ink/20 transition-all"
                      >
                        Back
                      </button>
                    )}
                    {step < 3 ? (
                      <button
                        key="next-btn"
                        type="button"
                        onClick={() => setStep(step + 1)}
                        className="flex-1 py-3.5 rounded-xl font-body font-medium bg-vital-teal text-white shadow-lg shadow-vital-teal/25 hover:bg-vital-teal/90 transition-all"
                      >
                        Next
                      </button>
                    ) : (
                      <button
                        key="submit-btn"
                        type="submit"
                        disabled={loading}
                        className="flex-1 flex items-center justify-center gap-2 bg-vital-teal text-white font-body font-medium py-3.5 rounded-xl
                                   shadow-lg shadow-vital-teal/25 hover:bg-vital-teal/90 hover:shadow-xl
                                   active:scale-[0.98] transition-all duration-200
                                   disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        {loading ? (
                          <>
                            <Loader2 size={18} className="animate-spin" />
                            Analyzing your data...
                          </>
                        ) : (
                          'Check My Risk'
                        )}
                      </button>
                    )}
                  </div>
                  {slowServer && (
                    <p className="font-body text-xs text-center text-vital-ink/50">
                      Waking up the AI server (free hosting takes ~30s on first request)…
                    </p>
                  )}
                </div>
              </form>
            </div>

            <RiskSummary factors={factors} color="teal" />
          </div>
        </div>
      </div>
    </PageBackground>
  );
}

export default HealthForm;
