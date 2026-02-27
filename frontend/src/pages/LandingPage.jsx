import { Link } from 'react-router-dom';

function LandingPage() {
  return (
    <div className="card-surface">
      <div className="landing-hero">
        <div className="hero-copy">
          <p className="badge">Case Study: CodeFolio</p>
          <h1>
            A portfolio builder
            <br />
            <span className="accent">engineered for developers.</span>
          </h1>
          <p className="section-subtitle">
            Turn your GitHub, skills, and side projects into a beautiful, shareable
            portfolio in minutes. No CSS rabbit holes. No deployment anxiety.
          </p>
          <div className="hero-actions">
            <Link to="/register" className="primary-btn">
              Start your portfolio
            </Link>
            <Link to="/dashboard" className="secondary-btn">
              Open builder
            </Link>
          </div>
          <p className="muted">
            Built with React, Node, and MongoDB. Optimized for hiring managers and
            recruiters.
          </p>
        </div>
        <div className="hero-preview">
          <div className="pill pro">
            <span>Pro</span>
            <span>Custom domains & contact form</span>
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
            <p className="muted">
              codefolio.com/jane &nbsp; · &nbsp; 2 templates live
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LandingPage;

