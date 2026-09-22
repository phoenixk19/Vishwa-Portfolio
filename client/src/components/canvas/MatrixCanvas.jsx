import { useEffect, useRef } from 'react';
import { useTheme } from '../../context/ThemeContext';

export default function MatrixCanvas() {
  const canvasRef = useRef(null);
  const { isEvil } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    let matrixColumns = [];
    const glyphs = "01{}[]<>/\\$#&*+=NODEJSREACTNEXTSUPABASEMONGO";
    
    const resizeMatrix = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const fontSize = 15;
      matrixColumns = Array.from({ length: Math.ceil(window.innerWidth / fontSize) }, () => Math.random() * -80);
    };

    let animationFrameId;
    const drawMatrix = () => {
      const isRed = isEvil;
      const primaryColor = isRed ? '#ff0044' : '#61ffad';
      const accentColor = isRed ? '#ff2200' : '#1de879';
      const bgFill = isRed ? 'rgba(8, 0, 0, 0.07)' : 'rgba(2, 8, 7, 0.085)';

      ctx.fillStyle = bgFill;
      ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.font = "12px 'JetBrains Mono', monospace";
      
      matrixColumns.forEach((y, index) => {
        const char = glyphs[Math.floor(Math.random() * glyphs.length)];
        ctx.fillStyle = Math.random() > 0.985 ? accentColor : primaryColor;
        ctx.fillText(char, index * 15, y * 15);
        if (y * 15 > window.innerHeight && Math.random() > 0.975) matrixColumns[index] = 0;
        matrixColumns[index] += 0.34;
      });
      animationFrameId = requestAnimationFrame(drawMatrix);
    };

    window.addEventListener('resize', resizeMatrix);
    resizeMatrix();
    drawMatrix();

    return () => {
      window.removeEventListener('resize', resizeMatrix);
      cancelAnimationFrame(animationFrameId);
    };
  }, [isEvil]);

  return <canvas id="matrixCanvas" ref={canvasRef} className="canvas-layer z-[-4] opacity-25" aria-hidden="true" />;
}
