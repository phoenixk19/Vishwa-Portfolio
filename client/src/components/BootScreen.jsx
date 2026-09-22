import { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';

export default function BootScreen() {
  const [bootValue, setBootValue] = useState(0);
  const [hidden, setHidden] = useState(false);
  const { isEvil } = useTheme();

  useEffect(() => {
    const timer = setInterval(() => {
      setBootValue(prev => {
        const next = prev + Math.ceil(Math.random() * 13);
        if (next >= 100) {
          clearInterval(timer);
          setTimeout(() => setHidden(true), 1500);
          return 100;
        }
        return next;
      });
    }, 90);
    
    return () => clearInterval(timer);
  }, []);

  if (hidden) return null;

  return (
    <div className="boot-screen" aria-hidden="true" style={{ opacity: bootValue === 100 ? 0 : 1, visibility: bootValue === 100 ? 'hidden' : 'visible', transition: 'all .7s' }}>
      <div className="boot-terminal">
        {isEvil ? (
          <>
            <div className="boot-line" style={{ animationDelay: '0s' }}>[SYS] Initializing dark profile...</div>
            <div className="boot-line" style={{ animationDelay: '0.22s' }}>[WARN] Security protocols bypassed</div>
            <div className="boot-line" style={{ animationDelay: '0.44s' }}>[EXEC] Loading shadow matrix</div>
            <div className="boot-line" style={{ animationDelay: '0.66s' }}>[OK] Evil engine online — proceed with caution</div>
          </>
        ) : (
          <>
            <div className="boot-line" style={{ animationDelay: '0s' }}>[SYS] Initializing developer profile...</div>
            <div className="boot-line" style={{ animationDelay: '0.22s' }}>[OK] Loading projects</div>
            <div className="boot-line" style={{ animationDelay: '0.44s' }}>[OK] Connecting skill matrix</div>
            <div className="boot-line" style={{ animationDelay: '0.66s' }}>[OK] Starting motion engine</div>
          </>
        )}
        <div className="boot-progress">
          <span></span>
        </div>
        <div className="boot-percent">{bootValue}%</div>
      </div>
    </div>
  );
}
