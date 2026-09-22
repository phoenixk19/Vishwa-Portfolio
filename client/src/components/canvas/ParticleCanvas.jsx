import { useEffect, useRef } from 'react';
import { useTheme } from '../../context/ThemeContext';

export default function ParticleCanvas() {
  const canvasRef = useRef(null);
  const { isEvil } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    let particles = [];
    
    const resizeParticles = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(80, Math.floor(window.innerWidth / 18));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.18,
        vy: (Math.random() - 0.5) * 0.18,
        z: Math.random() * 0.8 + 0.2
      }));
    };

    let animationFrameId;
    const drawParticles = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      const r = isEvil ? '255,0,68' : '97,255,173';
      
      particles.forEach((p, i) => {
        p.x += p.vx * p.z;
        p.y += p.vy * p.z;
        if (p.x < -20) p.x = window.innerWidth + 20;
        if (p.x > window.innerWidth + 20) p.x = -20;
        if (p.y < -20) p.y = window.innerHeight + 20;
        if (p.y > window.innerHeight + 20) p.y = -20;
        
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.z * 1.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r},${0.18 + p.z * 0.26})`;
        ctx.fill();
        
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const distance = Math.hypot(p.x - q.x, p.y - q.y);
          if (distance < 125) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(${r},${(1 - distance / 125) * 0.09})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      });
      animationFrameId = requestAnimationFrame(drawParticles);
    };

    window.addEventListener('resize', resizeParticles);
    resizeParticles();
    drawParticles();

    return () => {
      window.removeEventListener('resize', resizeParticles);
      cancelAnimationFrame(animationFrameId);
    };
  }, [isEvil]);

  return <canvas id="particleCanvas" ref={canvasRef} className="canvas-layer z-[-2] opacity-70" aria-hidden="true" />;
}
