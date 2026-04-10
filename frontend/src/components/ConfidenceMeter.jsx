import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import './ConfidenceMeter.css';

export default function ConfidenceMeter({ value = 0, size = 120, strokeWidth = 8, label = 'Confidence' }) {
  const [animatedValue, setAnimatedValue] = useState(0);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedValue / 100) * circumference;

  const getColor = (val) => {
    if (val >= 80) return 'var(--color-success)';
    if (val >= 60) return 'var(--color-secondary)';
    if (val >= 40) return 'var(--color-warning)';
    return 'var(--color-danger)';
  };

  const getGlow = (val) => {
    if (val >= 80) return 'var(--color-success-glow)';
    if (val >= 60) return 'var(--color-secondary-glow)';
    if (val >= 40) return 'var(--color-warning-glow)';
    return 'var(--color-danger-glow)';
  };

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedValue(value), 300);
    return () => clearTimeout(timer);
  }, [value]);

  return (
    <div className="confidence-meter" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="confidence-meter__svg"
      >
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth={strokeWidth}
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={getColor(animatedValue)}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{
            transition: 'stroke-dashoffset 1.5s cubic-bezier(0.4, 0, 0.2, 1), stroke 0.5s ease',
            filter: `drop-shadow(0 0 6px ${getGlow(animatedValue)})`,
          }}
        />
      </svg>
      <div className="confidence-meter__content">
        <motion.span
          className="confidence-meter__value"
          style={{ color: getColor(animatedValue) }}
          key={value}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.5, type: 'spring' }}
        >
          {animatedValue}%
        </motion.span>
        <span className="confidence-meter__label">{label}</span>
      </div>
    </div>
  );
}
