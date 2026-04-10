import { motion } from 'framer-motion';
import './NewsCard.css';

export default function NewsCard({ article, index = 0 }) {
  const { title, source, url, image_url, published_at, tag } = article;

  const tagClass = tag?.toLowerCase() === 'fake' ? 'badge-fake' :
    tag?.toLowerCase() === 'real' ? 'badge-real' :
    tag?.toLowerCase() === 'hyped' ? 'badge-hyped' : 'badge-unverified';

  const timeAgo = (dateStr) => {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr).getTime();
    const hours = Math.floor(diff / 3600000);
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <motion.a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="news-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      whileHover={{ y: -4 }}
      aria-label={`Read: ${title}`}
    >
      <div className="news-card__image-wrapper">
        {image_url ? (
          <img src={image_url} alt="" className="news-card__image" loading="lazy" />
        ) : (
          <div className="news-card__image-placeholder">
            <span>📰</span>
          </div>
        )}
        {tag && (
          <span className={`badge ${tagClass} news-card__tag`}>
            {tag}
          </span>
        )}
      </div>
      <div className="news-card__content">
        <h3 className="news-card__title line-clamp-2">{title}</h3>
        <div className="news-card__meta">
          <span className="news-card__source">{source}</span>
          {published_at && <span className="news-card__time">{timeAgo(published_at)}</span>}
        </div>
      </div>
    </motion.a>
  );
}
