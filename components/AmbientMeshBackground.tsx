import React from 'react';
import { ThemeName } from '../types';

interface AmbientMeshBackgroundProps {
  theme?: ThemeName;
}

export const AmbientMeshBackground: React.FC<AmbientMeshBackgroundProps> = ({ theme = 'midnight' }) => {
  // Theme-specific glow colors
  const getGlowColors = () => {
    switch (theme) {
      case 'lust':
        return {
          c1: 'rgba(244, 63, 94, 0.22)',   // Rose/Pink
          c2: 'rgba(217, 70, 239, 0.20)',  // Fuchsia
          c3: 'rgba(251, 146, 60, 0.16)',  // Warm Amber
        };
      case 'neon':
        return {
          c1: 'rgba(6, 182, 212, 0.25)',   // Cyan
          c2: 'rgba(168, 85, 247, 0.22)',  // Purple
          c3: 'rgba(16, 185, 129, 0.18)',  // Emerald
        };
      case 'stealth':
        return {
          c1: 'rgba(100, 116, 139, 0.14)', // Slate
          c2: 'rgba(71, 85, 105, 0.12)',  // Muted steel
          c3: 'rgba(51, 65, 85, 0.10)',   // Deep gray
        };
      case 'cyberpunk':
        return {
          c1: 'rgba(234, 179, 8, 0.22)',   // Yellow
          c2: 'rgba(236, 72, 153, 0.24)',  // Hot Pink
          c3: 'rgba(14, 165, 233, 0.20)',  // Sky Blue
        };
      case 'glassmorphism':
        return {
          c1: 'rgba(99, 102, 241, 0.28)',  // Indigo
          c2: 'rgba(192, 132, 252, 0.24)', // Soft violet
          c3: 'rgba(56, 189, 248, 0.25)',  // Cyan ice
        };
      case 'midnight':
      default:
        return {
          c1: 'rgba(56, 189, 248, 0.24)',  // Cyan / Sky
          c2: 'rgba(139, 92, 246, 0.22)',  // Violet
          c3: 'rgba(59, 130, 246, 0.18)',  // Royal Blue
        };
    }
  };

  const colors = getGlowColors();

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* Dynamic Animated Orb 1 */}
      <div
        className="absolute -top-[10%] left-[10%] w-[50vw] h-[50vw] max-w-[650px] max-h-[650px] rounded-full blur-[100px] opacity-70 animate-float-slow transition-all duration-1000"
        style={{ background: `radial-gradient(circle, ${colors.c1} 0%, transparent 70%)` }}
      />

      {/* Dynamic Animated Orb 2 */}
      <div
        className="absolute top-[40%] -right-[10%] w-[45vw] h-[45vw] max-w-[550px] max-h-[550px] rounded-full blur-[110px] opacity-60 animate-float-reverse transition-all duration-1000"
        style={{ background: `radial-gradient(circle, ${colors.c2} 0%, transparent 70%)` }}
      />

      {/* Dynamic Animated Orb 3 */}
      <div
        className="absolute -bottom-[10%] left-[30%] w-[55vw] h-[55vw] max-w-[600px] max-h-[600px] rounded-full blur-[120px] opacity-50 animate-pulse-gentle transition-all duration-1000"
        style={{ background: `radial-gradient(circle, ${colors.c3} 0%, transparent 70%)` }}
      />

      {/* Fine Noise / Star Dust overlay for physical frosted glass feel */}
      <div
        className="absolute inset-0 opacity-[0.035] mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />
    </div>
  );
};
