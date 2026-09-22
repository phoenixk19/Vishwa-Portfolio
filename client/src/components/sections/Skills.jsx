import { useState } from 'react';

export default function Skills({ data }) {
  if (!data) return null;

  const [activeCat, setActiveCat] = useState('frontend');

  const categories = [
    { id: 'frontend', num: '01', title: 'Frontend Development', items: data.frontend || [] },
    { id: 'backend', num: '02', title: 'Backend & Serverless', items: data.backend || [] },
    { id: 'database', num: '03', title: 'Data & Tooling', items: data.database || [] },
    { id: 'languages', num: '04', title: 'Languages & Engines', items: data.languages || [] }
  ];

  const activeData = categories.find(c => c.id === activeCat);

  return (
    <section className="content-section section" id="skills">
      <div className="section-heading reveal visible">
        <span>{data.sectionLabel}</span>
        <h2 dangerouslySetInnerHTML={{ __html: data.sectionHeading }} />
      </div>

      <div className="skills-layout">
        <div className="skill-categories reveal visible">
          {categories.map((cat) => (
            <article 
              key={cat.id}
              className={`skill-category ${activeCat === cat.id ? 'active' : ''}`}
              onClick={() => setActiveCat(cat.id)}
            >
              <div><span>{cat.num}</span><h3>{cat.title}</h3></div><b>→</b>
            </article>
          ))}
        </div>

        <div className="skill-display reveal visible tilt-card">
          <div className="radar" aria-hidden="true">
            <i></i><i></i><i></i><i></i>
            <div className="radar-sweep"></div>
          </div>
          <div className="skill-display-content" id="skillDisplay">
            <span>{activeData?.num} // SYSTEM SUB-ROUTINE</span>
            <h3>{activeData?.title}</h3>
            <div className="skill-bars">
              {activeData?.items.map((skill, j) => (
                <div key={j}>
                  <div className="skill-bar-head"><span>{skill.name}</span><span>{skill.value}%</span></div>
                  <div className="skill-bar-track">
                    <div className="skill-bar-fill" style={{ width: `${skill.value}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="soft-skills reveal visible">
        {data.soft && data.soft.map((softSkill, j) => (
          <span key={j}>{softSkill}</span>
        ))}
      </div>
    </section>
  );
}
