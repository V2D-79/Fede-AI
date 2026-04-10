import { motion } from 'framer-motion';
import './VerdictBadge.css';

const verdictConfig = {
  FAKE: {
    color: 'var(--color-danger)',
    glow: 'var(--shadow-glow-danger)',
    bg: 'var(--color-danger-bg)',
    label: 'FAKE',
    icon: '⚠️',
  },
  REAL: {
    color: 'var(--color-success)',
    glow: 'var(--shadow-glow-success)',
    bg: 'var(--color-success-bg)',
    label: 'REAL',
    icon: '✅',
  },
  UNCERTAIN: {
    color: 'var(--color-warning)',
    glow: 'var(--shadow-glow-warning)',
    bg: 'var(--color-warning-bg)',
    label: 'UNCERTAIN',
    icon: '❓',
  },
  AUTHENTIC: {
    color: 'var(--color-success)',
    glow: 'var(--shadow-glow-success)',
    bg: 'var(--color-success-bg)',
    label: 'AUTHENTIC',
    icon: '✅',
  },
  MANIPULATED: {
    color: 'var(--color-danger)',
    glow: 'var(--shadow-glow-danger)',
    bg: 'var(--color-danger-bg)',
    label: 'MANIPULATED',
    icon: '🔍',
  },
};

export default function VerdictBadge({ verdict = 'UNCERTAIN', confidence, summary, size = 'large' }) {
  const config = verdictConfig[verdict] || verdictConfig.UNCERTAIN;

  return (
    <motion.div
      className={`verdict verdict--${size}`}
      style={{
        '--verdict-color': config.color,
        '--verdict-glow': config.glow,
        '--verdict-bg': config.bg,
      }}
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', damping: 15, stiffness: 200 }}
    >
      <motion.div
        className="verdict__badge"
        animate={{ boxShadow: [config.glow, 'none', config.glow] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <span className="verdict__icon">{config.icon}</span>
        <span className="verdict__label">{config.label}</span>
      </motion.div>
      {confidence !== undefined && (
        <div className="verdict__confidence">
          <span className="verdict__confidence-value">{confidence}%</span>
          <span className="verdict__confidence-label">Confidence</span>
        </div>
      )}
      {summary && (
        <p className="verdict__summary">{summary}</p>
      )}
    </motion.div>
  );
}
