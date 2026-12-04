import { useEffect, useState } from 'react';
import { HeartPulse } from 'lucide-react';
import PulseLine from './PulseLine';

function SplashScreen({ onFinish }) {
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFadeOut(true), 1700);
    const doneTimer = setTimeout(() => onFinish(), 2200);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [onFinish]);

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-vital-deep overflow-hidden
                  transition-opacity duration-500 ${fadeOut ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
    >
      {/* Ambient radial glows */}
      <div
        className="absolute inset-0 opacity-45"
        style={{
          background:
            'radial-gradient(circle at 25% 25%, #2DD4B4 0%, transparent 48%), radial-gradient(circle at 80% 78%, #FF6B5E 0%, transparent 48%)',
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      <div className="relative z-10 text-center px-6 max-w-md w-full animate-fade-up">
        <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-black/30">
          <HeartPulse className="text-vital-teal animate-pulse" size={32} />
        </div>

        <h1 className="font-display text-5xl sm:text-6xl font-semibold text-white tracking-tight mb-4">
          Vital<span className="text-vital-coral">Check</span>
        </h1>

        <PulseLine glow color="#2DD4B4" className="h-14 w-72 mx-auto mb-5" />

        <p className="font-body text-white/60 text-sm tracking-wide mb-6">
          Preventive AI health risk screening
        </p>

        {/* Smooth loading progress bar */}
        <div className="w-48 h-1 bg-white/10 rounded-full mx-auto overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-vital-teal to-vital-coral rounded-full animate-bar-fill"
            style={{ width: '100%', animationDuration: '1.65s' }}
          />
        </div>
      </div>
    </div>
  );
}

export default SplashScreen;
