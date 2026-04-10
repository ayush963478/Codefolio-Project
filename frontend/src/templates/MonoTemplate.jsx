function MonoTemplate({ data }) {
  const { name, bio, projects = [], skills = [], username } = data || {};

  return (
    <div className="template-mono">
      <header className="mono-header">
        <p className="mono-kicker">Portfolio</p>
        <h1>{name || 'Your Name'}</h1>
        <p className="mono-username">@{username || 'username'}</p>
        <p style={{ fontSize: '0.9rem', lineHeight: 1.5 }}>{bio || 'Minimal monochrome layout focused on content clarity.'}</p>
      </header>

      <div className="mono-columns">
        <section>
          <h2>Selected work</h2>
          {projects.length > 0 ? (
            <ul className="project-list">
              {projects.slice(0, 4).map((project, index) => (
                <li key={index} className="project-card">
                  <h3>{project.title}</h3>
                  <p className="project-description">{project.description}</p>
                  <div className="project-links">
                    {project.repoLink && (
                      <a href={project.repoLink} target="_blank" rel="noreferrer">
                        Repo ↗
                      </a>
                    )}
                    {project.liveLink && (
                      <a href={project.liveLink} target="_blank" rel="noreferrer">
                        Live ↗
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">No projects yet.</p>
          )}
        </section>

        <section>
          <h2>Core skills</h2>
          {skills.length > 0 ? (
            <div className="chips">
              {skills.flatMap((group) => group.skills || []).slice(0, 12).map((skill) => (
                <span key={skill} className="chip">
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="muted">No skills yet.</p>
          )}
        </section>
      </div>
    </div>
  );
}

export default MonoTemplate;
