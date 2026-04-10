import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { HiPaperAirplane, HiPhone, HiExternalLink, HiShieldExclamation, HiCamera, HiScale } from 'react-icons/hi';
import { sendChatMessage } from '../services/api';
import './HelpCenter.css';

const quickActions = [
  { icon: <HiShieldExclamation size={24} />, title: 'Report Copyright Violation', desc: 'File a DMCA takedown request' },
  { icon: <HiCamera size={24} />, title: 'Report Deepfake', desc: 'Report AI-manipulated media' },
  { icon: <HiScale size={24} />, title: 'Legal Assistance', desc: 'Guidance on cyber law' },
];

const contacts = [
  { name: 'National Cyber Crime Helpline', number: '1930', desc: 'Report cyber crimes 24/7' },
  { name: 'Women Helpline', number: '181', desc: 'Immediate assistance for women' },
  { name: 'Police Emergency', number: '100', desc: 'Emergency police response' },
];

const websites = [
  { name: 'Cyber Crime Portal', url: 'https://cybercrime.gov.in' },
  { name: 'FactCheck.org', url: 'https://factcheck.org' },
  { name: 'Alt News', url: 'https://altnews.in' },
  { name: 'Snopes', url: 'https://snopes.com' },
  { name: 'PolitiFact', url: 'https://politifact.com' },
];

export default function HelpCenter() {
  const [messages, setMessages] = useState([
    { role: 'bot', text: "Hi! I'm FEDE Bot 🛡️. How can I help you today? I can answer questions about fake news, reporting procedures, and online safety." }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const res = await sendChatMessage(userMsg);
      setMessages(prev => [...prev, { role: 'bot', text: res.data?.reply || 'I can help you with that. Please provide more details.' }]);
    } catch {
      // Fallback response
      const fallbacks = [
        "To report fake news online, you can:\n1. Take a screenshot as evidence\n2. Report the content on the platform\n3. File a complaint at cybercrime.gov.in\n4. Contact the National Cyber Crime Helpline at 1930",
        "Deepfakes can be reported to the platform hosting the content. You can also file a legal complaint under the IT Act, 2000. Use our Deepfake Detection tool to verify suspicious images.",
        "If you encounter misinformation, avoid sharing it. Verify with multiple credible sources. Use FEDE's analysis tool to check the authenticity of any news content.",
      ];
      setMessages(prev => [...prev, { role: 'bot', text: fallbacks[Math.floor(Math.random() * fallbacks.length)] }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="help-page page-enter">
      <div className="container">
        <motion.div className="help-page__header" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="help-page__title">Help Center</h1>
          <p className="help-page__subtitle">Get guidance on handling misinformation and online safety</p>
        </motion.div>

        <div className="help-page__layout">
          {/* Chatbot */}
          <motion.div className="help-chat card card-glass card-no-hover" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
            <div className="help-chat__header">
              <div className="help-chat__avatar">🛡️</div>
              <div>
                <h3>FEDE Bot</h3>
                <span className="help-chat__status">
                  <span className="help-chat__dot" /> Online
                </span>
              </div>
            </div>

            <div className="help-chat__messages">
              {messages.map((msg, i) => (
                <div key={i} className={`help-chat__msg help-chat__msg--${msg.role}`}>
                  <div className="help-chat__bubble">
                    {msg.text.split('\n').map((line, j) => (
                      <span key={j}>{line}<br /></span>
                    ))}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="help-chat__msg help-chat__msg--bot">
                  <div className="help-chat__bubble help-chat__typing">
                    <span /><span /><span />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <div className="help-chat__input">
              <input
                className="input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask me anything..."
                aria-label="Chat input"
              />
              <button className="btn btn-primary btn-icon" onClick={handleSend} disabled={!input.trim() || loading} aria-label="Send message">
                <HiPaperAirplane size={18} />
              </button>
            </div>
          </motion.div>

          {/* Resources */}
          <div className="help-resources">
            {/* Quick Actions */}
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
              <h3 className="help-resources__title">Quick Actions</h3>
              <div className="help-actions">
                {quickActions.map((action) => (
                  <button key={action.title} className="help-action-card card">
                    <div className="help-action-card__icon">{action.icon}</div>
                    <div>
                      <h4>{action.title}</h4>
                      <p>{action.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>

            {/* Emergency Contacts */}
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
              <h3 className="help-resources__title">Emergency Contacts</h3>
              <div className="help-contacts">
                {contacts.map((c) => (
                  <a key={c.number} href={`tel:${c.number}`} className="help-contact card">
                    <HiPhone size={20} className="help-contact__icon" />
                    <div>
                      <h4>{c.name}</h4>
                      <span className="help-contact__number">{c.number}</span>
                      <p>{c.desc}</p>
                    </div>
                  </a>
                ))}
              </div>
            </motion.div>

            {/* Useful Websites */}
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
              <h3 className="help-resources__title">Useful Websites</h3>
              <div className="help-websites">
                {websites.map((w) => (
                  <a key={w.url} href={w.url} target="_blank" rel="noopener noreferrer" className="help-website">
                    {w.name} <HiExternalLink size={14} />
                  </a>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
