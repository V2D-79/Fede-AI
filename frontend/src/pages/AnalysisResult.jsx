import { useState, useEffect } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { HiDownload, HiClipboardCopy, HiShare } from 'react-icons/hi';
import VerdictBadge from '../components/VerdictBadge';
import ConfidenceMeter from '../components/ConfidenceMeter';
import SourcesTable from '../components/SourcesTable';
import { SkeletonAnalysis } from '../components/SkeletonLoader';
import { useToast } from '../components/Toast';
import { getAnalysis } from '../services/api';
import { generateAnalysisPDF, generateSourcesPDF, generateFullPDF, downloadPDF } from '../utils/pdfGenerator';
import './AnalysisResult.css';

const PIE_COLORS = ['#FF6B6B', '#00B894', '#FDCB6E'];

export default function AnalysisResult() {
  const { id } = useParams();
  const location = useLocation();
  const toast = useToast();
  const [analysis, setAnalysis] = useState(location.state?.analysis || null);
  const [loading, setLoading] = useState(!location.state?.analysis);
  const [activeSection, setActiveSection] = useState('verdict');

  useEffect(() => {
    if (!analysis && id && id !== 'demo') {
      fetchAnalysis();
    } else if (!analysis) {
      // Demo data
      setAnalysis({
        id: 'demo',
        verdict: 'FAKE',
        confidence: 94,
        reasoning: 'No credible international news source reports any military conflict between India and Pakistan. The claim appears to be fabricated clickbait designed to generate engagement. All major news outlets (Reuters, BBC, NDTV, Al Jazeera) show no reports of such events. The language pattern matches known misinformation templates commonly shared on social media.',
        input_content: 'India declares war on Pakistan today',
        input_type: 'text',
        chart_data: {
          source_agreement: { fake: 12, real: 1, uncertain: 0 },
          categories: { political: 85, military: 90, international: 88 }
        },
        sources: [
          { id: '1', source_name: 'Reuters', source_url: 'https://reuters.com', content_snippet: 'Relations between India and Pakistan remain tense but diplomatic channels are active...', published_at: '2026-04-10T08:00:00Z' },
          { id: '2', source_name: 'BBC News', source_url: 'https://bbc.com/news', content_snippet: 'No reports of military escalation between India and Pakistan found in recent coverage...', published_at: '2026-04-10T07:30:00Z' },
          { id: '3', source_name: 'NDTV', source_url: 'https://ndtv.com', content_snippet: 'Indian defense ministry has not issued any statements regarding military operations...', published_at: '2026-04-10T09:00:00Z' },
          { id: '4', source_name: 'Al Jazeera', source_url: 'https://aljazeera.com', content_snippet: 'South Asia desk reports normal diplomatic activity between the two nations...', published_at: '2026-04-10T06:45:00Z' },
          { id: '5', source_name: 'The Hindu', source_url: 'https://thehindu.com', content_snippet: 'No military alerts or troop movements reported along the border regions...', published_at: '2026-04-10T08:15:00Z' },
          { id: '6', source_name: 'Times of India', source_url: 'https://timesofindia.com', content_snippet: 'Government sources deny any military confrontation with Pakistan...', published_at: '2026-04-10T09:30:00Z' },
        ],
        created_at: new Date().toISOString(),
      });
      setLoading(false);
    }
  }, [id]);

  const fetchAnalysis = async () => {
    try {
      const res = await getAnalysis(id);
      setAnalysis(res.data);
    } catch {
      toast.error('Failed to load analysis');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (type) => {
    if (!analysis) return;
    toast.info('Generating PDF...');
    setTimeout(() => {
      let doc;
      if (type === 'analysis') doc = generateAnalysisPDF(analysis);
      else if (type === 'sources') doc = generateSourcesPDF(analysis);
      else doc = generateFullPDF(analysis);
      downloadPDF(doc, type === 'analysis' ? 'Analysis' : type === 'sources' ? 'Sources' : 'Full_Report');
      toast.success('PDF downloaded!');
    }, 500);
  };

  const copyToClipboard = () => {
    const text = `FEDE Analysis: ${analysis.verdict} (${analysis.confidence}% confidence)\n\n${analysis.reasoning}`;
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  if (loading) {
    return (
      <div className="result-page page-enter">
        <div className="container">
          <SkeletonAnalysis />
        </div>
      </div>
    );
  }

  if (!analysis) return null;

  const pieData = analysis.chart_data?.source_agreement
    ? [
        { name: 'Fake', value: analysis.chart_data.source_agreement.fake || 0 },
        { name: 'Real', value: analysis.chart_data.source_agreement.real || 0 },
        { name: 'Uncertain', value: analysis.chart_data.source_agreement.uncertain || 0 },
      ].filter(d => d.value > 0)
    : [];

  const barData = analysis.chart_data?.categories
    ? Object.entries(analysis.chart_data.categories).map(([k, v]) => ({
        category: k.charAt(0).toUpperCase() + k.slice(1),
        score: v,
      }))
    : [];

  const sections = [
    { id: 'verdict', label: 'Verdict' },
    { id: 'analysis', label: 'AI Analysis' },
    { id: 'charts', label: 'Charts' },
    { id: 'sources', label: 'Sources' },
    { id: 'download', label: 'Download' },
  ];

  return (
    <div className="result-page page-enter" id="analysis-result">
      <div className="result-page__layout container">
        {/* Sticky Sidebar */}
        <nav className="result-sidebar hide-mobile" aria-label="Section navigation">
          {sections.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className={`result-sidebar__link ${activeSection === s.id ? 'result-sidebar__link--active' : ''}`}
              onClick={() => setActiveSection(s.id)}
            >
              {s.label}
            </a>
          ))}
        </nav>

        {/* Main Content */}
        <main className="result-main">
          {/* Verdict Section */}
          <section id="verdict" className="result-section">
            <div className="result-verdict">
              <VerdictBadge
                verdict={analysis.verdict}
                confidence={analysis.confidence}
                summary={analysis.reasoning?.substring(0, 120) + '...'}
              />
              <ConfidenceMeter value={analysis.confidence} size={140} />
            </div>
          </section>

          {/* AI Analysis */}
          <section id="analysis" className="result-section">
            <div className="result-section__header">
              <h2>AI Analysis</h2>
              <button className="btn btn-ghost btn-sm" onClick={copyToClipboard} aria-label="Copy analysis">
                <HiClipboardCopy size={16} /> Copy
              </button>
            </div>
            <motion.div
              className="card card-glass card-no-hover"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <p style={{ lineHeight: 'var(--leading-relaxed)', color: 'var(--text-secondary)' }}>
                {analysis.reasoning}
              </p>
              {analysis.input_content && (
                <div className="result-analyzed-content">
                  <h4>Analyzed Content:</h4>
                  <blockquote>"{analysis.input_content}"</blockquote>
                </div>
              )}
            </motion.div>
          </section>

          {/* Charts */}
          <section id="charts" className="result-section">
            <h2>Data Visualization</h2>
            <div className="result-charts">
              {pieData.length > 0 && (
                <motion.div
                  className="card card-no-hover result-chart-card"
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                >
                  <h3>Source Agreement</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        dataKey="value"
                        label={({ name, value }) => `${name}: ${value}`}
                      >
                        {pieData.map((_, i) => (
                          <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ background: 'var(--bg-card)', border: 'var(--glass-border)', borderRadius: 8 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </motion.div>
              )}

              {barData.length > 0 && (
                <motion.div
                  className="card card-no-hover result-chart-card"
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                >
                  <h3>Category Confidence</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={barData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(108,92,231,0.1)" />
                      <XAxis dataKey="category" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
                      <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
                      <Tooltip contentStyle={{ background: 'var(--bg-card)', border: 'var(--glass-border)', borderRadius: 8 }} />
                      <Bar dataKey="score" fill="var(--color-primary)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </motion.div>
              )}
            </div>
          </section>

          {/* Sources */}
          <section id="sources" className="result-section">
            <h2>Sources ({analysis.sources?.length || 0})</h2>
            <SourcesTable sources={analysis.sources || []} />
          </section>

          {/* Download */}
          <section id="download" className="result-section">
            <h2>Download Reports</h2>
            <div className="result-downloads">
              <button className="btn btn-secondary" onClick={() => handleDownload('analysis')}>
                <HiDownload size={18} /> Analysis Report
              </button>
              <button className="btn btn-secondary" onClick={() => handleDownload('sources')}>
                <HiDownload size={18} /> Sources Report
              </button>
              <button className="btn btn-primary" onClick={() => handleDownload('full')}>
                <HiDownload size={18} /> Full Report
              </button>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
