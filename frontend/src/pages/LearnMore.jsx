import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Activity,
  Heart,
  ShieldCheck,
  Lock,
  Sparkles,
  Sliders,
  BarChart3,
  FileText,
  Stethoscope,
  ChevronDown,
  CheckCircle2,
  ClipboardList,
  Cpu,
  TrendingUp,
} from 'lucide-react';
import PageBackground from '../components/PageBackground';
import PulseLine from '../components/PulseLine';

const FAQS = [
  {
    q: 'Is VitalCheck a medical diagnosis?',
    a: 'No. VitalCheck is a preventive risk-screening and educational tool designed to highlight potential risk indicators early. Always consult a qualified doctor for clinical diagnosis or treatment.',
  },
  {
    q: 'What health indicators does the assessment use?',
    a: 'Each screening evaluates 21 clinical and lifestyle indicators inspired by public health survey standards—including BMI, blood pressure, cholesterol, physical activity, smoking history, diet, general health, and age bracket.',
  },
  {
    q: 'How does "What Influenced Your Score" work?',
    a: 'For every prediction, the model calculates per-patient feature contributions based on your exact answers, showing which habits are protecting you and which factors are raising your risk.',
  },
  {
    q: 'Can I test VitalCheck without creating an account?',
    a: 'Yes! On the Login page, click "Try Guest Demo (1-Click)" to explore a pre-loaded dashboard, trend history, and run live screenings immediately.',
  },
  {
    q: 'Is my health information private?',
    a: 'Yes. Passwords are hashed before storage, sessions are protected with signed JWT tokens, and your screening history is accessible only to your account.',
  },
];

const INDICATOR_GROUPS = [
  {
    title: 'Body & Vitals',
    Icon: Stethoscope,
    accent: 'text-vital-teal',
    bg: 'bg-vital-teal/10',
    items: ['Body Mass Index (BMI) + Calculator', 'Overall General Health Rating', 'Age Bracket & Sex'],
  },
  {
    title: 'Lifestyle Habits',
    Icon: Activity,
    accent: 'text-vital-coral',
    bg: 'bg-vital-coral/10',
    items: ['Physical Activity Status', 'Smoking & Heavy Alcohol Use', 'Daily Fruit & Vegetable Intake'],
  },
  {
    title: 'Medical History',
    Icon: Heart,
    accent: 'text-vital-teal',
    bg: 'bg-vital-teal/10',
    items: ['High Blood Pressure & Cholesterol', 'Prior Stroke or Heart History', 'Recent Physical & Mental Health Days'],
  },
  {
    title: 'Access & Context',
    Icon: ClipboardList,
    accent: 'text-vital-coral',
    bg: 'bg-vital-coral/10',
    items: ['Healthcare Coverage Access', 'Difficulty Walking Mobility Check', 'Education & Household Context'],
  },
];

