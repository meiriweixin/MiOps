import React, { useEffect, useRef } from 'react';
import { motion, useMotionValue, useTransform, animate } from 'framer-motion';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface MetricCardProps {
  label: string;
  value: string | number;
  trend: number;
  data: { value: number }[];
  color?: string;
  delay?: number;
}

/* ── Animated Counter ── */
const AnimatedNumber = ({ value, decimals = 2 }: { value: number; decimals?: number }) => {
  const motionValue = useMotionValue(0);
  const display = useTransform(motionValue, (v) => v.toFixed(decimals));
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const controls = animate(motionValue, value, {
      duration: 2,
      ease: 'easeOut',
    });
    return controls.stop;
  }, [value, motionValue]);

  useEffect(() => {
    const unsubscribe = display.on('change', (v) => {
      if (ref.current) ref.current.textContent = v;
    });
    return unsubscribe;
  }, [display]);

  return <span ref={ref}>0</span>;
};

/* ── Pulsing Dot for Last Data Point ── */
const PulsingDot = ({ color, cx, cy }: { color: string; cx: number; cy: number }) => (
  <g>
    <circle cx={cx} cy={cy} r="6" fill={color} opacity={0.15}>
      <animate attributeName="r" values="4;8;4" dur="2s" repeatCount="indefinite" />
      <animate attributeName="opacity" values="0.2;0.05;0.2" dur="2s" repeatCount="indefinite" />
    </circle>
    <circle cx={cx} cy={cy} r="3" fill={color} opacity={0.9} />
    <circle cx={cx} cy={cy} r="1.5" fill="white" opacity={0.9} />
  </g>
);

export const MetricCard: React.FC<MetricCardProps> = ({ label, value, trend, data, color = '#6366f1', delay = 0 }) => {
  const isPositive = trend >= 0;
  const numericValue = typeof value === 'string' ? parseFloat(value) : value;
  const isDecimal = numericValue < 10;
  const safeId = label.replace(/\s+/g, '-').toLowerCase();

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1], delay: delay * 0.001 }}
      className="group glass-card p-6 rounded-2xl flex flex-col gap-4 relative overflow-hidden hover:ring-1 hover:ring-orange-500/10 transition-shadow duration-200"
    >
      {/* Hover glow border effect */}
      <div
        className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{
          background: `linear-gradient(135deg, ${color}08 0%, transparent 50%, ${color}04 100%)`,
        }}
      />
      <div
        className="absolute -inset-px rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none -z-10"
        style={{
          background: `conic-gradient(from 0deg, transparent, ${color}20, transparent, ${color}10, transparent)`,
          filter: 'blur(1px)',
        }}
      />

      <div className="flex justify-between items-start relative">
        <span className="text-zinc-500 text-[10px] font-bold uppercase tracking-[0.15em]" style={{ color: 'var(--text-muted)' }}>{label}</span>
        <div
          className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${isPositive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
            }`}
        >
          {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {Math.abs(trend)}%
        </div>
      </div>

      <div className="flex items-baseline gap-2 relative">
        <span className="text-3xl font-bold tracking-tighter tabular-nums" style={{ color: 'var(--text-primary)' }}>
          <AnimatedNumber value={numericValue} decimals={isDecimal ? 2 : 0} />
        </span>
      </div>

      <div className="h-12 w-full mt-auto relative">
        <div className="chart-glow">
          <ResponsiveContainer width="100%" height={48}>
            <AreaChart data={data}>
              <defs>
                <linearGradient id={`grad-${safeId}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.25} />
                  <stop offset="100%" stopColor={color} stopOpacity={0} />
                </linearGradient>
                <filter id={`glow-${safeId}`}>
                  <feGaussianBlur stdDeviation="2" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              <Area
                type="monotone"
                dataKey="value"
                stroke={color}
                strokeWidth={2}
                fillOpacity={1}
                fill={`url(#grad-${safeId})`}
                isAnimationActive={true}
                animationDuration={800}
                dot={false}
                activeDot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        {/* Pulsing dot at end of chart */}
        <div
          className="absolute right-0 bottom-2"
          style={{ color }}
        >
          <svg width="14" height="14" className="overflow-visible">
            <PulsingDot color={color} cx={7} cy={7} />
          </svg>
        </div>
      </div>
    </motion.div>
  );
};
