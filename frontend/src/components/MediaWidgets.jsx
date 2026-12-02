import { useState } from 'react';
import { useApp } from '../hooks/useApp';

export function EntityPhoto({ type, imageKey, altName }) {
  const { getPhotoMeta } = useApp();
  const [failed, setFailed] = useState(false);
  const meta = getPhotoMeta(type, imageKey);
  const imgClass = meta.isEmblem ? 'card-photo-img contain-emblem' : 'card-photo-img';
  const label = type === 'university' ? 'University campus photo' : 'Campus photo';

  if (failed || !imageKey) {
    return (
      <div className="card-photo-placeholder">
        <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 21h18" />
          <path d="M5 21V7l7-4 7 4v14" />
          <path d="M9 21v-6h6v6" />
        </svg>
        <span style={{ fontSize: '12px' }}>{altName}</span>
        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{label} unavailable</span>
      </div>
    );
  }

  return (
    <img
      src={meta.src}
      alt={altName}
      className={imgClass}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

export function PhotoCredit({ type, imageKey }) {
  const { getPhotoMeta } = useApp();
  const meta = getPhotoMeta(type, imageKey);

  if (meta.isBanner) {
    return <div className="card-credit-line">Institutional campus banner · Official photo pending</div>;
  }

  if (!meta.hasCredit) {
    return <div className="card-credit-line">Official campus photograph pending verification</div>;
  }

  const prefix = meta.universityFallback ? `${meta.universityFallback} photo` : 'Photo';
  const sourceLabel = meta.sourceLabel || 'Wikimedia Commons';

  return (
    <div className="card-credit-line">
      {prefix}: {meta.author} ·{' '}
      <a
        href={meta.sourceUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
      >
        {sourceLabel} ({meta.license})
      </a>
    </div>
  );
}

export function BookmarkButton({ type, title, subtitle, route }) {
  const { isSaved, toggleSaveItem } = useApp();
  const saved = isSaved(route);

  return (
    <button
      type="button"
      className={`bookmark-icon-btn ${saved ? 'saved' : ''}`}
      onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
        toggleSaveItem(type, title, subtitle, route);
      }}
      title={saved ? 'Saved in your shortlist' : 'Save to your browser shortlist'}
      aria-label={`Save ${title}`}
    >
      <svg
        viewBox="0 0 24 24"
        width="15"
        height="15"
        fill={saved ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
      </svg>
    </button>
  );
}
