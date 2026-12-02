import { useState } from 'react';
import { Calculator } from 'lucide-react';

function BmiCalculator({ onApply, accent = 'teal' }) {
  const [open, setOpen] = useState(false);
  const [heightCm, setHeightCm] = useState('170');
  const [weightKg, setWeightKg] = useState('70');

  const h = parseFloat(heightCm);
  const w = parseFloat(weightKg);
  const calculated = h > 0 && w > 0 ? +(w / ((h / 100) ** 2)).toFixed(1) : null;

  const btnAccent =
    accent === 'coral'
      ? 'text-vital-coral hover:text-vital-coral/80'
      : 'text-vital-teal hover:text-vital-teal/80';

  const applyBg =
    accent === 'coral'
      ? 'bg-vital-coral hover:bg-vital-coral/90'
      : 'bg-vital-teal hover:bg-vital-teal/90';

  return (
    <div className="mt-2">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex items-center gap-1.5 font-body text-xs font-medium transition-colors ${btnAccent}`}
      >
        <Calculator size={13} />
        {open ? 'Hide BMI Calculator' : "Don't know your BMI? Calculate it"}
      </button>

      {open && (
        <div
          className="mt-2.5 p-4 rounded-xl border border-vital-ink/10 space-y-3"
          style={{ backgroundColor: 'var(--surface2)' }}
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-body text-xs text-vital-ink/60 mb-1">Height (cm)</label>
              <input
                type="number"
                min="80"
                max="250"
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-vital-ink/10 bg-white font-mono text-sm text-vital-ink"
                placeholder="170"
              />
            </div>
            <div>
              <label className="block font-body text-xs text-vital-ink/60 mb-1">Weight (kg)</label>
              <input
                type="number"
                min="20"
                max="300"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-vital-ink/10 bg-white font-mono text-sm text-vital-ink"
                placeholder="70"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <p className="font-body text-xs text-vital-ink/60">
              Calculated BMI:{' '}
              <span className="font-mono font-semibold text-vital-ink">
                {calculated ?? '—'}
              </span>
            </p>
            <button
              type="button"
              disabled={!calculated}
              onClick={() => {
                if (calculated) {
                  onApply(Math.round(calculated));
                  setOpen(false);
                }
              }}
              className={`px-3.5 py-1.5 rounded-lg text-white font-body text-xs font-medium transition-all disabled:opacity-40 ${applyBg}`}
            >
              Use BMI
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default BmiCalculator;
