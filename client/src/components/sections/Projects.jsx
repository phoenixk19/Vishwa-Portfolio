export default function Projects({ data }) {
  if (!data || !Array.isArray(data.items)) return null;

  const renderVisual = (visual, index) => {
    switch (visual) {
      case 'kanban':
        return (
          <div className="project-visual visual-task">
            <div className="kanban">
              <div><i></i><i></i><i></i></div>
              <div><i></i><i></i></div>
              <div><i></i><i></i><i></i></div>
            </div>
            <span className="project-index">0{index + 1}</span>
          </div>
        );
      case 'extension':
        return (
          <div className="project-visual visual-extension">
            <div className="extension-stack">
              <div><b>VOL+</b><small>EQ Presets</small></div>
              <div><b>CAP</b><small>Scroll Shot</small></div>
              <div><b>URL</b><small>CSV Export</small></div>
            </div>
            <span className="project-index">0{index + 1}</span>
          </div>
        );
      case 'game':
        return (
          <div className="project-visual visual-game">
            <div className="pixel-world">
              <span className="moon"></span><span className="player"></span><span className="ground"></span>
              <i></i><i></i><i></i>
            </div>
            <span className="project-index">0{index + 1}</span>
          </div>
        );
      case 'dashboard':
      default:
        return (
          <div className="project-visual visual-print">
            <div className="window-mini">
              <div className="window-bar"><span></span><span></span><span></span></div>
              <div className="dashboard-lines"><i></i><i></i><i></i><i></i><i></i></div>
              <div className="dashboard-chart"></div>
            </div>
            <span className="project-index">0{index + 1}</span>
          </div>
        );
    }
  };

  return (
    <section className="content-section section" id="projects">
      <div className="section-heading reveal visible">
        <span>{data.sectionLabel}</span>
        <h2 dangerouslySetInnerHTML={{ __html: data.sectionHeading }} />
        {data.sectionDescription && <p>{data.sectionDescription}</p>}
      </div>

      <div className="projects-grid">
        {data.items.map((project, i) => (
          <article key={i} className="project-card tilt-card reveal visible" tabIndex="0" style={{ transitionDelay: `${i * 80}ms` }}>
            {renderVisual(project.visual, i)}
            <div className="project-content">
              <div className="project-meta"><span>{project.type}</span><b>{project.badge}</b></div>
              <h3>{project.title}</h3>
              <p>{project.description}</p>
              <div className="tech-row">
                {project.tech && project.tech.map((techItem, j) => (
                  <span key={j}>{techItem}</span>
                ))}
              </div>
              {(project.githubUrl || project.liveUrl) && (
                <div className="project-links">
                  {project.githubUrl && (
                    <a href={project.githubUrl} target="_blank" rel="noreferrer">GitHub</a>
                  )}
                  {project.liveUrl && (
                    <a href={project.liveUrl} target="_blank" rel="noreferrer">Live</a>
                  )}
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
