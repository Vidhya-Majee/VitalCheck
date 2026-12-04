import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  Cpu,
  ShieldCheck,
  Activity,
  Heart,
  TrendingUp,
  Download,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';
import PulseLine from '../components/PulseLine';
import PageBackground from '../components/PageBackground';

const steps = [
  {
    num: '01',
    icon: ClipboardList,
    title: 'Fill Your Health Form',
    desc: 'Answer simple questions about your lifestyle, BMI, and medical history.',
    color: 'text-vital-teal',
    bg: 'bg-vital-teal/10',
  },
  {
    num: '02',
    icon: Cpu,
    title: 'AI Analyzes Your Data',
    desc: 'Our trained ML model processes your inputs in milliseconds.',
    color: 'text-vital-coral',
    bg: 'bg-vital-coral/10',
  },
  {
    num: '03',
    icon: ShieldCheck,
    title: 'Get Your Risk Score',
    desc: 'Receive a clear probability score with actionable health insights.',
    color: 'text-vital-teal',
    bg: 'bg-vital-teal/10',
  },
];

const features = [
  {
    icon: Activity,
    title: 'Diabetes Screening',
    desc: 'Assess your diabetes risk using 21 clinical indicators',
    color: 'text-vital-teal',
    bg: 'bg-vital-teal/10',
  },
  {
    icon: Heart,
    title: 'Heart & Stroke Check',
    desc: 'Evaluate cardiovascular and stroke risk with clinical indicators',
    color: 'text-vital-coral',
    bg: 'bg-vital-coral/10',
  },
  {
    icon: TrendingUp,
    title: 'Track Over Time',
    desc: 'Monitor how your risk changes with every check',
    color: 'text-vital-teal',
    bg: 'bg-vital-teal/10',
  },
  {
    icon: Download,
    title: 'PDF Reports',
    desc: 'Download professional health reports to share with your doctor',
    color: 'text-vital-coral',
    bg: 'bg-vital-coral/10',
  },
];

