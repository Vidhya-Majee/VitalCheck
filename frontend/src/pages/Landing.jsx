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
  Sparkles,
  Sliders,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import PulseLine from '../components/PulseLine';
import PageBackground from '../components/PageBackground';

const steps = [
  {
    num: '01',
    icon: ClipboardList,
    title: 'Fill Your Health Form',
    desc: 'Complete a guided 3-step check with readable dropdowns and a built-in BMI calculator.',
    color: 'text-vital-teal',
    bg: 'bg-vital-teal/10',
  },
  {
    num: '02',
    icon: Cpu,
    title: 'AI Analyzes Your Data',
    desc: 'Your 21 health indicators are evaluated in milliseconds against real clinical patterns.',
    color: 'text-vital-coral',
    bg: 'bg-vital-coral/10',
  },
  {
    num: '03',
    icon: ShieldCheck,
    title: 'Act on Clear Insights',
    desc: 'Review your probability gauge, factor breakdown, What-If simulator, and PDF report.',
    color: 'text-vital-teal',
    bg: 'bg-vital-teal/10',
  },
];

const features = [
  {
    icon: Activity,
    title: 'Diabetes Screening',
    desc: 'Evaluate metabolic risk using BMI, blood pressure, lifestyle, and clinical markers.',
    color: 'text-vital-teal',
    bg: 'bg-vital-teal/10',
  },
  {
    icon: Heart,
    title: 'Heart Disease Check',
    desc: 'Screen cardiovascular risk with personalized factor insights and age benchmarks.',
    color: 'text-vital-coral',
    bg: 'bg-vital-coral/10',
  },
  {
    icon: Sliders,
    title: '"What-If" Simulator',
    desc: 'Test how quitting smoking, exercising, or lowering BMI could reduce your risk.',
    color: 'text-vital-teal',
    bg: 'bg-vital-teal/10',
  },
  {
    icon: Download,
    title: 'History & PDF Reports',
    desc: 'Compare past checks over time, export CSV data, or download a doctor-ready PDF.',
    color: 'text-vital-coral',
    bg: 'bg-vital-coral/10',
  },
];

