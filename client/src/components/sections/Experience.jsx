export default function Experience({ data }) {
  if (!data || !Array.isArray(data.items)) return null;

  return (
    <section className="content-section section" id="experience">
      <div className="section-heading reveal visible">
        <span>{data.sectionLabel}</span>
        <h2 dangerouslySetInnerHTML={{ __html: data.sectionHeading }} />
      </div>

      <div className="timeline">
        {data.items.map((job, i) => (
          <article key={i} className="timeline-item reveal visible" style={{ transitionDelay: `${i * 100}ms` }}>
            <div className="timeline-node"><span></span></div>
            <div className="timeline-date">{job.period}</div>
            <div className="timeline-card tilt-card">
              <div className="job-head">
                <div>
                  <span>{job.company}</span>
                  <h3>{job.role}</h3>
                </div>
                <b>{job.statusLabel}</b>
              </div>
              <ul>
                {job.bullets && job.bullets.map((bullet, j) => (
                  <li key={j}>{bullet}</li>
                ))}
              </ul>
              <div className="tech-row">
                {job.tech && job.tech.map((techItem, j) => (
                  <span key={j}>{techItem}</span>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