function Landing() {
  useEffect(() => {
    document.title = 'VitalCheck — AI Health Risk Screening';
  }, []);

  const scrollToHowItWorks = () => {
    document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen" style={{ scrollBehavior: 'smooth' }}>
      {/* ═══════ NAVBAR ═══════ */}
      <nav className="fixed top-0 inset-x-0 z-50 bg-vital-deep/80 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
          <Link to="/" className="font-display text-2xl font-semibold text-white tracking-tight">
            Vital<span className="text-vital-coral">Check</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="font-body text-sm font-medium text-white/80 hover:text-white
                         px-4 py-2 rounded-xl transition-colors"
            >
              Login
            </Link>
            <Link
              to="/signup"
              className="font-body text-sm font-medium text-vital-deep bg-vital-teal
                         px-5 py-2 rounded-xl shadow-lg shadow-vital-teal/20
                         hover:bg-vital-teal/90 active:scale-[0.97] transition-all"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </nav>

      {/* ═══════ HERO SECTION ═══════ */}
      <section className="relative bg-vital-deep overflow-hidden pt-32 pb-24 lg:pt-44 lg:pb-32">
        {/* Radial gradient overlays (same as Login) */}
        <div
          className="absolute inset-0 opacity-40"
          style={{
            background:
              'radial-gradient(circle at 30% 20%, #2DD4B4 0%, transparent 50%), radial-gradient(circle at 80% 80%, #FF6B5E 0%, transparent 50%)',
          }}
        />
        {/* Dot pattern overlay */}
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center animate-fade-up">
          <h1 className="font-display text-3xl md:text-5xl font-semibold text-white leading-tight mb-6">
            Know your risk.<br />Before it knows you.
          </h1>
          <p className="font-body text-white/60 text-lg md:text-xl max-w-2xl mx-auto mb-10">
            AI-powered screening for diabetes, heart disease, and stroke. Instant results, backed by
            real clinical data.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 font-body font-medium text-vital-deep
                         bg-vital-teal px-8 py-3.5 rounded-xl shadow-lg shadow-vital-teal/25
                         hover:bg-vital-teal/90 hover:shadow-xl hover:shadow-vital-teal/30
                         active:scale-[0.97] transition-all"
            >
              Get Started Free
              <ArrowRight size={18} />
            </Link>
            <button
              onClick={scrollToHowItWorks}
              className="inline-flex items-center gap-2 font-body font-medium text-white/80
                         border border-white/20 px-8 py-3.5 rounded-xl
                         hover:bg-white/10 hover:text-white active:scale-[0.97] transition-all"
            >
              Learn More
              <ChevronRight size={18} />
            </button>
          </div>

          <PulseLine glow color="#2DD4B4" className="h-16 w-full max-w-lg mx-auto" />
        </div>
      </section>

      {/* ═══════ HOW IT WORKS ═══════ */}
      <section id="how-it-works" className="bg-vital-bg py-20 lg:py-28">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16 animate-fade-up">
            <p className="font-mono text-xs uppercase tracking-widest text-vital-teal mb-3">
              Simple 3-step process
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-vital-ink">
              How It Works
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Connecting lines (desktop only) */}
            <div className="hidden md:block absolute top-16 left-[calc(16.67%+40px)] right-[calc(16.67%+40px)] h-px bg-vital-teal/20" />

            {steps.map((step, i) => (
              <div
                key={step.num}
                className="relative bg-white rounded-2xl border border-vital-ink/5 p-8 shadow-sm
                           hover:shadow-xl hover:border-vital-teal/20 transition-all duration-300
                           animate-fade-up"
                style={{ animationDelay: `${i * 0.15}s` }}
              >
                {/* Number badge */}
                <div className="flex items-center gap-3 mb-5">
                  <span
                    className="font-mono text-xs font-bold text-white bg-vital-deep
                               w-8 h-8 rounded-lg flex items-center justify-center"
                  >
                    {step.num}
                  </span>
                  <div className={`${step.bg} rounded-lg p-2`}>
                    <step.icon size={20} className={step.color} />
                  </div>
                </div>
                <h3 className="font-display text-lg font-semibold text-vital-ink mb-2">
                  {step.title}
                </h3>
                <p className="font-body text-vital-ink/50 text-sm leading-relaxed">
                  {step.desc}
                </p>

                {/* Arrow connector on mobile */}
                {i < steps.length - 1 && (
                  <div className="md:hidden flex justify-center mt-6 text-vital-teal/30">
                    <ChevronRight size={24} className="rotate-90" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════ FEATURE HIGHLIGHTS ═══════ */}
      <PageBackground>
        <section className="py-20 lg:py-28">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-16 animate-fade-up">
              <p className="font-mono text-xs uppercase tracking-widest text-vital-coral mb-3">
                Built for your health
              </p>
              <h2 className="font-display text-3xl md:text-4xl font-semibold text-vital-ink">
                Why VitalCheck?
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
              {features.map((feat, i) => (
                <div
                  key={feat.title}
                  className="bg-white rounded-2xl border border-vital-ink/5 p-7 shadow-sm
                             hover:shadow-xl hover:border-vital-teal/20 transition-all duration-300
                             animate-fade-up"
                  style={{ animationDelay: `${i * 0.1}s` }}
                >
                  <div className={`${feat.bg} rounded-xl w-12 h-12 flex items-center justify-center mb-5`}>
                    <feat.icon size={22} className={feat.color} />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-vital-ink mb-2">
                    {feat.title}
                  </h3>
                  <p className="font-body text-vital-ink/50 text-sm leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </PageBackground>

      {/* ═══════ CTA BANNER ═══════ */}
      <section className="relative bg-vital-deep overflow-hidden py-20 lg:py-24">
        <div
          className="absolute inset-0 opacity-40"
          style={{
            background:
              'radial-gradient(circle at 30% 20%, #2DD4B4 0%, transparent 50%), radial-gradient(circle at 80% 80%, #FF6B5E 0%, transparent 50%)',
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        <div className="relative z-10 max-w-3xl mx-auto px-6 text-center animate-fade-up">
          <h2 className="font-display text-3xl md:text-4xl font-semibold text-white mb-6">
            Start your free health screening today
          </h2>
          <Link
            to="/signup"
            className="inline-flex items-center gap-2 font-body font-medium text-white
                       bg-vital-coral px-8 py-3.5 rounded-xl shadow-lg shadow-vital-coral/25
                       hover:bg-vital-coral/90 hover:shadow-xl hover:shadow-vital-coral/30
                       active:scale-[0.97] transition-all mb-10"
          >
            Sign Up Now
            <ArrowRight size={18} />
          </Link>
          <PulseLine glow color="#FF6B5E" className="h-14 w-full max-w-md mx-auto mt-6" />
        </div>
      </section>

      {/* ═══════ FOOTER ═══════ */}
      <footer className="bg-vital-deep border-t border-white/10 py-10">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <p className="font-display text-xl font-semibold text-white tracking-tight mb-3">
            Vital<span className="text-vital-coral">Check</span>
          </p>
          <p className="font-body text-white/40 text-sm mb-2">
            Not a medical diagnosis. Always consult a qualified doctor.
          </p>
          <p className="font-body text-white/30 text-xs">
            Made with ❤️ for better health
          </p>
        </div>
      </footer>
    </div>
  );
}

export default Landing;