function LearnMore() {
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title = 'VitalCheck — How It Works & Clinical Overview';
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen">
      {/* ═══════ TOP NAVBAR ═══════ */}
      <nav className="sticky top-0 z-50 bg-vital-deep/90 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-6 py-4">
          <Link to="/" className="font-display text-2xl font-semibold text-white tracking-tight">
            Vital<span className="text-vital-coral">Check</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 font-body text-sm text-white/70 hover:text-white px-3 py-2 transition-colors"
            >
              <ArrowLeft size={14} />
              Home
            </Link>
            <Link
              to="/login"
              className="font-body text-sm font-medium text-white/85 hover:text-white px-4 py-2 rounded-xl transition-colors"
            >
              Login
            </Link>
            <Link
              to="/signup"
              className="font-body text-sm font-medium text-vital-deep bg-vital-teal px-5 py-2 rounded-xl
                         shadow-lg shadow-vital-teal/20 hover:bg-vital-teal/90 transition-all"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* ═══════ HERO BANNER ═══════ */}
      <section className="relative bg-vital-deep overflow-hidden py-16 lg:py-24">
        <div
          className="absolute inset-0 opacity-35"
          style={{
            background:
              'radial-gradient(circle at 20% 25%, #2DD4B4 0%, transparent 48%), radial-gradient(circle at 85% 75%, #FF6B5E 0%, transparent 48%)',
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center animate-fade-up">
          <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-vital-teal bg-white/10 border border-white/15 px-4 py-1.5 rounded-full mb-5">
            <Sparkles size={13} />
            Clinical Intelligence Overview
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-white leading-tight mb-5">
            Transparent, Actionable<br />Preventive Health Screening
          </h1>
          <p className="font-body text-white/65 text-base sm:text-lg max-w-2xl mx-auto mb-8 leading-relaxed">
            VitalCheck turns everyday lifestyle and clinical indicators into clear risk probabilities,
            per-patient factor breakdowns, and interactive lifestyle simulations.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-mono text-white/80 mb-10">
            <span className="bg-white/10 border border-white/10 px-4 py-1.5 rounded-full">21 Health Indicators</span>
            <span className="bg-white/10 border border-white/10 px-4 py-1.5 rounded-full">Diabetes & Heart Disease</span>
            <span className="bg-white/10 border border-white/10 px-4 py-1.5 rounded-full">Per-Patient Insights</span>
            <span className="bg-white/10 border border-white/10 px-4 py-1.5 rounded-full">Private & Encrypted</span>
          </div>

          <PulseLine glow color="#2DD4B4" className="h-12 w-full max-w-md mx-auto" />
        </div>
      </section>

      <PageBackground>
        {/* ═══════ 3-STAGE PIPELINE ═══════ */}
        <section className="py-16 lg:py-20">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <p className="font-mono text-xs uppercase tracking-widest text-vital-teal mb-2">End-to-End Flow</p>
              <h2 className="font-display text-3xl font-semibold text-vital-ink mb-3">
                From Questionnaire to Clinical Insight
              </h2>
              <p className="font-body text-sm text-vital-ink/55">
                Designed to be simple enough for anyone to complete in under two minutes, while giving rich feedback.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {[
                {
                  num: '01',
                  Icon: ClipboardList,
                  color: 'text-vital-teal',
                  bg: 'bg-vital-teal/10',
                  title: 'Guided 3-Step Intake',
                  body: 'Structured across Body & Vitals, Lifestyle, and Medical History with readable dropdowns and a built-in BMI calculator.',
                },
                {
                  num: '02',
                  Icon: Cpu,
                  color: 'text-vital-coral',
                  bg: 'bg-vital-coral/10',
                  title: 'Probability & Tier Scoring',
                  body: 'Your inputs are normalized and evaluated to produce a continuous probability score mapped across Low, Moderate, and High zones.',
                },
                {
                  num: '03',
                  Icon: TrendingUp,
                  color: 'text-vital-teal',
                  bg: 'bg-vital-teal/10',
                  title: 'Explainability & Action Plan',
                  body: 'See which factors raised or protected your score, simulate "What-If" changes, track trends, and download a PDF report.',
                },
              ].map((step) => (
                <div key={step.num} className="bg-white rounded-3xl border border-vital-ink/5 p-7 shadow-sm">
                  <div className="flex items-center justify-between mb-5">
                    <div className={`w-11 h-11 rounded-xl ${step.bg} flex items-center justify-center`}>
                      <step.Icon className={step.color} size={22} />
                    </div>
                    <span className="font-mono text-xs font-bold text-vital-ink/30">STEP {step.num}</span>
                  </div>
                  <h3 className="font-display text-xl font-semibold text-vital-ink mb-2">{step.title}</h3>
                  <p className="font-body text-sm text-vital-ink/55 leading-relaxed">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══════ 21 INDICATORS BREAKDOWN ═══════ */}
        <section className="py-12 lg:py-16">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <p className="font-mono text-xs uppercase tracking-widest text-vital-coral mb-2">What We Evaluate</p>
              <h2 className="font-display text-3xl font-semibold text-vital-ink mb-3">
                Four Domains of Preventive Risk
              </h2>
              <p className="font-body text-sm text-vital-ink/55">
                Both Diabetes and Heart Disease screenings look at the full picture—never just a single number.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {INDICATOR_GROUPS.map((group) => (
                <div key={group.title} className="bg-white rounded-2xl border border-vital-ink/5 p-6 shadow-sm">
                  <div className={`w-10 h-10 rounded-xl ${group.bg} flex items-center justify-center mb-4`}>
                    <group.Icon className={group.accent} size={20} />
                  </div>
                  <h3 className="font-display text-base font-semibold text-vital-ink mb-3">{group.title}</h3>
                  <ul className="space-y-2">
                    {group.items.map((item) => (
                      <li key={item} className="flex items-start gap-2 font-body text-xs text-vital-ink/60">
                        <CheckCircle2 size={14} className={`${group.accent} shrink-0 mt-0.5`} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══════ PLATFORM CAPABILITIES ═══════ */}
        <section className="py-12 lg:py-16">
          <div className="max-w-6xl mx-auto px-6">
            <div className="bg-white rounded-3xl border border-vital-ink/5 shadow-sm p-8 lg:p-10">
              <div className="grid lg:grid-cols-2 gap-10 items-center">
                <div>
                  <p className="font-mono text-xs uppercase tracking-widest text-vital-teal mb-2">Built-In Tools</p>
                  <h2 className="font-display text-3xl font-semibold text-vital-ink mb-4">
                    More Than a Score — Tools to Act On It
                  </h2>
                  <p className="font-body text-sm text-vital-ink/55 leading-relaxed mb-6">
                    Knowing a number isn't enough. VitalCheck gives you clear visual context, side-by-side history
                    tracking, and interactive tools to see how small daily improvements change your outlook.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Link
                      to="/signup"
                      className="inline-flex items-center gap-2 bg-vital-deep text-white font-body text-sm font-medium
                                 px-5 py-3 rounded-xl hover:bg-vital-deep/90 transition-all"
                    >
                      Create Free Account
                      <ArrowRight size={16} />
                    </Link>
                    <Link
                      to="/login"
                      className="inline-flex items-center gap-2 border border-vital-ink/15 text-vital-ink font-body text-sm font-medium
                                 px-5 py-3 rounded-xl hover:bg-vital-ink/5 transition-all"
                    >
                      Try Guest Demo
                    </Link>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  {[
                    {
                      Icon: BarChart3,
                      title: 'Per-Patient Attribution',
                      desc: 'See which exact habits are protective vs. raising your risk.',
                    },
                    {
                      Icon: Sliders,
                      title: '"What-If" Simulator',
                      desc: 'Preview how quitting smoking or lowering BMI affects your score.',
                    },
                    {
                      Icon: FileText,
                      title: 'Doctor-Ready PDF',
                      desc: 'Export a clean summary card to bring to your next appointment.',
                    },
                    {
                      Icon: Lock,
                      title: 'Private by Design',
                      desc: 'Encrypted credentials, JWT sessions, and full history control.',
                    },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="rounded-2xl p-4 border border-vital-ink/5"
                      style={{ backgroundColor: 'var(--surface2)' }}
                    >
                      <item.Icon size={18} className="text-vital-teal mb-2.5" />
                      <p className="font-body text-sm font-semibold text-vital-ink mb-1">{item.title}</p>
                      <p className="font-body text-xs text-vital-ink/55 leading-relaxed">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════ FAQ ACCORDION ═══════ */}
        <section className="py-12 lg:py-20">
          <div className="max-w-3xl mx-auto px-6">
            <div className="text-center mb-10">
              <p className="font-mono text-xs uppercase tracking-widest text-vital-teal mb-2">Common Questions</p>
              <h2 className="font-display text-3xl font-semibold text-vital-ink">Frequently Asked Questions</h2>
            </div>

            <div className="space-y-3">
              {FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={faq.q} className="bg-white rounded-2xl border border-vital-ink/5 shadow-sm overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="w-full px-6 py-4 text-left flex items-center justify-between gap-4"
                    >
                      <span className="font-body text-sm font-semibold text-vital-ink">{faq.q}</span>
                      <ChevronDown
                        size={18}
                        className={`text-vital-ink/40 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 pt-0">
                        <p className="font-body text-sm text-vital-ink/60 leading-relaxed">{faq.a}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </PageBackground>

      {/* ═══════ FOOTER ═══════ */}
      <footer className="bg-vital-deep border-t border-white/10 py-10">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div>
            <p className="font-display text-xl font-semibold text-white tracking-tight">
              Vital<span className="text-vital-coral">Check</span>
            </p>
            <p className="font-body text-white/45 text-xs mt-1">
              Not a medical diagnosis. Always consult a qualified doctor.
            </p>
          </div>
          <div className="flex items-center gap-4 font-body text-xs text-white/65">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <Link to="/login" className="hover:text-white transition-colors">Login</Link>
            <Link to="/signup" className="hover:text-white transition-colors">Sign Up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LearnMore;
