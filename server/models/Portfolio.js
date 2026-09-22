import mongoose from 'mongoose';

const portfolioSchema = new mongoose.Schema({
  hero: {
    name: { type: String, default: 'VISHWA BANDARA' },
    title: { type: String, default: 'FULL-STACK DEVELOPER' },
    description: { type: String, default: 'I build reliable web and mobile experiences across the stack — from polished React interfaces to scalable APIs, databases, automation and production deployment.' },
    terminalPrefix: { type: String, default: 'root@vishwa:~$' },
    statusText: { type: String, default: 'SYSTEM ONLINE // AVAILABLE FOR OPPORTUNITIES' },
    typewriterPhrases: { type: [String], default: ['build scalable web systems', 'engineer reliable backends', 'ship mobile experiences', 'automate repetitive workflows'] },
    evilTypewriterPhrases: { type: [String], default: ['dominate the digital realm', 'corrupt legacy codebases', 'deploy chaos to production', 'rewrite the rules of the stack'] },
    stats: { type: [{ label: String, value: String, isDecimal: Boolean }], default: [{ label: 'Years Active', value: '3', isDecimal: false }, { label: 'Projects Shipped', value: '20', isDecimal: false }, { label: 'Final GPA', value: '3.81', isDecimal: true }] },
    systemCard: { type: [{ label: String, value: String, highlight: Boolean }], default: [{ label: 'STATUS', value: 'AVAILABLE FOR HIRE', highlight: true }, { label: 'STACK', value: 'FULL-STACK', highlight: false }, { label: 'UPTIME', value: '3+ YEARS', highlight: false }, { label: 'PROJECTS', value: '20 SHIPPED', highlight: false }] },
    evilSystemCard: { type: [{ label: String, value: String, highlight: Boolean }], default: [{ label: 'STATUS', value: 'EVIL MODE READY', highlight: true }, { label: 'STACK', value: 'FULL-STACK', highlight: false }, { label: 'UPTIME', value: '666+ DAYS', highlight: false }, { label: 'TARGETS', value: '20 PROJECTS', highlight: false }] },
  },
  about: {
    sectionLabel: { type: String, default: '01 // SHADOW PROFILE' },
    heading: { type: String, default: 'The person behind.' },
    bio: { type: [String], default: ["I'm Vishwa Bandara — a full-stack developer who operates across every layer of the stack. From crafting pixel-perfect React interfaces to engineering the APIs and databases that power them.", "Currently studying at SLIATE (Final GPA: 3.81) while shipping production projects at Morai Digital Solutions. My tools are sharp, my deployments are clean, and my code doesn't break in production."] },
    signature: { type: String, default: '— Vishwa' },
    consoleLines: { type: [{ prompt: String, output: String }], default: [{ prompt: 'whoami', output: 'vishwa-bandara // full-stack dev // builder' }, { prompt: 'cat status.txt', output: 'Available for opportunities. GPA 3.81. Systems online.' }] },
  },
  experience: {
    sectionLabel: { type: String, default: '02 // CAREER PATH' },
    sectionHeading: { type: String, default: 'Experience <em>timeline.</em>' },
    items: {
      type: [{
        company: String,
        role: String,
        period: String,
        type: { type: String },
        statusLabel: String,
        bullets: [String],
        tech: [String],
      }],
      default: [
        { company: 'Morai Digital Solutions', role: 'Full-Stack Developer', period: 'OCT 2024 — PRESENT', type: 'FULL-TIME', statusLabel: 'ACTIVE DEPLOYMENT', bullets: ['Built full-stack web and mobile applications using Next.js, MERN stack and React Native.', 'Managed Supabase backend services and tested APIs with Postman and Selenium automation.', 'Deployed and maintained projects on Vercel, Render and GitHub Actions CI/CD pipelines.'], tech: ['Next.js', 'MERN', 'React Native', 'Supabase', 'Vercel'] },
        { company: 'Sadhaka Online Academy', role: 'Intern Full-Stack Web Developer', period: 'JAN 2022 — SEPT 2023', type: 'INTERNSHIP', statusLabel: 'MISSION COMPLETE', bullets: ['Developed dynamic web applications using PHP and MySQL on a shared hosting stack.', 'Performed web testing and browser automation using Selenium WebDriver.', 'Managed web hosting and site deployments via InfinityFree.'], tech: ['PHP', 'MySQL', 'Selenium', 'HTML/CSS'] },
      ],
    },
  },
  skills: {
    sectionLabel: { type: String, default: '03 // CAPABILITY MATRIX' },
    sectionHeading: { type: String, default: 'Technical <em>arsenal.</em>' },
    frontend: { type: [{ name: String, value: Number }], default: [{ name: 'Next.js', value: 92 }, { name: 'React.js', value: 90 }, { name: 'TypeScript', value: 84 }, { name: 'HTML5 / CSS3', value: 94 }] },
    backend: { type: [{ name: String, value: Number }], default: [{ name: 'Node.js / Express', value: 86 }, { name: 'Supabase', value: 88 }, { name: 'PHP', value: 82 }, { name: 'React Native', value: 80 }] },
    database: { type: [{ name: String, value: Number }], default: [{ name: 'MongoDB', value: 85 }, { name: 'MySQL', value: 84 }, { name: 'Firebase', value: 78 }, { name: 'Postman / Selenium', value: 86 }] },
    languages: { type: [{ name: String, value: Number }], default: [{ name: 'JavaScript ES6+', value: 92 }, { name: 'TypeScript', value: 84 }, { name: 'Java / C#', value: 74 }, { name: 'Godot / GDScript', value: 70 }] },
    soft: { type: [String], default: ['Problem Solving', 'Team Collaboration', 'Fast Learner', 'Clean Code', 'System Design', 'Agile / Scrum', 'Code Review', 'Documentation'] },
  },
  projects: {
    sectionLabel: { type: String, default: '04 // SELECTED BUILDS' },
    sectionHeading: { type: String, default: 'Projects <em>in production.</em>' },
    sectionDescription: { type: String, default: 'A selection of projects demonstrating backend logic, serverless architecture, browser tooling and responsive systems.' },
    items: {
      type: [{
        title: String,
        type: { type: String },
        badge: String,
        description: String,
        tech: [String],
        githubUrl: { type: String, default: '' },
        liveUrl: { type: String, default: '' },
        visual: { type: String, enum: ['dashboard', 'kanban', 'extension', 'game', 'custom'], default: 'dashboard' },
      }],
      default: [
        { title: 'Volunteer Management SaaS', type: 'SAAS PLATFORM', badge: 'LIVE', description: 'Full-stack volunteer coordination platform with dashboards, real-time scheduling and role management built on the MERN stack.', tech: ['MERN', 'Supabase', 'Vercel'], githubUrl: 'https://github.com/', liveUrl: 'https://example.com/', visual: 'dashboard' },
        { title: 'Real Estate App', type: 'MOBILE APP', badge: 'SHIPPED', description: 'Cross-platform property listing and management application with search, filters and integrated authentication using React Native and Supabase.', tech: ['React Native', 'Next.js', 'MongoDB', 'Vercel'], githubUrl: 'https://github.com/', liveUrl: 'https://example.com/', visual: 'kanban' },
        { title: 'Chrome Extension Suite', type: 'BROWSER UTILITIES', badge: '3 TOOLS', description: 'A utility collection featuring volume boosting, full-page screenshots and URL management with CSV export.', tech: ['JavaScript', 'Chrome APIs', 'CSV'], githubUrl: 'https://github.com/', liveUrl: 'https://example.com/', visual: 'extension' },
        { title: '2D Game Development', type: 'GAME SYSTEMS', badge: '4 BUILDS', description: 'Side-scrolling games focused on collision logic, sprite animation and responsive gameplay systems.', tech: ['JavaScript', 'Java', 'HTML/CSS'], githubUrl: 'https://github.com/', liveUrl: 'https://example.com/', visual: 'game' },
      ],
    },
  },
  education: {
    sectionLabel: { type: String, default: '05 // KNOWLEDGE BASE' },
    sectionHeading: { type: String, default: 'Education & <em>certification.</em>' },
    gpa: { type: String, default: '3.81' },
    period: { type: String, default: 'SEP 2023 — PRESENT' },
    institution: { type: String, default: 'Advanced Technological Institute | SLIATE' },
    degree: { type: String, default: 'Undergraduate' },
    description: { type: String, default: 'Programming, software development, web development, database management, operating systems and enterprise systems.' },
    certifications: {
      type: [{ year: String, title: String, institution: String }],
      default: [
        { year: '2018', title: 'Diploma in Spoken English', institution: 'British Way English Academy' },
        { year: '2019', title: 'NVQ 3 — Computer Application Assistant', institution: 'CIA Computer Institute' },
        { year: 'CERT', title: 'Web Design for Beginners', institution: 'University of Moratuwa' },
        { year: 'CERT', title: 'Web Development Masterclass', institution: 'Udemy' },
      ],
    },
  },
  contact: {
    heading: { type: String, default: 'Have a system to build?' },
    subtext: { type: String, default: "Let's turn the idea into a stable, useful and production-ready digital experience." },
    email: { type: String, default: 'vishwabandara145@gmail.com' },
    phone: { type: String, default: '+94 76 607 0145' },
    location: { type: String, default: 'Eheliyagoda, Sri Lanka' },
  },
  marquee: {
    type: [String],
    default: ['NEXT.JS', 'REACT.JS', 'NODE.JS', 'SUPABASE', 'MONGODB', 'TYPESCRIPT', 'REACT NATIVE', 'PHP', 'MYSQL', 'FIREBASE', 'VERCEL', 'GODOT'],
  },
  meta: {
    siteName: { type: String, default: 'VISHWA.DEV' },
    siteTitle: { type: String, default: 'Vishwa Bandara | Full-Stack Developer' },
    siteDescription: { type: String, default: 'Vishwa Bandara — Full-Stack Developer portfolio. Next.js, MERN, React Native, Supabase, PHP and automation.' },
  },
}, { timestamps: true });

export default mongoose.model('Portfolio', portfolioSchema);
