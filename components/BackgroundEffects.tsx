import React from 'react';
import { useThemeStore } from '../store/theme';

/**
 * Full-screen animated background effects.
 * Adapts opacity and colors based on current theme.
 */
export const BackgroundEffects: React.FC = () => {
  const { theme } = useThemeStore();
  const isDark = theme === 'dark';

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      {/* Base gradient */}
      <div
        className="absolute inset-0 transition-all duration-500"
        style={{
          background: isDark
            ? 'linear-gradient(180deg, #120800 0%, #0a0502 30%, #080300 60%, #0a0400 100%)'
            : 'linear-gradient(180deg, #f8f6f3 0%, #f5f5f4 30%, #f0eeec 60%, #f5f5f4 100%)',
        }}
      />

      {/* Animated wave layers */}
      <svg
        className="absolute inset-0 w-full h-full transition-opacity duration-500"
        style={{ opacity: isDark ? 1 : 0.4 }}
        preserveAspectRatio="none"
        viewBox="0 0 1440 900"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="waveGrad1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f97316" stopOpacity={isDark ? 0.18 : 0.08} />
            <stop offset="50%" stopColor="#ea580c" stopOpacity={isDark ? 0.10 : 0.04} />
            <stop offset="100%" stopColor="#7c2d12" stopOpacity={isDark ? 0.03 : 0.01} />
          </linearGradient>
          <linearGradient id="waveGrad2" x1="0" y1="0" x2="1" y2="0.8">
            <stop offset="0%" stopColor="#fb923c" stopOpacity={isDark ? 0.14 : 0.06} />
            <stop offset="60%" stopColor="#f97316" stopOpacity={isDark ? 0.06 : 0.02} />
            <stop offset="100%" stopColor={isDark ? "#000000" : "#f5f5f4"} stopOpacity={0} />
          </linearGradient>
          <linearGradient id="waveGrad3" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor="#f97316" stopOpacity={isDark ? 0.12 : 0.05} />
            <stop offset="100%" stopColor="#7c2d12" stopOpacity={isDark ? 0.06 : 0.02} />
          </linearGradient>
          <linearGradient id="waveGrad4" x1="0" y1="0.5" x2="1" y2="0">
            <stop offset="0%" stopColor="#c2410c" stopOpacity={isDark ? 0.15 : 0.06} />
            <stop offset="50%" stopColor="#f97316" stopOpacity={isDark ? 0.08 : 0.03} />
            <stop offset="100%" stopColor="#7c2d12" stopOpacity={isDark ? 0.02 : 0.01} />
          </linearGradient>
          <linearGradient id="waveGrad5" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fb923c" stopOpacity={isDark ? 0.10 : 0.04} />
            <stop offset="100%" stopColor="#ea580c" stopOpacity={isDark ? 0.04 : 0.02} />
          </linearGradient>
        </defs>

        <path d="M0,250 C180,180 360,350 540,280 C720,210 900,380 1080,300 C1260,220 1380,340 1440,280 L1440,900 L0,900 Z" fill="url(#waveGrad1)">
          <animateTransform attributeName="transform" type="translate" values="0,0;-40,12;0,0" dur="22s" repeatCount="indefinite" />
        </path>
        <path d="M0,450 C240,380 400,520 660,440 C920,360 1100,500 1440,420 L1440,900 L0,900 Z" fill="url(#waveGrad2)">
          <animateTransform attributeName="transform" type="translate" values="0,0;30,-15;0,0" dur="18s" repeatCount="indefinite" />
        </path>
        <path d="M0,620 C200,560 480,680 720,600 C960,520 1200,660 1440,590 L1440,900 L0,900 Z" fill="url(#waveGrad3)">
          <animateTransform attributeName="transform" type="translate" values="0,0;-25,10;0,0" dur="25s" repeatCount="indefinite" />
        </path>
        <path d="M0,120 C180,200 420,80 720,160 C1020,240 1260,100 1440,180 L1440,0 L0,0 Z" fill="url(#waveGrad4)">
          <animateTransform attributeName="transform" type="translate" values="0,0;20,-10;0,0" dur="20s" repeatCount="indefinite" />
        </path>
        <path d="M0,350 C300,300 500,420 800,340 C1100,260 1300,400 1440,350 L1440,650 C1200,600 900,700 600,620 C300,540 100,650 0,600 Z" fill="url(#waveGrad5)">
          <animateTransform attributeName="transform" type="translate" values="0,0;35,-8;-15,5;0,0" dur="28s" repeatCount="indefinite" />
        </path>
      </svg>

      {/* Ambient glow spots */}
      <div
        className="absolute top-[8%] left-[3%] w-[600px] h-[600px] rounded-full transition-opacity duration-500"
        style={{
          background: `radial-gradient(circle, rgba(249,115,22,${isDark ? 0.14 : 0.06}) 0%, rgba(249,115,22,${isDark ? 0.04 : 0.02}) 50%, transparent 70%)`,
        }}
      />
      <div
        className="absolute bottom-[5%] right-[8%] w-[550px] h-[550px] rounded-full transition-opacity duration-500"
        style={{
          background: `radial-gradient(circle, rgba(234,88,12,${isDark ? 0.12 : 0.05}) 0%, rgba(234,88,12,${isDark ? 0.03 : 0.01}) 50%, transparent 70%)`,
        }}
      />
      <div
        className="absolute top-[40%] left-[50%] w-[700px] h-[400px] rounded-full -translate-x-1/2 transition-opacity duration-500"
        style={{
          background: `radial-gradient(ellipse, rgba(249,115,22,${isDark ? 0.06 : 0.03}) 0%, transparent 65%)`,
        }}
      />

      {/* SVG noise texture */}
      <svg className="absolute inset-0 w-full h-full" style={{ opacity: isDark ? 0.018 : 0.01 }}>
        <filter id="noise">
          <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#noise)" />
      </svg>

      {/* Vignette */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          background: isDark
            ? 'radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.35) 100%)'
            : 'radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.05) 100%)',
        }}
      />
    </div>
  );
};
