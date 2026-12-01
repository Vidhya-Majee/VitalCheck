import { useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState, useRef } from 'react';
import { CheckCircle2, AlertTriangle, ArrowLeft, RefreshCw, Download, Activity, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import toast from 'react-hot-toast';
import { jsPDF } from 'jspdf';
import PageBackground from '../components/PageBackground';
import PulseLine from '../components/PulseLine';

/* ── Pure-jsPDF helper: draw a rounded rectangle ── */
function roundedRect(pdf, x, y, w, h, r) {
  pdf.roundedRect(x, y, w, h, r, r, 'F');
}

/* ── Animated count-up hook ── */
function useCountUp(target, duration = 1200) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!target) return;
    const start = performance.now();
    const end = parseFloat(target);
    const step = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount((eased * end).toFixed(1));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration]);
  return count;
}

/* ── Animated SVG Arc Gauge ── */
function RiskGauge({ percentage }) {
  const [animatedPct, setAnimatedPct] = useState(0);
  const animRef = useRef(null);

  // Geometry — cy is high enough so arc sits in upper half,
  // leaving clear space below for the text readout
  const cx = 150, cy = 130, r = 100;
  const startAngle = -210;
  const sweepAngle = 240;

  function polarToCartesian(cx, cy, r, angleDeg) {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }

  function describeArc(cx, cy, r, startDeg, endDeg) {
    const s = polarToCartesian(cx, cy, r, startDeg);
    const e = polarToCartesian(cx, cy, r, endDeg);
    const large = endDeg - startDeg > 180 ? 1 : 0;
    return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`;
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
    { from: 0,  to: 35,  color: '#2DD4B4', label: 'Low' },
    { from: 35, to: 65,  color: '#F59E0B', label: 'Moderate' },
    { from: 65, to: 100, color: '#E1483D', label: 'High' },
  ];

  function needleEndPoint(pct) {
    const angle = startAngle + (pct / 100) * sweepAngle;
    return polarToCartesian(cx, cy, r - 18, angle);
  }

  useEffect(() => {
    const target = parseFloat(percentage);
    const duration = 1600;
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

  const fillEnd   = startAngle + (animatedPct / 100) * sweepAngle;
  const trackPath = describeArc(cx, cy, r, startAngle, startAngle + sweepAngle);
  const fillPath  = animatedPct > 0.5 ? describeArc(cx, cy, r, startAngle, fillEnd) : '';

  return (
    // No relative+absolute — everything lives inside the SVG
    <svg
      width="300"
      height="220"
      viewBox="0 0 300 220"
      style={{ overflow: 'visible', filter: 'drop-shadow(0 4px 20px rgba(0,0,0,0.07))' }}
    >
      <defs>
        <filter id="needleGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <filter id="trackGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      {/* ── Background track ── */}
      <path
        d={trackPath}
        fill="none"
        stroke="rgba(16,36,31,0.07)"
        strokeWidth="16"
        strokeLinecap="round"
      />

      {/* ── Colored fill track ── */}
      {fillPath && (
        <path
          d={fillPath}
          fill="none"
          stroke={zoneColor}
          strokeWidth="16"
          strokeLinecap="round"
          filter="url(#trackGlow)"
          style={{ transition: 'stroke 0.4s ease' }}
        />
      )}

      {/* ── Tick marks (outside the track) ── */}
      {ticks.map((t) => {
        const { inner, outer } = tickPos(t, r + 4, r + 14);
        return (
          <line
            key={t}
            x1={inner.x} y1={inner.y}
            x2={outer.x} y2={outer.y}
            stroke="rgba(16,36,31,0.15)"
            strokeWidth="2"
            strokeLinecap="round"
          />
        );
      })}

      {/* ── Tick % labels (further out, clear of track) ── */}
      {ticks.map((t) => {
        const pos = polarToCartesian(cx, cy, r + 26, startAngle + (t / 100) * sweepAngle);
        return (
          <text
            key={`lbl-${t}`}
            x={pos.x} y={pos.y}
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

      {/* ── Zone colored labels (inside arc, well clear of needle) ── */}
      {zones.map((zone) => {
        const midPct = (zone.from + zone.to) / 2;
        const angle  = startAngle + (midPct / 100) * sweepAngle;
        const pos    = polarToCartesian(cx, cy, r - 34, angle);
        return (
          <text
            key={zone.label}
            x={pos.x} y={pos.y}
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

      {/* ── Needle ── */}
      <line
        x1={cx} y1={cy}
        x2={needleEnd.x} y2={needleEnd.y}
        stroke={zoneColor}
        strokeWidth="3"
        strokeLinecap="round"
        filter="url(#needleGlow)"
        style={{ transition: 'stroke 0.4s ease' }}
      />

      {/* ── Needle pivot ── */}
      <circle cx={cx} cy={cy} r="9"  fill={zoneColor} style={{ transition: 'fill 0.4s ease' }} />
      <circle cx={cx} cy={cy} r="4.5" fill="white" />

      {/* ── Percentage readout — fixed position inside SVG, below pivot ── */}
      <text
        x={cx} y={cy + 42}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="30"
        fontWeight="700"
        fill={zoneColor}
        fontFamily="'JetBrains Mono', monospace"
        style={{ transition: 'fill 0.4s ease' }}
      >
        {animatedPct.toFixed(1)}%
      </text>
      <text
        x={cx} y={cy + 64}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="11"
        fill="rgba(16,36,31,0.40)"
        fontFamily="inherit"
      >
        risk probability
      </text>
    </svg>
  );
}


/* ── Category badge with icon ── */
function CategoryBadge({ category }) {
  const config = {
    'High Risk':     { Icon: TrendingUp,  color: '#E1483D', bg: 'rgba(225,72,61,0.1)',  label: 'Elevated Risk Detected' },
    'Moderate Risk': { Icon: Minus,        color: '#F59E0B', bg: 'rgba(245,158,11,0.1)', label: 'Moderate Risk Detected' },
    'Low Risk':      { Icon: TrendingDown, color: '#2DD4B4', bg: 'rgba(45,212,180,0.1)', label: 'Low Risk Detected' },
  };
  const c = config[category] || config['Low Risk'];
  return (
    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-3" style={{ backgroundColor: c.bg }}>
      <c.Icon size={13} style={{ color: c.color }} />
      <span className="text-xs font-semibold" style={{ color: c.color }}>{c.label}</span>
    </div>
  );
}

/* ── Animated horizontal bar for feature importance ── */
function ImportanceBar({ feature, importance, maxImportance, barColor, delay }) {
  const [width, setWidth] = useState(0);
  const pct = maxImportance > 0 ? (importance / maxImportance) * 100 : 0;

  useEffect(() => {
    const timer = setTimeout(() => setWidth(pct), 100 + delay);
    return () => clearTimeout(timer);
  }, [pct, delay]);

  return (
    <div className="flex items-center gap-3">
      <span className="font-body text-xs w-40 flex-shrink-0 text-right" style={{ color: 'var(--muted)' }}>
        {feature}
      </span>
      <div className="flex-1 h-3 rounded-full" style={{ backgroundColor: 'rgba(16,36,31,0.06)' }}>
        <div
          className="h-full rounded-full"
          style={{
            width: `${width}%`,
            backgroundColor: barColor,
            transition: 'width 0.8s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
      </div>
      <span className="font-mono text-xs w-14 text-right" style={{ color: barColor }}>
        {(importance * 100).toFixed(1)}%
      </span>
    </div>
  );
}

function Result() {
  const location = useLocation();
  const navigate = useNavigate();
  const result   = location.state?.result;
  const inputData = location.state?.inputData;
  const diseaseType = location.state?.diseaseType;

  /* ── Set page title ── */
  useEffect(() => {
    document.title = 'VitalCheck — Your Results';
  }, []);

  /* ── Build personalized tips ── */
  const tips = [];
  if (inputData) {
    if (inputData.BMI >= 30) tips.push({ icon: '⚖️', title: 'Weight Management', text: `Your BMI of ${inputData.BMI} is in the obese range. Even losing 5–10% of body weight can significantly reduce your risk.` });
    if (inputData.BMI >= 25 && inputData.BMI < 30) tips.push({ icon: '⚖️', title: 'Weight Watch', text: `Your BMI of ${inputData.BMI} is in the overweight range. Small dietary changes and regular exercise can help.` });
    if (inputData.Smoker === 1) tips.push({ icon: '🚭', title: 'Quit Smoking', text: 'Smoking is one of the strongest modifiable risk factors. Quitting reduces heart disease risk by 50% within one year.' });
    if (inputData.PhysActivity === 0) tips.push({ icon: '🏃', title: 'Get Moving', text: 'You reported low physical activity. The WHO recommends at least 150 minutes of moderate exercise per week.' });
    if (inputData.HighBP === 1) tips.push({ icon: '💉', title: 'Blood Pressure', text: 'High blood pressure is a major risk factor. Regular monitoring and medication adherence can make a big difference.' });
    if (inputData.HighChol === 1) tips.push({ icon: '🩸', title: 'Cholesterol', text: 'High cholesterol contributes to plaque buildup. Consider a heart-healthy diet rich in omega-3 fatty acids.' });
    if (inputData.GenHlth >= 4) tips.push({ icon: '🏥', title: 'General Health', text: 'You rated your general health as poor. Regular check-ups and preventive care can help improve your overall well-being.' });
    if (inputData.HvyAlcoholConsump === 1) tips.push({ icon: '🍷', title: 'Alcohol Intake', text: 'Heavy alcohol consumption increases health risks. Consider reducing intake to moderate levels.' });
    if (diseaseType === 'diabetes' && inputData.Fruits === 0 && inputData.Veggies === 0) tips.push({ icon: '🥗', title: 'Diet', text: 'Low fruit and vegetable intake is linked to higher diabetes risk. Aim for 5 servings per day.' });
    if (diseaseType === 'heart' && inputData.Stroke === 1) tips.push({ icon: '🧠', title: 'Stroke History', text: 'A prior stroke significantly increases heart disease risk. Work closely with your cardiologist.' });
  }

  /* ── PDF export — pure jsPDF, no html2canvas ── */
  const handleDownloadPDF = () => {
    const toastId = toast.loading('Generating your PDF report…');
    try {
      const isHighRisk   = result.category === 'High Risk';
      const pct          = parseFloat((result.probability * 100).toFixed(1));
      const accentR      = isHighRisk ? [225, 72, 61]  : [45, 212, 180];
      const accentLight  = isHighRisk ? [255, 235, 234] : [230, 255, 250];

      const pdf  = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const W    = pdf.internal.pageSize.getWidth();   // 210
      const H    = pdf.internal.pageSize.getHeight();  // 297

      /* ── 1. Dark header band ── */
      pdf.setFillColor(13, 46, 42);
      pdf.rect(0, 0, W, 28, 'F');

      pdf.setTextColor(45, 212, 180);
      pdf.setFontSize(18);
      pdf.setFont('helvetica', 'bold');
      pdf.text('VitalCheck', 14, 13);

      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'normal');
      pdf.text('AI-Powered Health Risk Report', 14, 21);

      const dateStr = new Date().toLocaleDateString('en-US', { dateStyle: 'long' });
      pdf.setTextColor(150, 200, 190);
      pdf.setFontSize(8);
      pdf.text(dateStr, W - 14, 21, { align: 'right' });

      /* ── 2. Result card ── */
      const cardX = 14, cardY = 36, cardW = W - 28, cardH = 110;

      // Card shadow (grey rect behind)
      pdf.setFillColor(220, 225, 230);
      pdf.roundedRect(cardX + 1, cardY + 1, cardW, cardH, 6, 6, 'F');

      // Card background
      pdf.setFillColor(255, 255, 255);
      pdf.roundedRect(cardX, cardY, cardW, cardH, 6, 6, 'F');

      // Accent top strip
      pdf.setFillColor(...accentR);
      pdf.roundedRect(cardX, cardY, cardW, 24, 6, 6, 'F');
      pdf.setFillColor(...accentR);
      pdf.rect(cardX, cardY + 18, cardW, 6, 'F'); // square off bottom of strip

      // Category label
      pdf.setTextColor(255, 255, 255);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(18);
      pdf.text(result.category, W / 2, cardY + 14, { align: 'center' });

      // Disease type tag
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(255, 255, 255);
      pdf.text('YOUR RESULT', W / 2, cardY + 21, { align: 'center' });

      // Big probability number
      pdf.setTextColor(...accentR);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(42);
      pdf.text(`${pct}%`, W / 2, cardY + 52, { align: 'center' });

      pdf.setTextColor(120, 130, 140);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9);
      pdf.text('estimated risk probability', W / 2, cardY + 59, { align: 'center' });

      /* Progress bar */
      const barX = cardX + 12, barY = cardY + 65, barW = cardW - 24, barH = 5;
      pdf.setFillColor(230, 235, 240);
      pdf.roundedRect(barX, barY, barW, barH, 2, 2, 'F');
      pdf.setFillColor(...accentR);
      const fillW = Math.max(4, (pct / 100) * barW);
      pdf.roundedRect(barX, barY, fillW, barH, 2, 2, 'F');

      /* Risk level label */
      const levelColor = isHighRisk ? [200, 60, 50] : [30, 160, 130];
      pdf.setTextColor(...levelColor);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(10);
      pdf.text(`Risk Level: ${result.category}`, W / 2, cardY + 82, { align: 'center' });

      /* Disclaimer inside card */
      pdf.setFillColor(...accentLight);
      pdf.roundedRect(cardX + 10, cardY + 88, cardW - 20, 14, 3, 3, 'F');
      pdf.setTextColor(100, 110, 120);
      pdf.setFont('helvetica', 'italic');
      pdf.setFontSize(7.5);
      pdf.text(
        'This is not a medical diagnosis. Please consult a qualified doctor for evaluation.',
        W / 2, cardY + 97,
        { align: 'center' }
      );

      /* ── 3. Info section ── */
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

      pdfTips.forEach((tip, i) => {
        pdf.text(tip, 22, infoY + 24 + i * 9);
      });

      /* ── 4. Footer ── */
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
      pdf.text('vitalcheck.app', W - 14, H - 5, { align: 'right' });

      pdf.save(`VitalCheck-Report-${Date.now()}.pdf`);
      toast.success('PDF downloaded! 📄', { id: toastId });
    } catch (err) {
      console.error('PDF error:', err);
      toast.error('Could not generate PDF: ' + err.message, { id: toastId });
    }
  };

  if (!result) {
    return (
      <PageBackground>
        <div className="min-h-screen flex items-center justify-center px-4">
          <div className="bg-white rounded-2xl shadow-sm border border-vital-ink/5 p-8 text-center max-w-sm">
            <p className="font-body text-vital-ink/60 mb-4">No result to show. Please submit the form first.</p>
            <button
              onClick={() => navigate('/dashboard')}
              className="bg-vital-deep text-white font-body font-medium px-5 py-2.5 rounded-xl"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </PageBackground>
    );
  }

  const isHighRisk  = result.category === 'High Risk';
  const isMedRisk   = result.category === 'Moderate Risk';
  const pct         = (result.probability * 100).toFixed(1);

  const accentColor = isHighRisk ? '#E1483D' : isMedRisk ? '#F59E0B' : '#2DD4B4';

  const interpretation = isHighRisk
    ? { icon: '⚠️', title: 'Immediate Action Recommended', body: 'Your responses suggest elevated risk factors. Please schedule a consultation with your healthcare provider and focus on lifestyle improvements.' }
    : isMedRisk
    ? { icon: '📋', title: 'Monitor Closely', body: 'Your risk is moderate. Consider lifestyle adjustments — better diet, regular exercise, and yearly check-ups can significantly reduce your risk.' }
    : { icon: '✅', title: 'Keep Up the Good Work', body: 'Your responses indicate a lower risk profile. Maintain your healthy habits and continue regular check-ups to stay on track.' };

  /* ── Feature importance data ── */
  const featureImportance = result.featureImportance;
  const maxImportance = featureImportance && featureImportance.length > 0
    ? Math.max(...featureImportance.map(f => f.importance))
    : 0;
  const barColor = isHighRisk ? '#FF6B5E' : '#2DD4B4';

  return (
    <PageBackground>
      <div className="min-h-screen flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md space-y-4">

          {/* ── Main Result Card ── */}
          <div className="bg-white rounded-3xl shadow-xl shadow-vital-deep/5 border border-vital-ink/5 overflow-hidden">

            {/* Header strip */}
            <div
              className="px-8 pt-7 pb-5 text-center relative overflow-hidden"
              style={{
                background: isHighRisk
                  ? 'linear-gradient(135deg, #E1483D, #FF6B5E)'
                  : isMedRisk
                  ? 'linear-gradient(135deg, #D97706, #F59E0B)'
                  : 'linear-gradient(135deg, #0B3D3A, #2DD4B4)',
              }}
            >
              <div
                className="absolute inset-0 opacity-[0.07]"
                style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '18px 18px' }}
              />
              <div className="relative z-10">
                <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-3">
                  {isHighRisk ? <AlertTriangle className="text-white" size={26} /> : <CheckCircle2 className="text-white" size={26} />}
                </div>
                <p className="font-body text-white/70 text-xs uppercase tracking-widest mb-1">Health Risk Assessment</p>
                <h1 className="font-display text-2xl font-semibold text-white">{result.category}</h1>
              </div>
            </div>

            {/* Gauge + body */}
            <div className="px-6 pt-6 pb-4 text-center" style={{ backgroundColor: 'var(--surface)' }}>
              <CategoryBadge category={result.category} />

              {/* THE ANIMATED GAUGE */}
              <div className="flex justify-center my-2">
                <RiskGauge percentage={parseFloat(pct)} />
              </div>

              {/* ECG pulse line */}
              <PulseLine color={accentColor} glow className="h-8 w-full mb-5" />

              {/* Interpretation card */}
              <div
                className="rounded-2xl px-5 py-4 mb-5 text-left"
                style={{ backgroundColor: 'var(--surface2)', border: `1px solid ${accentColor}22` }}
              >
                <div className="flex items-start gap-3">
                  <span className="text-xl mt-0.5">{interpretation.icon}</span>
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

              {/* ── Personalized Health Tips ── */}
              {tips.length > 0 && (
                <div
                  className="rounded-2xl px-5 py-4 mb-5 text-left"
                  style={{ backgroundColor: 'var(--surface2)', border: `1px solid ${accentColor}22` }}
                >
                  <h3 className="font-body text-sm font-semibold mb-3" style={{ color: 'var(--ink)' }}>
                    💡 Personalized Health Tips
                  </h3>
                  <div className="space-y-3">
                    {tips.map((tip, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-3 rounded-xl px-4 py-3"
                        style={{ backgroundColor: 'rgba(16,36,31,0.03)', border: '1px solid rgba(16,36,31,0.06)' }}
                      >
                        <span className="text-lg mt-0.5 flex-shrink-0">{tip.icon}</span>
                        <div>
                          <p className="font-body text-xs font-semibold mb-0.5" style={{ color: accentColor }}>
                            {tip.title}
                          </p>
                          <p className="font-body text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                            {tip.text}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ── What Influenced Your Score — Feature Importance ── */}
              {featureImportance && featureImportance.length > 0 && (
                <div
                  className="rounded-2xl px-5 py-4 mb-5 text-left"
                  style={{ backgroundColor: 'var(--surface2)', border: `1px solid ${accentColor}22` }}
                >
                  <h3 className="font-body text-sm font-semibold mb-4" style={{ color: 'var(--ink)' }}>
                    🔍 What Influenced Your Score
                  </h3>
                  <div className="space-y-2.5">
                    {featureImportance.map((f, i) => (
                      <ImportanceBar
                        key={f.feature}
                        feature={f.feature}
                        importance={f.importance}
                        maxImportance={maxImportance}
                        barColor={barColor}
                        delay={i * 120}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Disclaimer */}
              <div className="rounded-xl px-4 py-3 mb-5" style={{ backgroundColor: 'rgba(16,36,31,0.04)' }}>
                <p className="font-body text-xs leading-relaxed flex items-center justify-center gap-1.5" style={{ color: 'var(--muted)' }}>
                  <Activity size={11} />
                  Not a medical diagnosis. Consult a qualified doctor for evaluation.
                </p>
              </div>

              {/* Action buttons */}
              <div className="flex gap-3 mb-3">
                <button
                  id="btn-dashboard"
                  onClick={() => navigate('/dashboard')}
                  className="flex-1 flex items-center justify-center gap-2 bg-vital-deep text-white
                             font-body font-medium py-3 rounded-xl
                             hover:bg-vital-deep/90 active:scale-[0.98] transition-all"
                >
                  <ArrowLeft size={16} />
                  Dashboard
                </button>
                <button
                  id="btn-history"
                  onClick={() => navigate('/history')}
                  className="flex-1 flex items-center justify-center gap-2 bg-vital-ink/5 text-vital-ink
                             font-body font-medium py-3 rounded-xl
                             hover:bg-vital-ink/10 active:scale-[0.98] transition-all"
                >
                  <RefreshCw size={16} />
                  History
                </button>
              </div>

              {/* PDF Download */}
              <button
                id="btn-download-pdf"
                onClick={handleDownloadPDF}
                className="w-full flex items-center justify-center gap-2 font-body font-medium py-3 rounded-xl border-2 active:scale-[0.98] transition-all"
                style={{ borderColor: `${accentColor}44`, color: accentColor }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = `${accentColor}0D`}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <Download size={16} />
                Download PDF Report
              </button>
            </div>
          </div>

          {/* ── Risk Scale Reference Card ── */}
          <div className="bg-white rounded-2xl border border-vital-ink/5 shadow-sm px-6 py-5">
            <h2 className="font-body text-sm font-semibold mb-4" style={{ color: 'var(--ink)' }}>📊 Risk Scale Reference</h2>
            <div className="space-y-3">
              {[
                { label: 'Low Risk',  range: '0 – 35%',    color: '#2DD4B4', note: 'Keep up healthy habits' },
                { label: 'Moderate', range: '35 – 65%',   color: '#F59E0B', note: 'Consider lifestyle adjustments' },
                { label: 'High Risk', range: '65 – 100%',  color: '#E1483D', note: 'Consult a doctor soon' },
              ].map((z) => (
                <div key={z.label} className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: z.color }} />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold" style={{ color: z.color }}>{z.label}</span>
                      <span className="text-xs font-mono" style={{ color: 'var(--muted)' }}>{z.range}</span>
                    </div>
                    <p className="text-xs" style={{ color: 'var(--muted)' }}>{z.note}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-body" style={{ color: 'var(--muted)' }}>Your score:</span>
                <span className="text-sm font-mono font-bold" style={{ color: accentColor }}>{pct}% — {result.category}</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </PageBackground>
  );
}

export default Result;
