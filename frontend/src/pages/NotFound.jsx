import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import PageBackground from '../components/PageBackground';
import PulseLine from '../components/PulseLine';

function NotFound() {
  useEffect(() => {
    document.title = 'VitalCheck — Page Not Found';
  }, []);

  const isLoggedIn = Boolean(localStorage.getItem('token'));

  return (
    <PageBackground>
      <div className="min-h-screen flex items-center justify-center px-6 py-12">
        <div className="max-w-md w-full text-center animate-fade-up">
          <p className="font-display text-8xl font-semibold text-vital-teal/25 select-none mb-2">
            404
          </p>
          <PulseLine color="#9CA3AF" className="h-12 w-56 mx-auto mb-6 opacity-60" />
          <h1 className="font-display text-2xl font-semibold text-vital-ink mb-2">
            Page not found
          </h1>
          <p className="font-body text-sm text-vital-ink/50 mb-8 leading-relaxed">
            The page you're looking for doesn't exist or has been moved.
          </p>
          <Link
            to={isLoggedIn ? '/dashboard' : '/'}
            className="inline-flex items-center gap-2 bg-vital-deep text-white font-body font-medium text-sm
                       px-6 py-3 rounded-xl shadow-lg shadow-vital-deep/20
                       hover:bg-vital-deep/90 active:scale-[0.98] transition-all"
          >
            <ArrowLeft size={16} />
            {isLoggedIn ? 'Back to Dashboard' : 'Back to Home'}
          </Link>
        </div>
      </div>
    </PageBackground>
  );
}

export default NotFound;
