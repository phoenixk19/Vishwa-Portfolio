import { useEffect, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';

export default function Hero({ data }) {
  const { isEvil } = useTheme();
  const [typewriterText, setTypewriterText] = useState('');
  
  useEffect(() => {
    let timeoutId;
    let isDeleting = false;
    let loopNum = 0;
    let typingSpeed = 50;

    const tick = () => {
      const strings = isEvil
        ? (data.evilTypewriterPhrases?.length ? data.evilTypewriterPhrases : ['evil mode active'])
        : (data.typewriterPhrases?.length ? data.typewriterPhrases : ['building...']);
      const i = loopNum % strings.length;
      const fullText = strings[i];

      setTypewriterText(prev => {
        if (isDeleting) return fullText.substring(0, prev.length - 1);
        return fullText.substring(0, prev.length + 1);
      });

      typingSpeed = isDeleting ? 25 : 50;

      if (!isDeleting && typewriterText === fullText) {
        typingSpeed = 2000;
        isDeleting = true;
      } else if (isDeleting && typewriterText === '') {
        isDeleting = false;
        loopNum++;
        typingSpeed = 500;
      }

      timeoutId = setTimeout(tick, typingSpeed);
    };

    timeoutId = setTimeout(tick, typingSpeed);
    return () => clearTimeout(timeoutId);
  }, [typewriterText, isEvil]);

  if (!data) return null;

  return (
    <section className="hero section" id="home">
      <div className="hero-grid">
        <div className="hero-copy reveal visible">
          <div className="eyebrow"><span className="status-dot"></span> {data.statusText}</div>
          <p className="terminal-label">{data.terminalPrefix} <span>{typewriterText}</span><span className="caret">_</span></p>
          <h1 className="glitch" data-text={data.name}>{data.name}</h1>
          <h2 dangerouslySetInnerHTML={{ __html: data.title.replace('DEVELOPER', '<span>DEVELOPER</span>') }} />
          <p className="hero-description" dangerouslySetInnerHTML={{ __html: data.description }} />
          
          <div className="hero-actions">
            <a href="#projects" className="button primary magnetic"><span>Explore Projects</span><b>↗</b></a>
            <a href="#contact" className="button ghost magnetic"><span>Transmit Signal</span><b>→</b></a>
          </div>
          
          <div className="hero-stats">
            {data.stats.map((stat, i) => (
              <div key={i}><strong>{stat.value}</strong><span>{stat.label}</span></div>
            ))}
          </div>
        </div>

        <div className="hero-visual reveal visible">
          <div className="visual-orbit">
            <div className="orbit orbit-one"></div>
            <div className="orbit orbit-two"></div>
            <div className="orbit orbit-three"></div>
            <div className="core-shell">
              <div className="core-grid"></div>
              <div className="core-text">
                <span>SYSTEM CORE</span>
                <strong>VB</strong>
                <small>ONLINE</small>
              </div>
            </div>
            <div className="floating-tag tag-a">INIT()</div>
            <div className="floating-tag tag-b">AWAIT.RES()</div>
            <div className="floating-tag tag-c">PORT:8080</div>
            <div className="floating-tag tag-d">BUILD.SYS</div>
          </div>

          <div className="system-card tilt-card">
            <div className="system-card-head"><span>SYS_MONITOR</span><span className="live">● LIVE</span></div>
            {(isEvil ? data.evilSystemCard : data.systemCard)?.map((row, i) => (
              <div key={i} className="system-row">
                <span>{row.label}</span>
                <b className={row.highlight ? 'green' : ''}>{row.value}</b>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      <div className="scroll-hint">SCROLL TO DESCEND <i></i></div>
    </section>
  );
}
