import { useEffect, useState } from 'react';

export function useSlowLoading(loading, delayMs = 4000) {
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    if (!loading) {
      setIsSlow(false);
      return;
    }
    const timer = setTimeout(() => setIsSlow(true), delayMs);
    return () => clearTimeout(timer);
  }, [loading, delayMs]);

  return isSlow;
}
