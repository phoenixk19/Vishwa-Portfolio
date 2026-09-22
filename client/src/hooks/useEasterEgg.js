import { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';
import { usePortfolio } from './usePortfolio';

export function useEasterEgg() {
  const { toggleEvil } = useTheme();
  const { data } = usePortfolio();
  const clickCountRef = useRef(0);
  const clickTimerRef = useRef(null);
  const seqRef = useRef(0);

  const SECRET_SEQ = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','KeyE'];

  useEffect(() => {
    const handleKey = (e) => {
      // Respect site setting if present
      const allowed = data?.meta?.evilModeAllowed !== false; // default true

      if (!allowed) return;

      if (e.code === SECRET_SEQ[seqRef.current]) {
        seqRef.current++;
        if (seqRef.current === SECRET_SEQ.length) {
          seqRef.current = 0;
          triggerEasterEgg();
        }
      } else {
        seqRef.current = 0;
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const triggerEasterEgg = () => {
    // Flash effect
    const flash = document.getElementById('evil-flash');
    if (flash) {
      flash.classList.add('active');
      setTimeout(() => flash.classList.remove('active'), 320);
    }
    // Shake body
    document.body.style.animation = 'evilShake 0.4s ease';
    setTimeout(() => { document.body.style.animation = ''; }, 400);
    toggleEvil();
  };

  const handleBrandClick = () => {
    const allowed = data?.meta?.evilModeAllowed !== false;
    if (!allowed) return;
    clickCountRef.current++;
    clearTimeout(clickTimerRef.current);
    if (clickCountRef.current >= 5) {
      clickCountRef.current = 0;
      triggerEasterEgg();
    } else {
      clickTimerRef.current = setTimeout(() => { clickCountRef.current = 0; }, 1800);
    }
  };

  return { handleBrandClick };
}
