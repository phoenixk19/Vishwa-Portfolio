import { useEffect, useState } from 'react';
import { usePortfolio } from '../hooks/usePortfolio';
import { useEasterEgg } from '../hooks/useEasterEgg';
import { useTheme } from '../context/ThemeContext';

import BootScreen from '../components/BootScreen';
import Cursor from '../components/Cursor';
import EvilModeOverlay from '../components/EvilModeOverlay';
import MatrixCanvas from '../components/canvas/MatrixCanvas';
import ParticleCanvas from '../components/canvas/ParticleCanvas';
import CodeCanvas from '../components/canvas/CodeCanvas';

import Hero from '../components/sections/Hero';
import About from '../components/sections/About';
import Experience from '../components/sections/Experience';
import Skills from '../components/sections/Skills';
import Projects from '../components/sections/Projects';
import Education from '../components/sections/Education';
import Contact from '../components/sections/Contact';

export default function Home() {
  const { data, loading, error } = usePortfolio();
  const { handleBrandClick } = useEasterEgg();
  const { isEvil } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(maxScroll ? (window.scrollY / maxScroll) * 100 : 0);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (loading) return <BootScreen />;
  if (error) return <div className="h-screen grid place-items-center text-accent">Error loading data: {error}</div>;
  if (!data) return null;

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
    document.body.classList.toggle('overflow-hidden', !menuOpen);
  };

  const closeMenu = () => {
    setMenuOpen(false);
    document.body.classList.remove('overflow-hidden');
  };

  return (
    <>
      <BootScreen />
      <Cursor />
      <EvilModeOverlay />

      {/* Canvas layers */}
      <MatrixCanvas />
      <CodeCanvas />
      <ParticleCanvas />
      <div className="noise" aria-hidden="true"></div>
      <div className="scanline" aria-hidden="true"></div>
      
      {/* Scroll Progress */}
      <div 
        className="fixed top-0 left-0 z-[1000] h-[2px] bg-gradient-to-r from-accent to-accent2 shadow-[0_0_18px_var(--accent)]" 
        style={{ width: `${scrollProgress}%` }} 
      />

      {/* Header */}
      <header className={`site-header ${scrolled ? 'scrolled' : ''}`}>
        
        <a href="#home" className="brand magnetic" onClick={closeMenu}>
          <span 
            onClick={(e) => { e.preventDefault(); handleBrandClick(); }}
            className={`brand-mark ${isEvil ? 'animate-[evilPulse_1.2s_ease-in-out_infinite]' : ''}`}
            title="👀 Try clicking me 5× fast..."
          >
            VB
          </span>
          <span className="brand-copy">
            {data.meta.siteName.split('.')[0]}<span>.{data.meta.siteName.split('.')[1]}</span>
          </span>
        </a>

        <button 
          className={`menu-toggle ${menuOpen ? 'active' : ''}`}
          onClick={toggleMenu}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <nav className={`nav ${menuOpen ? 'open' : ''}`}>
          <a href="#about" onClick={closeMenu}>01/About</a>
          <a href="#experience" onClick={closeMenu}>02/Experience</a>
          <a href="#skills" onClick={closeMenu}>03/Skills</a>
          <a href="#projects" onClick={closeMenu}>04/Projects</a>
          <a href="#contact" onClick={closeMenu} className="nav-cta">Initialize Contact</a>
        </nav>
      </header>

      <main>
        <Hero data={data.hero} />
        
        {/* Marquee */}
        <div className="marquee-wrap">
          <div className="marquee">
            {data.marquee.map((item, i) => (
              <span key={`m1-${i}`}>
                {item} <i>◆</i>
              </span>
            ))}
            {/* Duplicate for seamless scroll */}
            {data.marquee.map((item, i) => (
              <span key={`m2-${i}`}>
                {item} <i>◆</i>
              </span>
            ))}
          </div>
        </div>

        <About data={data.about} />
        <Experience data={data.experience} />
        <Skills data={data.skills} />
        <Projects data={data.projects} />
        <Education data={data.education} />
        <Contact data={data.contact} />
      </main>

      <footer>
        <div>
          <span>© {new Date().getFullYear()} <b style={{fontWeight: 'bold'}}>{data.hero.name}</b></span>
          <span>ENGINEERED WITH REACT • VITE</span>
        </div>
        <a href="#home">BACK TO ROOT ↑</a>
      </footer>

      <div id="toast" className="toast" role="status" aria-live="polite"></div>
    </>
  );
}
