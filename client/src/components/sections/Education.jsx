export default function Education({ data }) {
  if (!data) return null;

  return (
    <section className="content-section section" id="education">
      <div className="section-heading reveal visible">
        <span>{data.sectionLabel}</span>
        <h2 dangerouslySetInnerHTML={{ __html: data.sectionHeading }} />
      </div>

      <div className="education-grid">
        <article className="education-feature reveal visible tilt-card">
          <div className="degree-orbit">
            <span>{data.gpa || 'N/A'}</span>
            <small>FINAL GPA</small>
          </div>
          <div>
            <span>{data.period}</span>
            <h3>{data.degree}</h3>
            <p>{data.institution}</p>
            <small>{data.description}</small>
          </div>
        </article>

        <div className="certificate-list reveal visible" style={{ transitionDelay: '100ms' }}>
          {data.certifications && data.certifications.map((cert, i) => (
            <article key={i}>
              <span>{cert.year}</span>
              <div>
                <h3>{cert.title}</h3>
                <p>{cert.institution}</p>
              </div>
              <b>↗</b>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
