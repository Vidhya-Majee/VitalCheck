import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useEffect, useState, useRef } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  History as HistoryIcon,
  Download,
  Activity,
  Heart,
  Brain,
  TrendingUp,
  TrendingDown,
  Minus,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  BarChart3,
  Stethoscope,
  Dumbbell,
  Cigarette,
  Droplet,
  Weight,
  HeartPulse,
  Sliders,
  CalendarCheck,
  Loader2,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { jsPDF } from 'jspdf';
import api from '../api/axiosInstance';
import TopNav from '../components/TopNav';
import PageBackground from '../components/PageBackground';
import PulseLine from '../components/PulseLine';

/* ── Animated SVG Arc Gauge ── */
function RiskGauge({ percentage }) {
  const [animatedPct, setAnimatedPct] = useState(0);
  const animRef = useRef(null);

  const cx = 150, cy = 128, r = 100;
  const startAngle = -210;
  const sweepAngle = 240;

  function polarToCartesian(centerX, centerY, radius, angleDeg) {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return { x: centerX + radius * Math.cos(rad), y: centerY + radius * Math.sin(rad) };
  }

  function describeArc(centerX, centerY, radius, startDeg, endDeg) {
    const s = polarToCartesian(centerX, centerY, radius, startDeg);
    const e = polarToCartesian(centerX, centerY, radius, endDeg);
    const large = endDeg - startDeg > 180 ? 1 : 0;
    return `M ${s.x} ${s.y} A ${radius} ${radius} 0 ${large} 1 ${e.x} ${e.y}`;
  }

  const ticks = [0, 25, 50, 75, 100];
  function tickPos(pct, rInner, rOuter) {
    const angle = startAngle + (pct / 100) * sweepAngle;
    return {
      inner: polarToCartesian(cx, cy, rInner, angle),
      outer: polarToCartesian(cx, cy, rOuter, angle),
    };
  }

  const zones = [
    { from: 0, to: 35, color: '#2DD4B4', label: 'Low' },
    { from: 35, to: 65, color: '#F59E0B', label: 'Moderate' },
    { from: 65, to: 100, color: '#E1483D', label: 'High' },
  ];

  function needleEndPoint(pct) {
    const angle = startAngle + (pct / 100) * sweepAngle;
    return polarToCartesian(cx, cy, r - 18, angle);
  }

  useEffect(() => {
    const target = parseFloat(percentage) || 0;
    const duration = 1400;
    const startTime = performance.now();
    const animate = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedPct(eased * target);
      if (progress < 1) animRef.current = requestAnimationFrame(animate);
    };
    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, [percentage]);

  const needleEnd = needleEndPoint(animatedPct);

  let zoneColor = '#2DD4B4';
  if (animatedPct >= 65) zoneColor = '#E1483D';
  else if (animatedPct >= 35) zoneColor = '#F59E0B';

  const fillEnd = startAngle + (animatedPct / 100) * sweepAngle;
  const trackPath = describeArc(cx, cy, r, startAngle, startAngle + sweepAngle);
  const fillPath = animatedPct > 0.5 ? describeArc(cx, cy, r, startAngle, fillEnd) : '';

  return (
    <svg
      width="300"
      height="220"
      viewBox="0 0 300 220"
      className="max-w-full"
      style={{ overflow: 'visible', filter: 'drop-shadow(0 6px 22px rgba(0,0,0,0.08))' }}
    >
      <defs>
        <filter id="needleGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="trackGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <path d={trackPath} fill="none" stroke="rgba(16,36,31,0.07)" strokeWidth="17" strokeLinecap="round" />

      {fillPath && (
        <path
          d={fillPath}
          fill="none"
          stroke={zoneColor}
          strokeWidth="17"
          strokeLinecap="round"
          filter="url(#trackGlow)"
          style={{ transition: 'stroke 0.4s ease' }}
        />
      )}

      {ticks.map((t) => {
        const { inner, outer } = tickPos(t, r + 5, r + 14);
        return (
          <line
            key={t}
            x1={inner.x}
            y1={inner.y}
            x2={outer.x}
            y2={outer.y}
            stroke="rgba(16,36,31,0.15)"
            strokeWidth="2"
            strokeLinecap="round"
          />
        );
      })}

      {ticks.map((t) => {
        const pos = polarToCartesian(cx, cy, r + 26, startAngle + (t / 100) * sweepAngle);
        return (
          <text
            key={`lbl-${t}`}
            x={pos.x}
            y={pos.y}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize="9"
            fill="rgba(16,36,31,0.30)"
            fontFamily="inherit"
          >
            {t}%
          </text>
        );
      })}

      {zones.map((zone) => {
        const midPct = (zone.from + zone.to) / 2;
        const angle = startAngle + (midPct / 100) * sweepAngle;
        const pos = polarToCartesian(cx, cy, r - 34, angle);
        return (
          <text
            key={zone.label}
            x={pos.x}
            y={pos.y}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize="9"
            fontWeight="700"
            fill={zone.color}
            opacity="0.85"
            fontFamily="inherit"
          >
            {zone.label}
          </text>
        );
      })}

      <line
        x1={cx}
        y1={cy}
        x2={needleEnd.x}
        y2={needleEnd.y}
        stroke={zoneColor}
        strokeWidth="3"
        strokeLinecap="round"
        filter="url(#needleGlow)"
        style={{ transition: 'stroke 0.4s ease' }}
      />

      <circle cx={cx} cy={cy} r="9" fill={zoneColor} style={{ transition: 'fill 0.4s ease' }} />
      <circle cx={cx} cy={cy} r="4.5" fill="white" />

      <text
        x={cx}
        y={cy + 42}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="32"
        fontWeight="700"
        fill={zoneColor}
        fontFamily="'JetBrains Mono', monospace"
        style={{ transition: 'fill 0.4s ease' }}
      >
        {animatedPct.toFixed(1)}%
      </text>
      <text
        x={cx}
        y={cy + 65}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="11"
        fill="rgba(16,36,31,0.40)"
        fontFamily="inherit"
      >
        estimated risk probability
      </text>
    </svg>
  );
}

