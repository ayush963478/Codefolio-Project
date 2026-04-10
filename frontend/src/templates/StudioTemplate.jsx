function StudioTemplate({ data }) {
  const {
    name,
    bio,
    socialLinks = {},
    projects = [],
    skills = [],
    username,
  } = data || {};

  return (
    <div className="template-studio">
      <div className="studio-browser">
        <div className="studio-dots">
          <span />
          <span />
          <span />
        </div>
        <div className="studio-url">codefolio.com/{username || 'username'}</div>
      </div>

      <div className="studio-body">
        <header className="studio-header">
          <h1>{name || 'Your Portfolio'}</h1>
          <p>{bio || 'A modern profile for projects, skills, and links.'}</p>
          <div className="social-row">
            {socialLinks.github && <a href={socialLinks.github} style={{ color: '#16a34a' }}>GitHub</a>}
            {socialLinks.linkedin && <a href={socialLinks.linkedin} style={{ color: '#16a34a' }}>LinkedIn</a>}
            {socialLinks.twitter && <a href={socialLinks.twitter} style={{ color: '#16a34a' }}>X</a>}
            {socialLinks.website && <a href={socialLinks.website} style={{ color: '#16a34a' }}>Website</a>}
          </div>
        </header>

        <div className="studio-grid">
          <section>
            <h2>Projects</h2>
            {projects.length > 0 ? (
              <ul className="project-list">
                {projects.slice(0, 4).map((project, index) => (
                  <li key={index} className="project-card" style={{ background: '#f1f5f9', borderColor: 'rgba(148, 163, 184, 0.3)' }}>
                    <h3 style={{ color: '#0f172a' }}>{project.title}</h3>
                    <p className="project-description" style={{ color: '#475569' }}>{project.description}</p>
                    <div className="project-links">
                      {project.repoLink && (
                        <a href={project.repoLink} target="_blank" rel="noreferrer" style={{ color: '#16a34a' }}>
                          Repo ↗
                        </a>
                      )}
                      {project.liveLink && (
                        <a href={project.liveLink} target="_blank" rel="noreferrer" style={{ color: '#16a34a' }}>
                          Live ↗
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p style={{ color: '#64748b', fontSize: '0.88rem' }}>Projects will appear here.</p>
            )}
          </section>
          <section>
            <h2>Skills</h2>
            {skills.length > 0 ? (
              <div className="chips">
                {skills.flatMap((group) => group.skills || []).slice(0, 12).map((skill) => (
                  <span key={skill} className="chip" style={{ borderColor: 'rgba(148, 163, 184, 0.35)', color: '#334155' }}>
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p style={{ color: '#64748b', fontSize: '0.88rem' }}>Add your skills to complete this template.</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default StudioTemplate;
