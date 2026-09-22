import { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [isEvil, setIsEvil] = useState(() => localStorage.getItem('evilMode') === 'true');

  useEffect(() => {
    document.documentElement.classList.toggle('evil-mode', isEvil);
    document.body.classList.toggle('evil-mode', isEvil);
    localStorage.setItem('evilMode', isEvil);
  }, [isEvil]);

  const toggleEvil = () => setIsEvil(prev => !prev);

  return (
    <ThemeContext.Provider value={{ isEvil, toggleEvil }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