/* ── Category badge ── */
function CategoryBadge({ category }) {
  const config = {
    'High Risk': { Icon: TrendingUp, color: '#E1483D', bg: 'rgba(225,72,61,0.12)', label: 'Elevated Risk Detected' },
    'Moderate Risk': { Icon: Minus, color: '#F59E0B', bg: 'rgba(245,158,11,0.12)', label: 'Moderate Risk Detected' },
    'Low Risk': { Icon: TrendingDown, color: '#2DD4B4', bg: 'rgba(45,212,180,0.12)', label: 'Low Risk Detected' },
  };
  const c = config[category] || config['Low Risk'];
  return (
    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full" style={{ backgroundColor: c.bg }}>
      <c.Icon size={14} style={{ color: c.color }} />
      <span className="font-body text-xs font-semibold" style={{ color: c.color }}>
        {c.label}
      </span>
    </div>
  );
}

/* ── Animated horizontal bar for per-patient SHAP / importance ── */
function ImportanceBar({ feature, importance, maxImportance, direction, delay }) {
  const [width, setWidth] = useState(0);
  const pct = maxImportance > 0 ? (importance / maxImportance) * 100 : 0;
  const isProtective = direction === 'decrease';
  const color = isProtective ? '#2DD4B4' : '#FF6B5E';

  useEffect(() => {
    const timer = setTimeout(() => setWidth(pct), 150 + delay);
    return () => clearTimeout(timer);
  }, [pct, delay]);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs gap-2">
        <span className="font-body font-medium text-vital-ink">{feature}</span>
        <div className="flex items-center gap-2 shrink-0">
          {direction && (
            <span
              className={`font-mono text-[10px] px-2 py-0.5 rounded-full ${
                isProtective ? 'bg-vital-teal/12 text-vital-teal' : 'bg-vital-coral/12 text-vital-coral'
              }`}
            >
              {isProtective ? 'Protective' : 'Raises risk'}
            </span>
          )}
          <span className="font-mono font-semibold" style={{ color }}>
            {(importance * 100).toFixed(1)}%
          </span>
        </div>
      </div>
      <div className="w-full h-2.5 rounded-full overflow-hidden bg-vital-ink/5">
        <div
          className="h-full rounded-full"
          style={{
            width: `${width}%`,
            backgroundColor: color,
            transition: 'width 0.9s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
      </div>
    </div>
  );
}

/* ── Visual 3-zone Risk Spectrum Bar ── */
function RiskSpectrum({ pct, accentColor }) {
  const clamped = Math.max(2, Math.min(98, parseFloat(pct) || 0));
  return (
    <div className="space-y-3">
      <div className="relative pt-3 pb-1">
        <div
          className="absolute top-0 -translate-x-1/2 flex flex-col items-center transition-all duration-700"
          style={{ left: `${clamped}%` }}
        >
          <span
            className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded text-white shadow-sm"
            style={{ backgroundColor: accentColor }}
          >
            {pct}%
          </span>
        </div>

        <div className="flex h-3 rounded-full overflow-hidden gap-0.5 mt-4">
          <div className="h-full bg-vital-teal/85 rounded-l-full" style={{ width: '35%' }} />
          <div className="h-full bg-amber-400/85" style={{ width: '30%' }} />
          <div className="h-full bg-vital-red/85 rounded-r-full" style={{ width: '35%' }} />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center pt-1">
        {[
          { label: 'Low', range: '0–35%', color: '#2DD4B4' },
          { label: 'Moderate', range: '35–65%', color: '#F59E0B' },
          { label: 'High', range: '65–100%', color: '#E1483D' },
        ].map((z) => (
          <div
            key={z.label}
            className="rounded-xl py-2 px-2 border border-vital-ink/5"
            style={{ backgroundColor: 'var(--surface2)' }}
          >
            <p className="font-body text-xs font-semibold" style={{ color: z.color }}>
              {z.label}
            </p>
            <p className="font-mono text-[11px]" style={{ color: 'var(--muted)' }}>
              {z.range}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

const DISEASE_THEMES = {
  diabetes: {
    title: 'Diabetes Risk Assessment',
    shortName: 'Diabetes',
    badge: 'Metabolic Screening',
    Icon: Activity,
    retakePath: '/check',
    retakeLabel: 'Retake Diabetes Check',
    themeGradient: 'linear-gradient(135deg, #0B3D3A 0%, #0F524C 55%, #1CA38B 100%)',
    pulseColor: '#2DD4B4',
    brandAccent: '#2DD4B4',
  },
  heart: {
    title: 'Heart Disease Risk Assessment',
    shortName: 'Heart Disease',
    badge: 'Cardiovascular Screening',
    Icon: Heart,
    retakePath: '/check-heart',
    retakeLabel: 'Retake Heart Check',
    themeGradient: 'linear-gradient(135deg, #0B3D3A 0%, #3A1D24 50%, #C83E35 100%)',
    pulseColor: '#FF6B5E',
    brandAccent: '#FF6B5E',
  },
  stroke: {
    title: 'Stroke Risk Assessment',
    shortName: 'Stroke',
    badge: 'Cerebrovascular Screening',
    Icon: Brain,
    retakePath: '/check-stroke',
    retakeLabel: 'Retake Stroke Check',
    themeGradient: 'linear-gradient(135deg, #0B3D3A 0%, #312E81 55%, #6D28D9 100%)',
    pulseColor: '#A78BFA',
    brandAccent: '#8B5CF6',
  },
};

function Result() {
  const location = useLocation();
  const navigate = useNavigate();
  const result = location.state?.result;
  const inputData = location.state?.inputData;
  const diseaseType = location.state?.diseaseType || 'diabetes';
  const createdAt = location.state?.createdAt;

  const diseaseConfig = DISEASE_THEMES[diseaseType] || DISEASE_THEMES.diabetes;

  // What-If Simulator state
  const [simFlags, setSimFlags] = useState({
    quitSmoking: false,
    beActive: false,
    healthyBmi: false,
    controlBp: false,
    controlChol: false,
  });
  const [simResult, setSimResult] = useState(null);
  const [simLoading, setSimLoading] = useState(false);

  // 7-Day Coach Plan state
  const [coachPlan, setCoachPlan] = useState(null);
  const [coachLoading, setCoachLoading] = useState(false);

  useEffect(() => {
    document.title = `VitalCheck — ${diseaseConfig.shortName} Results`;
  }, [diseaseConfig.shortName]);

  const handleSimulate = async (nextFlags) => {
    if (!inputData) return;
    setSimFlags(nextFlags);
    const anyOn = Object.values(nextFlags).some(Boolean);
    if (!anyOn) {
      setSimResult(null);
      return;
    }

    const simulatedInput = { ...inputData };
    if (nextFlags.quitSmoking) simulatedInput.Smoker = 0;
    if (nextFlags.beActive) simulatedInput.PhysActivity = 1;
    if (nextFlags.healthyBmi) simulatedInput.BMI = 23;
    if (nextFlags.controlBp) simulatedInput.HighBP = 0;
    if (nextFlags.controlChol) simulatedInput.HighChol = 0;

    setSimLoading(true);
    try {
      const res = await api.post('/health/submit', {
        diseaseType,
        inputData: simulatedInput,
        save: false,
      });
      setSimResult(res.data.result);
    } catch {
      toast.error('Could not run simulation');
    } finally {
      setSimLoading(false);
    }
  };

  const handleFetchCoach = async () => {
    if (!result) return;
    setCoachLoading(true);
    try {
      const res = await api.post('/health/coach', {
        diseaseType,
        category: result.category,
        probability: result.probability,
        inputData,
      });
      setCoachPlan(res.data);
    } catch {
      toast.error('Could not load 7-day plan');
    } finally {
      setCoachLoading(false);
    }
  };

  /* ── Build personalized tips ── */
  const tips = [];
  if (inputData) {
    if (inputData.BMI >= 30) {
      tips.push({
        icon: '⚖️',
        title: 'Weight Management',
        text: `Your BMI of ${inputData.BMI} is in the obese range. Even losing 5–10% of body weight can meaningfully lower your risk.`,
      });
    } else if (inputData.BMI >= 25) {
      tips.push({
        icon: '⚖️',
        title: 'Weight Watch',
        text: `Your BMI of ${inputData.BMI} is in the overweight range. Balanced portions and daily movement can shift this into the healthy range.`,
      });
    }
    if (inputData.Smoker === 1) {
      tips.push({
        icon: '🚭',
        title: 'Quit Smoking',
        text: 'Smoking is one of the strongest modifiable risk factors. Cutting back or quitting quickly improves cardiovascular and vascular health.',
      });
    }
    if (inputData.PhysActivity === 0) {
      tips.push({
        icon: '🏃',
        title: 'Get Moving',
        text: 'You reported low physical activity. Aiming for 150 minutes of brisk walking or moderate exercise per week makes a measurable difference.',
      });
    }
    if (inputData.HighBP === 1) {
      tips.push({
        icon: '💉',
        title: 'Blood Pressure',
        text: 'Managing high blood pressure through regular tracking, lower sodium intake, and prescribed care protects heart, brain, and kidneys.',
      });
    }
    if (inputData.HighChol === 1) {
      tips.push({
        icon: '🩸',
        title: 'Cholesterol',
        text: 'High cholesterol can contribute to arterial plaque. Favor fiber-rich foods, nuts, and omega-3 fats over saturated fats.',
      });
    }
    if (inputData.GenHlth >= 4) {
      tips.push({
        icon: '🏥',
        title: 'General Health',
        text: 'You rated your overall health as fair/poor. Scheduling a routine preventive check-up can catch underlying issues early.',
      });
    }
    if (inputData.HvyAlcoholConsump === 1) {
      tips.push({
        icon: '🍷',
        title: 'Alcohol Intake',
        text: 'Reducing heavy alcohol use supports healthier blood pressure, liver function, and blood sugar regulation.',
      });
    }
    if (diseaseType === 'diabetes' && inputData.Fruits === 0 && inputData.Veggies === 0) {
      tips.push({
        icon: '🥗',
        title: 'Daily Greens & Fiber',
        text: 'Adding non-starchy vegetables and whole fruits helps stabilize blood sugar and improves insulin sensitivity.',
      });
    }
    if ((diseaseType === 'heart' || diseaseType === 'stroke') && inputData.Diabetes === 1) {
      tips.push({
        icon: '🩺',
        title: 'Glycemic Control',
        text: 'Keeping blood sugar well managed lowers long-term stress on blood vessels and reduces heart and stroke risk.',
      });
    }
  }

  /* ── Health Snapshot cards from inputData ── */
  const genHealthLabels = { 1: 'Excellent', 2: 'Very Good', 3: 'Good', 4: 'Fair', 5: 'Poor' };
  const snapshotMetrics = inputData
    ? [
        {
          label: 'BMI',
          value: `${inputData.BMI}`,
          status: inputData.BMI >= 30 ? 'Obese' : inputData.BMI >= 25 ? 'Overweight' : inputData.BMI >= 18.5 ? 'Normal' : 'Low',
          flagged: inputData.BMI >= 25,
          Icon: Weight,
        },
        {
          label: 'Blood Pressure',
          value: inputData.HighBP === 1 ? 'High' : 'Normal',
          status: inputData.HighBP === 1 ? 'Elevated' : 'Healthy',
          flagged: inputData.HighBP === 1,
          Icon: Droplet,
        },
        {
          label: 'Cholesterol',
          value: inputData.HighChol === 1 ? 'High' : 'Normal',
          status: inputData.HighChol === 1 ? 'Elevated' : 'Healthy',
          flagged: inputData.HighChol === 1,
          Icon: HeartPulse,
        },
        {
          label: 'Physical Activity',
          value: inputData.PhysActivity === 1 ? 'Active' : 'Inactive',
          status: inputData.PhysActivity === 1 ? 'Good habit' : 'Needs boost',
          flagged: inputData.PhysActivity === 0,
          Icon: Dumbbell,
        },
        {
          label: 'Smoking',
          value: inputData.Smoker === 1 ? 'Yes' : 'No',
          status: inputData.Smoker === 1 ? 'Risk factor' : 'Smoke-free',
          flagged: inputData.Smoker === 1,
          Icon: Cigarette,
        },
        {
          label: 'General Health',
          value: genHealthLabels[inputData.GenHlth] || `${inputData.GenHlth}/5`,
          status: inputData.GenHlth >= 4 ? 'Needs care' : 'Steady',
          flagged: inputData.GenHlth >= 4,
          Icon: Stethoscope,
        },
      ]
    : [];

  /* ── PDF export — pure jsPDF ── */
  const handleDownloadPDF = () => {
    const toastId = toast.loading('Generating your PDF report…');
    try {
      const isHighRisk = result.category === 'High Risk';
      const pct = parseFloat((result.probability * 100).toFixed(1));
      const accentR = isHighRisk ? [225, 72, 61] : [45, 212, 180];
      const accentLight = isHighRisk ? [255, 235, 234] : [230, 255, 250];

      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const W = pdf.internal.pageSize.getWidth();
      const H = pdf.internal.pageSize.getHeight();

      pdf.setFillColor(13, 46, 42);
      pdf.rect(0, 0, W, 28, 'F');
      pdf.setTextColor(45, 212, 180);
      pdf.setFontSize(18);
      pdf.setFont('helvetica', 'bold');
      pdf.text('VitalCheck', 14, 13);

      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`AI-Powered ${diseaseConfig.title}`, 14, 21);

      const dateStr = new Date(createdAt || Date.now()).toLocaleDateString('en-US', { dateStyle: 'long' });
      pdf.setTextColor(150, 200, 190);
      pdf.setFontSize(8);
      pdf.text(dateStr, W - 14, 21, { align: 'right' });

      const cardX = 14, cardY = 36, cardW = W - 28, cardH = 110;
      pdf.setFillColor(220, 225, 230);
      pdf.roundedRect(cardX + 1, cardY + 1, cardW, cardH, 6, 6, 'F');
      pdf.setFillColor(255, 255, 255);
      pdf.roundedRect(cardX, cardY, cardW, cardH, 6, 6, 'F');

      pdf.setFillColor(...accentR);
      pdf.roundedRect(cardX, cardY, cardW, 24, 6, 6, 'F');
      pdf.rect(cardX, cardY + 18, cardW, 6, 'F');

      pdf.setTextColor(255, 255, 255);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(18);
      pdf.text(result.category, W / 2, cardY + 13, { align: 'center' });

      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'normal');
      pdf.text(diseaseConfig.title.toUpperCase(), W / 2, cardY + 21, { align: 'center' });

      pdf.setTextColor(...accentR);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(42);
      pdf.text(`${pct}%`, W / 2, cardY + 52, { align: 'center' });

      pdf.setTextColor(120, 130, 140);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9);
      pdf.text('estimated risk probability', W / 2, cardY + 59, { align: 'center' });

      const barX = cardX + 12, barY = cardY + 65, barW = cardW - 24, barH = 5;
      pdf.setFillColor(230, 235, 240);
      pdf.roundedRect(barX, barY, barW, barH, 2, 2, 'F');
      pdf.setFillColor(...accentR);
      pdf.roundedRect(barX, barY, Math.max(4, (pct / 100) * barW), barH, 2, 2, 'F');

      const levelColor = isHighRisk ? [200, 60, 50] : [30, 160, 130];
      pdf.setTextColor(...levelColor);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(10);
      pdf.text(`Risk Level: ${result.category}`, W / 2, cardY + 82, { align: 'center' });

      pdf.setFillColor(...accentLight);
      pdf.roundedRect(cardX + 10, cardY + 88, cardW - 20, 14, 3, 3, 'F');
      pdf.setTextColor(100, 110, 120);
      pdf.setFont('helvetica', 'italic');
      pdf.setFontSize(7.5);
      pdf.text('This is not a medical diagnosis. Please consult a qualified doctor for evaluation.', W / 2, cardY + 97, { align: 'center' });

      const infoY = cardY + cardH + 14;
      pdf.setFillColor(245, 248, 250);
      pdf.roundedRect(14, infoY, W - 28, 60, 5, 5, 'F');
      pdf.setTextColor(13, 46, 42);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(11);
      pdf.text('What does this mean?', 22, infoY + 12);

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9);
      pdf.setTextColor(70, 85, 90);
      const pdfTips = isHighRisk
        ? [
            '• Your responses indicate elevated risk factors for this condition.',
            '• Please schedule an appointment with your healthcare provider soon.',
            '• Focus on lifestyle changes: diet, exercise, and regular check-ups.',
            '• Monitor your vitals and track changes over time with VitalCheck.',
          ]
        : [
            '• Your responses indicate a lower risk profile for this condition.',
            '• Maintain your healthy habits — diet, exercise, and sleep matter.',
            '• Continue regular check-ups even with a low-risk result.',
            '• Track your health over time using VitalCheck\'s history feature.',
          ];
      pdfTips.forEach((tip, i) => pdf.text(tip, 22, infoY + 24 + i * 9));

      pdf.setFillColor(13, 46, 42);
      pdf.rect(0, H - 16, W, 16, 'F');
      pdf.setTextColor(45, 212, 180);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(8);
      pdf.text('VitalCheck', 14, H - 7);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(150, 200, 190);
      pdf.text('Know your risk. Act early. Live better.', 14, H - 3);
      pdf.setTextColor(100, 160, 150);
      pdf.text('vitalcheck-predict.vercel.app', W - 14, H - 5, { align: 'right' });

      pdf.save(`VitalCheck-${diseaseConfig.shortName.replace(/\s+/g, '-')}-Report-${Date.now()}.pdf`);
      toast.success('PDF downloaded! 📄', { id: toastId });
    } catch (err) {
      toast.error('Could not generate PDF: ' + err.message, { id: toastId });
    }
  };

  if (!result) {
    return (
      <PageBackground>
        <TopNav />
        <div className="min-h-[80vh] flex items-center justify-center px-4">
          <div className="bg-white rounded-3xl shadow-lg border border-vital-ink/5 p-8 text-center max-w-sm animate-fade-up">
            <div className="w-14 h-14 rounded-2xl bg-vital-teal/10 flex items-center justify-center mx-auto mb-4">
              <Activity className="text-vital-teal" size={26} />
            </div>
            <h2 className="font-display text-xl font-semibold text-vital-ink mb-2">No Result Available</h2>
            <p className="font-body text-sm text-vital-ink/50 mb-6">
              Please complete a health screening first to see your personalized risk report.
            </p>
            <button
              onClick={() => navigate('/dashboard')}
              className="w-full bg-vital-deep text-white font-body font-medium px-5 py-3 rounded-xl hover:bg-vital-deep/90 transition-all"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </PageBackground>
    );
  }

  const isHighRisk = result.category === 'High Risk';
  const isMedRisk = result.category === 'Moderate Risk';
  const pct = (result.probability * 100).toFixed(1);
  const accentColor = isHighRisk ? '#E1483D' : isMedRisk ? '#F59E0B' : '#2DD4B4';

  const interpretation = isHighRisk
    ? {
        Icon: AlertTriangle,
        title: 'Elevated Risk — Schedule a Check-Up',
        body: `Your screening shows elevated ${diseaseConfig.shortName.toLowerCase()} risk markers. Consider booking a visit with your doctor to review these vitals and discuss preventive steps.`,
      }
    : isMedRisk
    ? {
        Icon: Minus,
        title: 'Moderate Risk — Monitor & Adjust',
        body: 'Your risk sits in the moderate band. Targeted lifestyle improvements — consistent activity, balanced nutrition, and routine check-ups — can bring this down.',
      }
    : {
        Icon: ShieldCheck,
        title: 'Low Risk — Keep Up the Momentum',
        body: `Your screening points to a low ${diseaseConfig.shortName.toLowerCase()} risk profile right now. Maintain your healthy routine and re-check periodically to track trends.`,
      };

  const featureImportance = result.featureImportance;
  const maxImportance =
    featureImportance && featureImportance.length > 0
      ? Math.max(...featureImportance.map((f) => f.importance))
      : 0;
  const DiseaseIcon = diseaseConfig.Icon;
  const InterpIcon = interpretation.Icon;
  const formattedDate = new Date(createdAt || Date.now()).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const simOptions = inputData
    ? [
        inputData.Smoker === 1 && { key: 'quitSmoking', label: 'Quit Smoking' },
        inputData.PhysActivity === 0 && { key: 'beActive', label: 'Become Physically Active' },
        inputData.BMI >= 25 && { key: 'healthyBmi', label: 'Reach Healthy BMI (23)' },
        inputData.HighBP === 1 && { key: 'controlBp', label: 'Manage Blood Pressure' },
        inputData.HighChol === 1 && { key: 'controlChol', label: 'Manage Cholesterol' },
      ].filter(Boolean)
    : [];

  return (
    <PageBackground>
      <TopNav />

      {/* Top Hero Banner */}
      <div className="relative overflow-hidden" style={{ background: diseaseConfig.themeGradient }}>
        <div
          className="absolute inset-0 opacity-30 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 15% 25%, #2DD4B4 0%, transparent 45%), radial-gradient(circle at 85% 75%, #FF6B5E 0%, transparent 45%)',
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.07] pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
            backgroundSize: '22px 22px',
          }}
        />

        <div className="relative z-10 max-w-5xl mx-auto px-6 pt-6 pb-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-7">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 text-white/75 hover:text-white font-body text-sm
                         bg-white/10 hover:bg-white/15 px-3.5 py-2 rounded-xl border border-white/10 transition-all"
            >
              <ArrowLeft size={15} />
              Dashboard
            </Link>

            <div className="flex items-center gap-2.5">
              <button
                onClick={() => navigate(diseaseConfig.retakePath)}
                className="inline-flex items-center gap-2 text-white/85 hover:text-white font-body text-xs sm:text-sm
                           bg-white/10 hover:bg-white/20 px-3.5 py-2 rounded-xl border border-white/15 transition-all"
              >
                <RotateCcw size={14} />
                <span className="hidden sm:inline">{diseaseConfig.retakeLabel}</span>
                <span className="sm:hidden">Retake</span>
              </button>
              <button
                id="btn-download-pdf"
                onClick={handleDownloadPDF}
                className="inline-flex items-center gap-2 font-body text-xs sm:text-sm font-medium
                           bg-white text-vital-deep px-4 py-2 rounded-xl shadow-lg shadow-black/15
                           hover:bg-white/90 active:scale-[0.98] transition-all"
              >
                <Download size={14} />
                Download PDF
              </button>
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center shrink-0 shadow-lg">
                <DiseaseIcon className="text-white" size={28} />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="font-mono text-[11px] uppercase tracking-widest text-white/70 bg-white/10 px-2.5 py-0.5 rounded-full">
                    {diseaseConfig.badge}
                  </span>
                  <span className="font-mono text-[11px] text-white/55">{formattedDate}</span>
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-semibold text-white tracking-tight">
                  {diseaseConfig.title}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3 self-start md:self-center bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl px-5 py-3">
              {isHighRisk ? (
                <AlertTriangle className="text-vital-coral shrink-0" size={22} />
              ) : (
                <CheckCircle2 className="text-vital-teal shrink-0" size={22} />
              )}
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-white/60">Outcome</p>
                <p className="font-display text-lg font-semibold text-white leading-tight">{result.category}</p>
              </div>
            </div>
          </div>
        </div>

        <PulseLine color={diseaseConfig.pulseColor} glow className="h-8 w-full opacity-75 relative z-10" />
      </div>

      {/* Main Bento Dashboard */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN */}
          <div className="lg:col-span-5 space-y-6 animate-fade-up">
            <div className="bg-white rounded-3xl shadow-xl shadow-vital-deep/5 border border-vital-ink/5 p-6 sm:p-7 text-center">
              <div className="mb-3">
                <CategoryBadge category={result.category} />
              </div>

              <div className="flex justify-center my-2">
                <RiskGauge percentage={parseFloat(pct)} />
              </div>

              <div
                className="rounded-2xl p-4 mt-4 text-left"
                style={{ backgroundColor: 'var(--surface2)', border: `1px solid ${accentColor}28` }}
              >
                <div className="flex items-start gap-3">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                    style={{ backgroundColor: `${accentColor}1A` }}
                  >
                    <InterpIcon size={18} style={{ color: accentColor }} />
                  </div>
                  <div>
                    <p className="font-body text-sm font-semibold mb-1" style={{ color: accentColor }}>
                      {interpretation.title}
                    </p>
                    <p className="font-body text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                      {interpretation.body}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Risk Scale Spectrum */}
            <div className="bg-white rounded-3xl shadow-sm border border-vital-ink/5 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-base font-semibold text-vital-ink">Where You Stand</h2>
                <span className="font-mono text-xs font-bold" style={{ color: accentColor }}>
                  {pct}% — {result.category}
                </span>
              </div>
              <RiskSpectrum pct={pct} accentColor={accentColor} />
            </div>

            {/* Age Group Baseline Comparison */}
            {result.baselineRisk !== null && result.baselineRisk !== undefined && (
              <div className="bg-white rounded-3xl shadow-sm border border-vital-ink/5 p-6">
                <div className="flex items-center gap-2.5 mb-3">
                  <div className="w-8 h-8 rounded-xl bg-vital-teal/12 flex items-center justify-center">
                    <Users size={16} className="text-vital-teal" />
                  </div>
                  <div>
                    <h2 className="font-display text-base font-semibold text-vital-ink">Age-Group Benchmark</h2>
                    <p className="font-body text-xs" style={{ color: 'var(--muted)' }}>
                      CDC population prevalence for your age bracket
                    </p>
                  </div>
                </div>

                <div className="space-y-3 mt-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-body text-vital-ink/70">Age bracket average</span>
                    <span className="font-mono font-semibold text-vital-teal">{result.baselineRisk}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-vital-ink/5 overflow-hidden">
                    <div className="h-full bg-vital-teal rounded-full" style={{ width: `${Math.min(100, result.baselineRisk)}%` }} />
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="font-body text-vital-ink/70">Your model risk score</span>
                    <span className="font-mono font-semibold" style={{ color: accentColor }}>{pct}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-vital-ink/5 overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${Math.min(100, parseFloat(pct))}%`, backgroundColor: accentColor }} />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN */}
          <div className="lg:col-span-7 space-y-6 animate-fade-up" style={{ animationDelay: '0.1s' }}>
            {/* Health Snapshot */}
            {snapshotMetrics.length > 0 && (
              <div className="bg-white rounded-3xl shadow-sm border border-vital-ink/5 p-6 sm:p-7">
                <div className="flex items-center gap-2.5 mb-5">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${diseaseConfig.brandAccent}18` }}
                  >
                    <Stethoscope size={18} style={{ color: diseaseConfig.brandAccent }} />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-semibold text-vital-ink">Your Health Snapshot</h2>
                    <p className="font-body text-xs" style={{ color: 'var(--muted)' }}>
                      Key indicators from your submission
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {snapshotMetrics.map(({ label, value, status, flagged, Icon: MetricIcon }) => (
                    <div
                      key={label}
                      className="rounded-2xl p-3.5 border border-vital-ink/5"
                      style={{ backgroundColor: 'var(--surface2)' }}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <MetricIcon size={15} className={flagged ? 'text-vital-coral' : 'text-vital-teal'} />
                        <span
                          className={`font-mono text-[10px] px-2 py-0.5 rounded-full font-medium ${
                            flagged ? 'bg-vital-coral/12 text-vital-coral' : 'bg-vital-teal/12 text-vital-teal'
                          }`}
                        >
                          {status}
                        </span>
                      </div>
                      <p className="font-body text-[11px]" style={{ color: 'var(--muted)' }}>{label}</p>
                      <p className="font-mono text-sm font-semibold text-vital-ink mt-0.5">{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Per-Patient Feature Contributions */}
            {featureImportance && featureImportance.length > 0 && (
              <div className="bg-white rounded-3xl shadow-sm border border-vital-ink/5 p-6 sm:p-7">
                <div className="flex items-center gap-2.5 mb-5">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${diseaseConfig.brandAccent}18` }}
                  >
                    <BarChart3 size={18} style={{ color: diseaseConfig.brandAccent }} />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-semibold text-vital-ink">What Influenced Your Score</h2>
                    <p className="font-body text-xs" style={{ color: 'var(--muted)' }}>
                      Per-patient impact based on your exact inputs
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  {featureImportance.map((f, i) => (
                    <ImportanceBar
                      key={f.feature}
                      feature={f.feature}
                      importance={f.importance}
                      maxImportance={maxImportance}
                      direction={f.direction}
                      delay={i * 110}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* What-If Simulator */}
            {simOptions.length > 0 && (
              <div className="bg-white rounded-3xl shadow-sm border border-vital-ink/5 p-6 sm:p-7">
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="w-9 h-9 rounded-xl bg-vital-teal/12 flex items-center justify-center">
                    <Sliders size={18} className="text-vital-teal" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-semibold text-vital-ink">"What-If" Risk Simulator</h2>
                    <p className="font-body text-xs" style={{ color: 'var(--muted)' }}>
                      Toggle lifestyle changes to preview your projected risk (not saved to history)
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                  {simOptions.map((opt) => {
                    const active = simFlags[opt.key];
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => handleSimulate({ ...simFlags, [opt.key]: !active })}
                        className={`px-3.5 py-2 rounded-xl font-body text-xs font-medium border transition-all ${
                          active
                            ? 'bg-vital-teal text-white border-vital-teal shadow-sm'
                            : 'bg-vital-ink/5 text-vital-ink/70 border-vital-ink/10 hover:border-vital-teal/40'
                        }`}
                      >
                        {active ? '✓ ' : '+ '}
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {simLoading && (
                  <p className="font-body text-xs text-vital-ink/50 flex items-center gap-2">
                    <Loader2 size={14} className="animate-spin" />
                    Simulating updated score…
                  </p>
                )}

                {!simLoading && simResult && (
                  <div
                    className="rounded-2xl p-4 border border-vital-teal/25 flex flex-wrap items-center justify-between gap-3"
                    style={{ backgroundColor: 'var(--surface2)' }}
                  >
                    <div>
                      <p className="font-body text-xs text-vital-ink/60">Simulated Risk Score</p>
                      <p className="font-mono text-2xl font-bold text-vital-teal">
                        {(simResult.probability * 100).toFixed(1)}%{' '}
                        <span className="font-body text-xs font-semibold text-vital-ink/60">({simResult.category})</span>
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-sm font-bold text-vital-teal">
                        {((simResult.probability - result.probability) * 100).toFixed(1)}% change
                      </p>
                      <p className="font-body text-[11px] text-vital-ink/50">vs. {pct}% current</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Personalized Tips */}
            <div className="bg-white rounded-3xl shadow-sm border border-vital-ink/5 p-6 sm:p-7">
              <div className="flex items-center gap-2.5 mb-5">
                <div className="w-9 h-9 rounded-xl bg-vital-teal/12 flex items-center justify-center">
                  <Sparkles size={18} className="text-vital-teal" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-semibold text-vital-ink">Personalized Action Plan</h2>
                  <p className="font-body text-xs" style={{ color: 'var(--muted)' }}>
                    Tailored guidance based on your responses
                  </p>
                </div>
              </div>

              {tips.length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-3">
                  {tips.map((tip, i) => (
                    <div
                      key={i}
                      className="rounded-2xl p-4 border border-vital-ink/5 flex items-start gap-3"
                      style={{ backgroundColor: 'var(--surface2)' }}
                    >
                      <span className="text-xl leading-none mt-0.5 shrink-0">{tip.icon}</span>
                      <div>
                        <p className="font-body text-xs font-semibold mb-1" style={{ color: accentColor }}>
                          {tip.title}
                        </p>
                        <p className="font-body text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                          {tip.text}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div
                  className="rounded-2xl p-5 border border-vital-teal/20 flex items-center gap-3.5"
                  style={{ backgroundColor: 'var(--surface2)' }}
                >
                  <CheckCircle2 className="text-vital-teal shrink-0" size={22} />
                  <div>
                    <p className="font-body text-sm font-semibold text-vital-ink">Great baseline habits!</p>
                    <p className="font-body text-xs mt-0.5 leading-relaxed" style={{ color: 'var(--muted)' }}>
                      None of the major modifiable lifestyle risk flags were triggered. Keep maintaining regular activity,
                      balanced meals, and annual check-ups.
                    </p>
                  </div>
                </div>
              )}

              {/* 7-Day Coach Plan */}
              <div className="mt-5 pt-5 border-t border-vital-ink/5">
                {!coachPlan ? (
                  <button
                    type="button"
                    onClick={handleFetchCoach}
                    disabled={coachLoading}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-vital-deep text-white font-body text-xs font-medium
                               hover:bg-vital-deep/90 transition-all disabled:opacity-60"
                  >
                    {coachLoading ? <Loader2 size={14} className="animate-spin" /> : <CalendarCheck size={14} />}
                    {coachLoading ? 'Building 7-day plan…' : 'Generate 7-Day Preventive Plan'}
                  </button>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="font-body text-sm font-semibold text-vital-ink flex items-center gap-2">
                        <CalendarCheck size={15} className="text-vital-teal" />
                        Your 7-Day Preventive Routine
                      </p>
                      <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-vital-teal/12 text-vital-teal">
                        {coachPlan.source === 'gemini' ? 'AI Coach' : 'Clinical Plan'}
                      </span>
                    </div>
                    <p className="font-body text-xs" style={{ color: 'var(--muted)' }}>{coachPlan.summary}</p>
                    <div className="grid sm:grid-cols-2 gap-2.5">
                      {coachPlan.days?.map((d) => (
                        <div key={d.day} className="rounded-xl p-3 border border-vital-ink/5" style={{ backgroundColor: 'var(--surface2)' }}>
                          <p className="font-mono text-[11px] font-semibold text-vital-teal">
                            {d.day} · {d.focus}
                          </p>
                          <p className="font-body text-xs mt-1 leading-relaxed" style={{ color: 'var(--muted)' }}>
                            {d.action}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM ACTIONS */}
        <div className="mt-8 bg-white rounded-3xl shadow-sm border border-vital-ink/5 p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-body text-xs flex items-center gap-2 text-center sm:text-left" style={{ color: 'var(--muted)' }}>
            <Activity size={14} className="shrink-0 text-vital-teal" />
            Not a medical diagnosis. Always consult a qualified healthcare professional for clinical advice.
          </p>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-center sm:justify-end">
            <button
              id="btn-history"
              onClick={() => navigate('/history')}
              className="flex items-center justify-center gap-2 bg-vital-ink/5 text-vital-ink font-body text-sm font-medium
                         px-4 py-2.5 rounded-xl hover:bg-vital-ink/10 active:scale-[0.98] transition-all"
            >
              <HistoryIcon size={15} />
              View History
            </button>
            <button
              id="btn-dashboard"
              onClick={() => navigate('/dashboard')}
              className="flex items-center justify-center gap-2 bg-vital-deep text-white font-body text-sm font-medium
                         px-5 py-2.5 rounded-xl hover:bg-vital-deep/90 active:scale-[0.98] transition-all"
            >
              <ArrowLeft size={15} />
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    </PageBackground>
  );
}

export default Result;
