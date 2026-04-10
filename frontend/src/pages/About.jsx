import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { BackgroundPaths } from './Backgroundpath';
import { HiArrowRight, HiShieldCheck } from 'react-icons/hi';
import { FaReact, FaPython, FaDatabase, FaRobot, FaImage, FaNewspaper } from 'react-icons/fa';
import { SiFastapi, SiFirebase, SiOpenai } from 'react-icons/si';
import './About.css';

const team = [
  { name: 'Vivek', role: 'Full Stack Developer', initials: 'VK' },
  { name: 'FEDE Team', role: 'AI & Research', initials: 'FT' },
];

const techStack = [
  { icon: <FaReact size={28} />, name: 'React', desc: 'Frontend Framework' },
  { icon: <SiFastapi size={28} />, name: 'FastAPI', desc: 'Backend API' },
  { icon: <FaPython size={28} />, name: 'Python', desc: 'AI/ML Pipeline' },
  { icon: <SiFirebase size={28} />, name: 'Firebase', desc: 'Database & Auth' },
  { icon: <SiOpenai size={28} />, name: 'OpenAI', desc: 'AI Analysis' },
  { icon: <FaRobot size={28} />, name: 'Gemini', desc: 'Image Analysis' },
];

const pipelineSteps = [
  { icon: <FaNewspaper />, label: 'User Input', desc: 'Text or Image' },
  { icon: <FaImage />, label: 'Extraction', desc: 'Gemini Vision' },
  { icon: <FaDatabase />, label: 'Source Search', desc: 'NewsAPI + Scraping' },
  { icon: <FaRobot />, label: 'AI Analysis', desc: 'Multi-Model AI' },
  { icon: <HiShieldCheck />, label: 'Verdict', desc: 'Fake / Real / Uncertain' },
];

export default function About() {
  return (
    <BackgroundPaths>
      <div className="about-page page-enter">
      {/* Mission */}
      <section className="about-hero">
        <div className="container">
          <motion.div className="about-hero__content" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
            <div className="about-hero__badge badge badge-real">Our Mission</div>
            <h1 className="about-hero__title">Fighting Misinformation <br />with AI & Technology</h1>
            <p className="about-hero__text">
              FEDE — Fake Evidence Detection Engine — is built to empower everyone 
              with the tools to verify news content instantly. We combine multiple 
              AI models, real-time web scraping, and community reporting to create 
              the most comprehensive fake news detection platform.
            </p>
            <Link to="/analyze" className="btn btn-primary btn-lg">
              Try It Now <HiArrowRight size={18} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Pipeline */}
      <section className="about-pipeline section">
        <div className="container">
          <h2 className="section-title">How FEDE Works</h2>
          <p className="section-subtitle">Our multi-stage AI verification pipeline</p>
          <div className="pipeline">
            {pipelineSteps.map((step, i) => (
              <motion.div
                key={step.label}
                className="pipeline__step"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="pipeline__icon">{step.icon}</div>
                <h4 className="pipeline__label">{step.label}</h4>
                <p className="pipeline__desc">{step.desc}</p>
                {i < pipelineSteps.length - 1 && <div className="pipeline__arrow">→</div>}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="about-tech section">
        <div className="container">
          <h2 className="section-title">Our Tech Stack</h2>
          <p className="section-subtitle">Built with cutting-edge technology</p>
          <div className="grid grid-3">
            {techStack.map((tech, i) => (
              <motion.div
                key={tech.name}
                className="tech-card card"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
              >
                <div className="tech-card__icon">{tech.icon}</div>
                <h4>{tech.name}</h4>
                <p>{tech.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="about-team section">
        <div className="container">
          <h2 className="section-title">Our Team</h2>
          <p className="section-subtitle">The minds behind FEDE</p>
          <div className="team-grid">
            {team.map((member, i) => (
              <motion.div
                key={member.name}
                className="team-card card"
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="team-card__avatar">{member.initials}</div>
                <h4>{member.name}</h4>
                <p>{member.role}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      </div>
    </BackgroundPaths>
  );
}