function Landing() {
  useEffect(() => {
    document.title = 'VitalCheck — AI Health Risk Screening';
  }, []);

  return (
    <div className="min-h-screen" style={{ scrollBehavior: 'smooth' }}>
      {/* ═══════ NAVBAR ═══════ */}
      <nav className="fixed top-0 inset-x-0 z-50 bg-vital-deep/85 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-6 py-4">
          <Link to="/" className="font-display text-2xl font-semibold text-white tracking-tight">
            Vital<span className="text-vital-coral">Check</span>
          </Link>

          <div className="hidden md:flex items-center gap-6 font-body text-sm text-white/70">
            <a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a>
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <Link to="/learn-more" className="hover:text-white transition-colors">Learn More</Link>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/login"
              className="font-body text-sm font-medium text-white/85 hover:text-white px-4 py-2 rounded-xl transition-colors"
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

      {/* ═══════ SPLIT HERO SECTION ═══════ */}
      <section className="relative bg-vital-deep overflow-hidden pt-28 pb-20 lg:pt-36 lg:pb-24">
        <div
          className="absolute inset-0 opacity-40"
          style={{
            background:
              'radial-gradient(circle at 22% 20%, #2DD4B4 0%, transparent 48%), radial-gradient(circle at 82% 80%, #FF6B5E 0%, transparent 48%)',
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        <div className="relative z-10 max-w-6xl mx-auto px-6">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            {/* Left copy */}
            <div className="lg:col-span-7 text-center lg:text-left animate-fade-up">
              <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 rounded-full px-4 py-1.5 mb-6">
                <Sparkles size={13} className="text-vital-teal" />
                <span className="font-mono text-[11px] uppercase tracking-wider text-white/85">
                  AI Preventive Health Screening
                </span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-white leading-[1.1] mb-6">
                Know your risk.<br />
                <span className="text-vital-teal">Before</span> it knows you.
              </h1>

              <p className="font-body text-white/65 text-base sm:text-lg max-w-xl mx-auto lg:mx-0 mb-8 leading-relaxed">
                Instant, explainable risk screening for diabetes and heart disease—built on real
                clinical indicators with interactive "What-If" insights.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 mb-8">
                <Link
                  to="/signup"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 font-body font-medium text-vital-deep
                             bg-vital-teal px-7 py-3.5 rounded-xl shadow-lg shadow-vital-teal/25
                             hover:bg-vital-teal/90 hover:shadow-xl active:scale-[0.97] transition-all"
                >
                  Get Started Free
                  <ArrowRight size={18} />
                </Link>
                <Link
                  to="/learn-more"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 font-body font-medium text-white/85
                             border border-white/20 px-7 py-3.5 rounded-xl
                             hover:bg-white/10 hover:text-white active:scale-[0.97] transition-all"
                >
                  Learn More
                  <ChevronRight size={18} />
                </Link>
              </div>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs font-body text-white/55">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-vital-teal" />
                  1-Click Guest Demo Available
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Lock size={14} className="text-vital-teal" />
                  Private & Encrypted
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <TrendingUp size={14} className="text-vital-coral" />
                  PDF & Trend Reports
                </span>
              </div>
            </div>

            {/* Right visual preview card */}
            <div className="lg:col-span-5 animate-fade-up" style={{ animationDelay: '0.15s' }}>
              <div className="bg-white/10 backdrop-blur-xl border border-white/15 rounded-3xl p-6 shadow-2xl shadow-black/30">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-vital-teal/20 flex items-center justify-center">
                      <Activity size={18} className="text-vital-teal" />
                    </div>
                    <div>
                      <p className="font-body text-xs font-semibold text-white">Sample Risk Report</p>
                      <p className="font-mono text-[10px] text-white/50">Instant AI Screening</p>
                    </div>
                  </div>
                  <span className="font-mono text-[11px] font-semibold px-3 py-1 rounded-full bg-vital-teal/20 text-vital-teal">
                    Low Risk
                  </span>
                </div>

                {/* Mini arc + score */}
                <div className="bg-vital-deep/60 border border-white/10 rounded-2xl p-5 text-center mb-4">
                  <p className="font-mono text-4xl font-bold text-vital-teal mb-1">18.4%</p>
                  <p className="font-body text-xs text-white/55 mb-3">Estimated Risk Probability</p>
                  <div className="h-2.5 w-full rounded-full overflow-hidden flex gap-0.5">
                    <div className="bg-vital-teal h-full" style={{ width: '35%' }} />
                    <div className="bg-amber-400/70 h-full" style={{ width: '30%' }} />
                    <div className="bg-vital-red/70 h-full" style={{ width: '35%' }} />
                  </div>
                </div>

                {/* Mini factor drivers */}
                <div className="space-y-2.5 mb-4">
                  <div className="flex items-center justify-between text-xs bg-white/5 rounded-xl px-3.5 py-2.5">
                    <span className="font-body text-white/80">Physical Activity</span>
                    <span className="font-mono text-[11px] text-vital-teal">Protective</span>
                  </div>
                  <div className="flex items-center justify-between text-xs bg-white/5 rounded-xl px-3.5 py-2.5">
                    <span className="font-body text-white/80">Healthy BMI Range</span>
                    <span className="font-mono text-[11px] text-vital-teal">Protective</span>
                  </div>
                </div>

                <PulseLine glow color="#2DD4B4" className="h-9 w-full" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════ HOW IT WORKS ═══════ */}
      <section id="how-it-works" className="bg-vital-bg py-20 lg:py-24">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-14 animate-fade-up">
            <p className="font-mono text-xs uppercase tracking-widest text-vital-teal mb-3">
              Simple 3-step process
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-vital-ink">
              How It Works
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-16 left-[calc(16.67%+40px)] right-[calc(16.67%+40px)] h-px bg-vital-teal/20" />

            {steps.map((step, i) => (
              <div
                key={step.num}
                className="relative bg-white rounded-2xl border border-vital-ink/5 p-8 shadow-sm
                           hover:shadow-xl hover:border-vital-teal/20 transition-all duration-300 animate-fade-up"
                style={{ animationDelay: `${i * 0.12}s` }}
              >
                <div className="flex items-center gap-3 mb-5">
                  <span className="font-mono text-xs font-bold text-white bg-vital-deep w-8 h-8 rounded-lg flex items-center justify-center">
                    {step.num}
                  </span>
                  <div className={`${step.bg} rounded-lg p-2`}>
                    <step.icon size={20} className={step.color} />
                  </div>
                </div>
                <h3 className="font-display text-lg font-semibold text-vital-ink mb-2">{step.title}</h3>
                <p className="font-body text-vital-ink/55 text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>

          <div className="text-center mt-10">
            <Link
              to="/learn-more"
              className="inline-flex items-center gap-2 font-body text-sm font-medium text-vital-teal hover:underline"
            >
              Read the full clinical & privacy overview
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════ FEATURE HIGHLIGHTS ═══════ */}
      <PageBackground>
        <section id="features" className="py-20 lg:py-24">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-14 animate-fade-up">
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
                             hover:shadow-xl hover:border-vital-teal/20 transition-all duration-300 animate-fade-up"
                  style={{ animationDelay: `${i * 0.1}s` }}
                >
                  <div className={`${feat.bg} rounded-xl w-12 h-12 flex items-center justify-center mb-5`}>
                    <feat.icon size={22} className={feat.color} />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-vital-ink mb-2">{feat.title}</h3>
                  <p className="font-body text-vital-ink/55 text-sm leading-relaxed">{feat.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </PageBackground>

      {/* ═══════ CTA BANNER ═══════ */}
      <section className="relative bg-vital-deep overflow-hidden py-20">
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
          <h2 className="font-display text-3xl md:text-4xl font-semibold text-white mb-4">
            Start your free health screening today
          </h2>
          <p className="font-body text-white/60 text-sm sm:text-base mb-8">
            Create an account in seconds or try our 1-click guest demo.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 mb-10">
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 font-body font-medium text-white
                         bg-vital-coral px-8 py-3.5 rounded-xl shadow-lg shadow-vital-coral/25
                         hover:bg-vital-coral/90 hover:shadow-xl active:scale-[0.97] transition-all"
            >
              Sign Up Free
              <ArrowRight size={18} />
            </Link>
            <Link
              to="/learn-more"
              className="inline-flex items-center gap-2 font-body font-medium text-white/85
                         border border-white/20 px-7 py-3.5 rounded-xl hover:bg-white/10 transition-all"
            >
              Learn More
            </Link>
          </div>
          <PulseLine glow color="#FF6B5E" className="h-14 w-full max-w-md mx-auto" />
        </div>
      </section>

      {/* ═══════ FOOTER ═══════ */}
      <footer className="bg-vital-deep border-t border-white/10 py-10">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div>
            <p className="font-display text-xl font-semibold text-white tracking-tight">
              Vital<span className="text-vital-coral">Check</span>
            </p>
            <p className="font-body text-white/40 text-xs mt-1">
              Not a medical diagnosis. Always consult a qualified doctor.
            </p>
          </div>
          <div className="flex items-center gap-5 font-body text-xs text-white/60">
            <Link to="/learn-more" className="hover:text-white transition-colors">Learn More</Link>
            <Link to="/login" className="hover:text-white transition-colors">Login</Link>
            <Link to="/signup" className="hover:text-white transition-colors">Sign Up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Landing;
