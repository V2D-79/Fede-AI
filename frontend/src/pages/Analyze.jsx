import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { HiSearch, HiPhotograph, HiDocumentText } from 'react-icons/hi';
import ImageUploader from '../components/ImageUploader';
import { useToast } from '../components/Toast';
import { analyzeNews } from '../services/api';
import './Analyze.css';

export default function Analyze() {
  const [activeTab, setActiveTab] = useState('text');
  const [textContent, setTextContent] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [shakeError, setShakeError] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  const maxChars = 5000;

  const handleAnalyze = async () => {
    if (activeTab === 'text' && !textContent.trim()) {
      setShakeError(true);
      setTimeout(() => setShakeError(false), 600);
      toast.error('Please provide content to analyze');
      return;
    }
    if (activeTab === 'image' && !imageFile) {
      toast.error('Please upload an image to analyze');
      return;
    }

    setLoading(true);
    try {
      const res = await analyzeNews({
        type: activeTab,
        content: activeTab === 'text' ? textContent : null,
        image: activeTab === 'image' ? imageFile : null,
      });
      const id = res.data?.id;
      if (id) {
        navigate(`/analyze/result/${id}`);
      } else {
        // If no ID returned, pass data via state
        navigate('/analyze/result/demo', { state: { analysis: res.data } });
      }
      toast.success('Analysis complete!');
    } catch (err) {
      toast.error(err.message || 'Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="analyze-page page-enter">
      <div className="container container-md">
        <motion.div
          className="analyze-page__header"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="analyze-page__title">Analyze News</h1>
          <p className="analyze-page__subtitle">
            Paste news text or upload an image to verify its authenticity
          </p>
        </motion.div>

        {/* Tab Toggle */}
        <motion.div
          className="analyze-tabs"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <button
            className={`analyze-tabs__btn ${activeTab === 'text' ? 'analyze-tabs__btn--active' : ''}`}
            onClick={() => setActiveTab('text')}
            aria-label="Text analysis tab"
          >
            <HiDocumentText size={18} />
            Text
          </button>
          <button
            className={`analyze-tabs__btn ${activeTab === 'image' ? 'analyze-tabs__btn--active' : ''}`}
            onClick={() => setActiveTab('image')}
            aria-label="Image analysis tab"
          >
            <HiPhotograph size={18} />
            Image
          </button>
        </motion.div>

        {/* Input Area */}
        <motion.div
          className={`analyze-input ${shakeError ? 'analyze-input--shake' : ''}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <AnimatePresence mode="wait">
            {activeTab === 'text' ? (
              <motion.div
                key="text"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
              >
                <textarea
                  className="textarea analyze-input__textarea"
                  placeholder="Paste news content here..."
                  value={textContent}
                  onChange={(e) => setTextContent(e.target.value.slice(0, maxChars))}
                  rows={6}
                  aria-label="News content to analyze"
                />
                <div className="analyze-input__meta">
                  <span className={`analyze-input__count ${textContent.length >= maxChars ? 'analyze-input__count--limit' : ''}`}>
                    {textContent.length.toLocaleString()} / {maxChars.toLocaleString()}
                  </span>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="image"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <ImageUploader onImageSelect={setImageFile} />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Analyze Button */}
        <motion.div
          className="analyze-action"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <button
            className="btn btn-primary btn-lg analyze-action__btn"
            onClick={handleAnalyze}
            disabled={loading || (activeTab === 'text' ? !textContent.trim() : !imageFile)}
            aria-label="Analyze news content"
          >
            {loading ? (
              <>
                <div className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} />
                Analyzing...
              </>
            ) : (
              <>
                <HiSearch size={20} />
                Analyze Now
              </>
            )}
          </button>
        </motion.div>

        {/* Progress Steps (shown when loading) */}
        <AnimatePresence>
          {loading && (
            <motion.div
              className="analyze-progress"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <ProgressSteps />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function ProgressSteps() {
  const [activeStep, setActiveStep] = useState(0);
  const steps = ['Searching sources', 'Scraping content', 'AI analyzing', 'Building report'];

  useEffect(() => {
    const timers = steps.map((_, i) =>
      setTimeout(() => setActiveStep(i), i * 3000)
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="progress-steps">
      {steps.map((step, i) => (
        <div key={step} className={`progress-step ${i <= activeStep ? 'progress-step--active' : ''} ${i < activeStep ? 'progress-step--done' : ''}`}>
          <div className="progress-step__indicator">
            {i < activeStep ? '✓' : i === activeStep ? <div className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} /> : (i + 1)}
          </div>
          <span className="progress-step__label">{step}</span>
        </div>
      ))}
    </div>
  );
}
