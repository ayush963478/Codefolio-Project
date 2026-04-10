function EmeraldTemplate({ data }) {
  const {
    name,
    bio,
    avatarUrl,
    socialLinks = {},
    projects = [],
    skills = [],
    username,
  } = data || {};

  return (
    <div className="template-emerald">
      <div className="emerald-topbar">
        <span className="emerald-dot" />
        <span className="emerald-dot" />
        <span className="emerald-dot" />
      </div>

      <section className="emerald-hero">
        <h1>{name || 'Create a portfolio website'}</h1>
        <p>{bio || 'Show your work in a clean and elegant way.'}</p>
        <p className="username">@{username || 'username'}</p>
      </section>

      <section className="emerald-content">
        <div className="emerald-card">
          <h2>Featured projects</h2>
          {projects.length > 0 ? (
            <ul className="project-list">
              {projects.slice(0, 3).map((project, index) => (
                <li key={index} className="project-card" style={{ background: 'rgba(2, 44, 34, 0.4)', borderColor: 'rgba(236, 253, 245, 0.12)' }}>
                  <h3 style={{ color: '#ecfdf5' }}>{project.title}</h3>
                  <p className="project-description" style={{ color: '#a7f3d0' }}>{project.description}</p>
                  <div className="project-links">
                    {project.repoLink && (
                      <a href={project.repoLink} target="_blank" rel="noreferrer" style={{ color: '#6ee7b7' }}>
                        Repo ↗
                      </a>
                    )}
                    {project.liveLink && (
                      <a href={project.liveLink} target="_blank" rel="noreferrer" style={{ color: '#6ee7b7' }}>
                        Live ↗
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ color: '#a7f3d0', opacity: 0.7, fontSize: '0.88rem' }}>Add projects to make this section shine.</p>
          )}
        </div>

        <div className="emerald-card">
          <h2>Skills and links</h2>
          {skills.length > 0 ? (
            <div className="chips">
              {skills.flatMap((group) => group.skills || []).slice(0, 10).map((skill) => (
                <span key={skill} className="chip" style={{ borderColor: 'rgba(236, 253, 245, 0.2)', color: '#d1fae5' }}>
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p style={{ color: '#a7f3d0', opacity: 0.7, fontSize: '0.88rem' }}>Highlight your strongest skills here.</p>
          )}
          <div className="social-row" style={{ marginTop: '0.75rem' }}>
            {socialLinks.github && <a href={socialLinks.github} style={{ color: '#6ee7b7', borderColor: 'rgba(110, 231, 183, 0.3)' }}>GitHub</a>}
            {socialLinks.linkedin && <a href={socialLinks.linkedin} style={{ color: '#6ee7b7', borderColor: 'rgba(110, 231, 183, 0.3)' }}>LinkedIn</a>}
            {socialLinks.website && <a href={socialLinks.website} style={{ color: '#6ee7b7', borderColor: 'rgba(110, 231, 183, 0.3)' }}>Website</a>}
            {avatarUrl && <span className="badge" style={{ borderColor: 'rgba(110, 231, 183, 0.3)', color: '#a7f3d0' }}>Avatar set</span>}
          </div>
        </div>
      </section>
    </div>
  );
}

export default EmeraldTemplate;
