import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { HiArrowRight, HiShieldCheck, HiSearch, HiDocumentReport, HiFlag } from 'react-icons/hi';
import ParticleBackground from '../components/ParticleBackground';
import NewsCard from '../components/NewsCard';
import { getTrending } from '../services/api';
import './Home.css';

function AnimatedCounter({ target, suffix = '', label }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const duration = 2000;
    const step = (timestamp) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [inView, target]);

  return (
    <div className="stat-card" ref={ref}>
      <span className="stat-card__value">
        {count.toLocaleString()}{suffix}
      </span>
      <span className="stat-card__label">{label}</span>
    </div>
  );
}

function TypewriterText({ text, speed = 50 }) {
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      setDisplayed(text.substring(0, i + 1));
      i++;
      if (i >= text.length) {
        clearInterval(interval);
        setDone(true);
      }
    }, speed);
    return () => clearInterval(interval);
  }, [text, speed]);

  return (
    <span>
      {displayed}
      <span className={`typewriter-cursor ${done ? 'typewriter-cursor--blink' : ''}`}>|</span>
    </span>
  );
}

export default function Home() {
  const [trending, setTrending] = useState([]);
  const [trendingLoading, setTrendingLoading] = useState(true);
  const tickerRef = useRef(null);

  useEffect(() => {
    loadTrending();
  }, []);

  const loadTrending = async () => {
    try {
      const res = await getTrending({ country: 'in', category: 'general' });
      setTrending(res.data?.articles || []);
    } catch {
      // Use demo data if API fails
      setTrending([
        { title: 'Breaking: AI Detects Misinformation 10x Faster', source: 'TechCrunch', url: '#', tag: 'REAL', published_at: new Date().toISOString() },
        { title: 'Viral Image Claims World Leader Resigned — Fact Check', source: 'Reuters', url: '#', tag: 'FAKE', published_at: new Date().toISOString() },
        { title: 'New Study Links Social Media to Misinformation Spread', source: 'BBC', url: '#', tag: 'REAL', published_at: new Date().toISOString() },
        { title: 'WhatsApp Forward Claims Free Government Grants', source: 'NDTV', url: '#', tag: 'FAKE', published_at: new Date().toISOString() },
        { title: 'Global Fact-Checking Organizations Unite Against Deepfakes', source: 'The Guardian', url: '#', tag: 'REAL', published_at: new Date().toISOString() },
        { title: 'Manipulated Video of Public Speech Goes Viral', source: 'Al Jazeera', url: '#', tag: 'FAKE', published_at: new Date().toISOString() },
      ]);
    } finally {
      setTrendingLoading(false);
    }
  };

  const steps = [
    { icon: <HiSearch size={32} />, title: 'Paste or Upload', description: 'Enter news text or upload a news image to get started.' },
    { icon: <HiShieldCheck size={32} />, title: 'AI Analyzes', description: 'Multiple AI models verify against trusted sources in real time.' },
    { icon: <HiDocumentReport size={32} />, title: 'Get Report', description: 'Receive a detailed verdict with confidence scores and sources.' },
  ];

  return (
    <div className="home page-enter">
      {/* Hero Section */}
      <section className="hero" id="hero">
        <ParticleBackground particleCount={60} />
        <div className="hero__gradient-mesh" />
        <div className="hero__content container">
          <motion.div
            className="hero__text"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="hero__badge">
              <span className="hero__badge-dot" />
              AI-Powered Fact Verification
            </div>
            <h1 className="hero__title">
              <TypewriterText text="Verify Before You Share" speed={60} />
            </h1>
            <p className="hero__subtitle">
              Stop the spread of misinformation. FEDE uses advanced AI to analyze 
              news content, detect deepfakes, and provide instant verification reports 
              backed by real sources.
            </p>
            <div className="hero__actions">
              <Link to="/analyze" className="btn btn-primary btn-lg">
                Analyze Now <HiArrowRight size={18} />
              </Link>
              <Link to="/about" className="btn btn-secondary btn-lg">
                Learn More
              </Link>
            </div>
          </motion.div>

          <motion.div
            className="hero__visual"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.8 }}
          >
            <div className="hero__shield">
              <svg width="200" height="230" viewBox="0 0 200 230" fill="none">
                <defs>
                  <linearGradient id="shield-grad" x1="0" y1="0" x2="200" y2="230">
                    <stop stopColor="#6C5CE7" />
                    <stop offset="1" stopColor="#00CEC9" />
                  </linearGradient>
                  <filter id="shield-glow">
                    <feGaussianBlur stdDeviation="8" result="coloredBlur"/>
                    <feMerge>
                      <feMergeNode in="coloredBlur"/>
                      <feMergeNode in="SourceGraphic"/>
                    </feMerge>
                  </filter>
                </defs>
                <path 
                  d="M100 10L20 50v70c0 55 34 106 80 120 46-14 80-65 80-120V50L100 10z"
                  fill="url(#shield-grad)" 
                  opacity="0.15"
                  filter="url(#shield-glow)"
                />
                <path 
                  d="M100 10L20 50v70c0 55 34 106 80 120 46-14 80-65 80-120V50L100 10z"
                  stroke="url(#shield-grad)" 
                  strokeWidth="2"
                  fill="none"
                />
                <text x="100" y="135" textAnchor="middle" fill="white" fontSize="48" fontWeight="bold" fontFamily="Inter">F</text>
                <text x="100" y="160" textAnchor="middle" fill="rgba(234,234,255,0.6)" fontSize="12" fontFamily="Inter" letterSpacing="4">VERIFIED</text>
              </svg>
            </div>
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section className="how-it-works section" id="how-it-works">
        <div className="container">
          <h2 className="section-title">How It Works</h2>
          <p className="section-subtitle">
            Three simple steps to verify any news content
          </p>
          <div className="grid grid-3">
            {steps.map((step, i) => (
              <motion.div
                key={step.title}
                className="step-card card"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15, duration: 0.5 }}
              >
                <div className="step-card__number">{i + 1}</div>
                <div className="step-card__icon">{step.icon}</div>
                <h3 className="step-card__title">{step.title}</h3>
                <p className="step-card__desc">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Trending News Ticker */}
      <section className="trending section" id="trending">
        <div className="container">
          <h2 className="section-title">Trending News</h2>
          <p className="section-subtitle">
            Latest verified news from around the world
          </p>
        </div>
        <div className="trending__ticker" ref={tickerRef}>
          {trendingLoading ? (
            <div className="flex flex-center" style={{ padding: 'var(--space-8)' }}>
              <div className="spinner" />
            </div>
          ) : (
            <div className="trending__track">
              {[...trending, ...trending].map((article, i) => (
                <NewsCard key={i} article={article} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Stats */}
      <section className="stats section">
        <div className="container">
          <div className="stats__grid">
            <AnimatedCounter target={10000} suffix="+" label="News Analyzed" />
            <AnimatedCounter target={95} suffix="%" label="Accuracy Rate" />
            <AnimatedCounter target={5000} suffix="+" label="Fakes Detected" />
            <AnimatedCounter target={15000} suffix="+" label="Users Protected" />
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="cta-banner section">
        <div className="container">
          <motion.div
            className="cta-banner__card"
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <div className="cta-banner__content">
              <HiFlag size={36} className="cta-banner__icon" />
              <h2 className="cta-banner__title">Spotted Fake News?</h2>
              <p className="cta-banner__text">
                Help protect your community by reporting suspicious content. 
                Our AI will verify and flag it for everyone.
              </p>
              <Link to="/report" className="btn btn-primary btn-lg">
                Report Suspicious News <HiArrowRight size={18} />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
