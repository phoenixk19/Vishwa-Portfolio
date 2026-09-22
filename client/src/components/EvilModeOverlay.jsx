import { useEffect, useState } from 'react';
import { useTheme } from '../context/ThemeContext';

export default function EvilModeOverlay() {
  const { isEvil } = useTheme();
  const [badgeVisible, setBadgeVisible] = useState(false);

  useEffect(() => {
    if (isEvil) {
      setBadgeVisible(true);
    } else {
      setBadgeVisible(false);
    }
  }, [isEvil]);

  return (
    <>
      <div id="evil-flash" className="evil-flash-overlay" aria-hidden="true"></div>
      
      <div className={`fixed top-[90px] right-[20px] z-[2000] px-[14px] py-[8px] bg-red-500/12 border border-red-500/40 text-[#ff0044] text-[8px] tracking-[0.2em] transition-all duration-500 ${badgeVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-[120px]'}`}>
        ⚠ EVIL MODE ACTIVE
      </div>

      <div id="easter-egg-hint" className="fixed bottom-[30px] left-1/2 -translate-x-1/2 z-[2000] px-[20px] py-[10px] border border-red-500/40 bg-[#050000]/90 text-red-500/70 text-[9px] tracking-[0.18em] opacity-0 transition-all duration-500 pointer-events-none">
        🔴 Keep clicking...
      </div>
    </>
  );
}
