function CyberpunkTemplate({ data }) {
  const {
    name,
    bio,
    avatarUrl,
    socialLinks = {},
    projects = [],
    skills = [],
    isPro,
    username,
  } = data || {};

  return (
    <div className="template-cyber">
      <div className="template-cyber-header">
        <div className="glow-orbit" />
        <div className="identity">
          <div className="avatar neon">
            {avatarUrl ? (
              <img src={avatarUrl} alt={name} />
            ) : (
              <span>{name ? name.charAt(0).toUpperCase() : '?'}</span>
            )}
          </div>
          <div>
            <h1>{name || 'Neon Coder'}</h1>
            <p className="username" style={{ fontFamily: 'var(--font-mono)', color: '#94a3b8', fontSize: '0.82rem' }}>
              @{username || 'username'}
            </p>
            <p className="bio" style={{ fontSize: '0.88rem', color: '#cbd5e1', marginTop: '0.25rem' }}>
              {bio || 'Describe your hacker origin story.'}
            </p>
            <div className="tag-row">
              <span className="badge">Open Source</span>
              {isPro && <span className="badge pro">✦ Pro</span>}
            </div>
          </div>
        </div>
        <div className="social-row">
          {socialLinks.github && (
            <a href={socialLinks.github} target="_blank" rel="noreferrer">
              GH
            </a>
          )}
          {socialLinks.linkedin && (
            <a href={socialLinks.linkedin} target="_blank" rel="noreferrer">
              IN
            </a>
          )}
          {socialLinks.twitter && (
            <a href={socialLinks.twitter} target="_blank" rel="noreferrer">
              X
            </a>
          )}
          {socialLinks.website && (
            <a href={socialLinks.website} target="_blank" rel="noreferrer">
              WWW
            </a>
          )}
        </div>
      </div>

      <div className="template-cyber-grid">
        <section className="panel">
          <div className="panel-header">
            <span className="panel-label">Projects</span>
            <span className="panel-dot" />
          </div>
          {projects && projects.length > 0 ? (
            <ul className="timeline">
              {projects.map((p, idx) => (
                <li key={idx}>
                  <div className="timeline-node" />
                  <div className="timeline-card">
                    <h3>{p.title}</h3>
                    <p>{p.description}</p>
                    <div className="chips" style={{ marginTop: '0.35rem' }}>
                      {p.techStack?.map((t) => (
                        <span key={t} className="stack-pill">
                          {t}
                        </span>
                      ))}
                    </div>
                    <div className="project-links" style={{ marginTop: '0.35rem' }}>
                      {p.repoLink && (
                        <a href={p.repoLink} target="_blank" rel="noreferrer">
                          Repo ↗
                        </a>
                      )}
                      {p.liveLink && (
                        <a href={p.liveLink} target="_blank" rel="noreferrer">
                          Live ↗
                        </a>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">Ship a side project and it will show up here.</p>
          )}
        </section>

        <section className="panel">
          <div className="panel-header">
            <span className="panel-label">Stacks</span>
            <span className="panel-dot" />
          </div>
          {skills && skills.length > 0 ? (
            <div className="skills-grid">
              {skills.map((category) => (
                <div key={category.category} className="skills-column">
                  <h3 style={{ color: '#a5b4fc' }}>{category.category}</h3>
                  <div className="chips">
                    {category.skills?.map((s) => (
                      <span key={s} className="stack-pill">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="muted">Frontend, backend, cloud, infra – tag them all.</p>
          )}
        </section>
      </div>
    </div>
  );
}

export default CyberpunkTemplate;
