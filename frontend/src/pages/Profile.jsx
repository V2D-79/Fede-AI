import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { HiDocumentSearch, HiCalendar } from 'react-icons/hi';
import './Profile.css';

export default function Profile() {
  const { user, profile } = useAuth();
  const [analyses, setAnalyses] = useState([]);

  useEffect(() => {
    // Would fetch from /api/analyses?user_id=... in production
    setAnalyses([
      { id: '1', input_content: 'India declares war on Pakistan today', verdict: 'FAKE', confidence: 94, created_at: '2026-04-10T12:15:00Z' },
      { id: '2', input_content: 'New COVID variant discovered in Southeast Asia', verdict: 'REAL', confidence: 78, created_at: '2026-04-09T08:30:00Z' },
      { id: '3', input_content: 'Free government laptops for all students', verdict: 'FAKE', confidence: 91, created_at: '2026-04-08T14:20:00Z' },
    ]);
  }, []);

  const verdictClass = (v) => v === 'FAKE' ? 'badge-fake' : v === 'REAL' ? 'badge-real' : 'badge-uncertain';

  return (
    <div className="profile-page page-enter">
      <div className="container container-lg">
        <div className="profile-page__layout">
          {/* User Info */}
          <motion.div className="profile-card card card-glass card-no-hover" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <div className="profile-card__avatar">
              {profile?.full_name?.charAt(0) || user?.email?.charAt(0) || 'U'}
            </div>
            <h2 className="profile-card__name">{profile?.full_name || 'User'}</h2>
            <p className="profile-card__email">{user?.email}</p>
            <div className="divider" />
            <div className="profile-card__details">
              {profile?.phone && <div className="profile-detail"><span>Phone</span><span>{profile.phone}</span></div>}
              {profile?.city && <div className="profile-detail"><span>City</span><span>{profile.city}</span></div>}
              {profile?.state && <div className="profile-detail"><span>State</span><span>{profile.state}</span></div>}
              <div className="profile-detail"><span>Joined</span><span>{user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}</span></div>
            </div>
            <div className="profile-card__stats">
              <div className="profile-stat">
                <span className="profile-stat__value">{analyses.length}</span>
                <span className="profile-stat__label">Analyses</span>
              </div>
            </div>
          </motion.div>

          {/* History */}
          <motion.div className="profile-history" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
            <h2 className="profile-history__title">
              <HiDocumentSearch size={24} /> Analysis History
            </h2>
            {analyses.length === 0 ? (
              <div className="profile-history__empty">
                <p>No analyses yet.</p>
                <Link to="/analyze" className="btn btn-primary">Start Analyzing</Link>
              </div>
            ) : (
              <div className="profile-history__list">
                {analyses.map((a, i) => (
                  <motion.div
                    key={a.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <Link to={`/analyze/result/${a.id}`} className="history-item card">
                      <div className="history-item__content">
                        <p className="history-item__text line-clamp-2">{a.input_content}</p>
                        <div className="history-item__meta">
                          <span className={`badge ${verdictClass(a.verdict)}`}>{a.verdict}</span>
                          <span className="history-item__confidence">{a.confidence}%</span>
                          <span className="history-item__date">
                            <HiCalendar size={12} /> {new Date(a.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
