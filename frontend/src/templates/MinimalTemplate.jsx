function MinimalTemplate({ data }) {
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
    <div className="template-minimal">
      <div className="template-minimal-header">
        {avatarUrl ? (
          <div className="avatar">
            <img src={avatarUrl} alt={name} />
          </div>
        ) : (
          <div className="avatar placeholder">
            {name ? name.charAt(0).toUpperCase() : '?'}
          </div>
        )}
        <div>
          <h1>{name || 'Your name'}</h1>
          <p className="username">@{username || 'username'}</p>
          <p className="bio">{bio || 'Short developer bio goes here.'}</p>
          <div className="template-minimal-meta">
            {isPro && <span className="badge pro">✦ Pro</span>}
          </div>
          <div className="social-row">
            {socialLinks.github && (
              <a href={socialLinks.github} target="_blank" rel="noreferrer">
                GitHub
              </a>
            )}
            {socialLinks.linkedin && (
              <a href={socialLinks.linkedin} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
            )}
            {socialLinks.twitter && (
              <a href={socialLinks.twitter} target="_blank" rel="noreferrer">
                Twitter
              </a>
            )}
            {socialLinks.website && (
              <a href={socialLinks.website} target="_blank" rel="noreferrer">
                Website
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="template-grid">
        <section>
          <h2>Projects</h2>
          {projects && projects.length > 0 ? (
            <ul className="project-list">
              {projects.map((p, idx) => (
                <li key={idx} className="project-card" style={{ animationDelay: `${idx * 80}ms` }}>
                  <div className="project-header">
                    <h3>{p.title}</h3>
                    <div className="chips">
                      {p.techStack?.map((t) => (
                        <span key={t} className="chip">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <p className="project-description">{p.description}</p>
                  <div className="project-links">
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
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">Add at least one project to showcase your work.</p>
          )}
        </section>

        <section>
          <h2>Skills</h2>
          {skills && skills.length > 0 ? (
            <div className="skills-grid">
              {skills.map((category) => (
                <div key={category.category} className="skills-column">
                  <h3>{category.category}</h3>
                  <div className="chips">
                    {category.skills?.map((s) => (
                      <span key={s} className="chip">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="muted">
              List your frontend, backend, and DevOps skills so recruiters can scan
              quickly.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

export default MinimalTemplate;
