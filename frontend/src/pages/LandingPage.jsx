import { Link } from 'react-router-dom';

function LandingPage() {
  return (
    <div className="landing-wrapper">
      {/* Animated background orbs */}
      <div className="landing-bg-orbs">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
      </div>

      <div className="landing-hero">
        <div className="hero-copy">
          <p className="badge" style={{ marginBottom: '1rem' }}>Case Study: CodeFolio</p>
          <h1>
            A portfolio builder
            <br />
            <span className="accent">engineered for developers.</span>
          </h1>
          <p className="section-subtitle" style={{ marginBottom: 0 }}>
            Turn your GitHub, skills, and side projects into a beautiful, shareable
            portfolio in minutes. No CSS rabbit holes. No deployment anxiety.
          </p>
          <div className="hero-actions">
            <Link to="/register" className="primary-btn">
              🚀 Start your portfolio
            </Link>
            <Link to="/dashboard" className="secondary-btn">
              Open builder
            </Link>
          </div>
          <div className="hero-features">
            <span className="hero-feature-pill">
              <span className="feature-icon">🎨</span> 5 templates
            </span>
            <span className="hero-feature-pill">
              <span className="feature-icon">⚡</span> Instant deploy
            </span>
            <span className="hero-feature-pill">
              <span className="feature-icon">🔗</span> Vanity URLs
            </span>
            <span className="hero-feature-pill">
              <span className="feature-icon">✨</span> AI helper
            </span>
            <span className="hero-feature-pill">
              <span className="feature-icon">📬</span> Contact form
            </span>
          </div>
          <p className="muted" style={{ marginTop: '1rem' }}>
            Built with React, Node, and MongoDB. Optimized for hiring managers and
            recruiters.
          </p>
        </div>

        <div className="hero-preview">
          <div className="pill pro">
            <span>✦</span>
            <span>Pro — Custom domains & contact form</span>
          </div>
          <div className="mini-preview">
            <div className="mini-header">
              <div className="mini-avatar">J</div>
              <div>
                <div className="mini-name">Jane Dev</div>
                <div className="mini-role">Full Stack Engineer</div>
              </div>
            </div>
            <div className="mini-links">
              <span>GitHub</span>
              <span>Projects</span>
              <span>Resume</span>
            </div>
            <p className="muted" style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>
              codefolio.com/jane &nbsp;·&nbsp; 2 templates live
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LandingPage;
