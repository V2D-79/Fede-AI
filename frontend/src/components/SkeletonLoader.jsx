import './SkeletonLoader.css';

export function SkeletonText({ lines = 3, width }) {
  return (
    <div className="skeleton-group">
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="skeleton skeleton-text"
          style={{ width: i === lines - 1 ? '60%' : (width || '100%') }}
        />
      ))}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="skeleton-card-wrapper">
      <div className="skeleton skeleton-image" />
      <div className="skeleton-card-body">
        <div className="skeleton skeleton-title" />
        <div className="skeleton skeleton-text" />
        <div className="skeleton skeleton-text" style={{ width: '70%' }} />
      </div>
    </div>
  );
}

export function SkeletonAnalysis() {
  return (
    <div className="skeleton-analysis">
      <div className="skeleton-analysis__verdict">
        <div className="skeleton" style={{ width: 200, height: 60, borderRadius: 'var(--radius-2xl)' }} />
        <div className="skeleton" style={{ width: 120, height: 120, borderRadius: '50%' }} />
      </div>
      <div className="skeleton" style={{ width: '100%', height: 200, borderRadius: 'var(--radius-lg)' }} />
      <div className="skeleton" style={{ width: '100%', height: 300, borderRadius: 'var(--radius-lg)' }} />
    </div>
  );
}

export function SkeletonTableRow() {
  return (
    <div className="skeleton-table-row">
      <div className="skeleton" style={{ width: 30, height: 16 }} />
      <div className="skeleton" style={{ width: 120, height: 16 }} />
      <div className="skeleton" style={{ width: 60, height: 16 }} />
      <div className="skeleton" style={{ width: 200, height: 16 }} />
      <div className="skeleton" style={{ width: 80, height: 16 }} />
    </div>
  );
}
