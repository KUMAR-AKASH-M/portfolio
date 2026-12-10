import { useEffect, useRef, useState } from 'react'

const ROLES = [
  'Software Developer',
  'Open Source Contributor',
  'Full-Stack Developer',
  'CS Student @ LPU',
]

function Reveal({ children, className = '' }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.12 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className={`reveal ${visible ? 'visible' : ''} ${className}`}>
      {children}
    </div>
  )
}

function SectionHeading({ index, title }) {
  return (
    <Reveal>
      <p className="section-kicker">
        <span className="red-dot-small" /> {index}
      </p>
      <h2 className="section-title">{title}</h2>
    </Reveal>
  )
}

const TIMELINE = [
  {
    period: 'Apr 2020 – May 2021',
    title: 'Matriculation',
    place: 'Delhi Public School, Supaul',
    detail: '60%',
  },
  {
    period: 'May 2021 – May 2023',
    title: 'Intermediate',
    place: 'Bright Career School, Purnea, Bihar',
    detail: '',
  },
  {
    period: 'Aug 2023 – May 2025',
    title: 'Diploma in Computer Science and Engineering',
    place: '',
    detail: 'CGPA 7.1',
  },
  {
    period: 'Aug 2025 – May 2028',
    title: 'BTech CSE (Lateral Entry)',
    place: 'Lovely Professional University',
    detail: '',
  },
]

const PROJECTS = [
  {
    name: 'Micro-metaverse',
    desc: 'Walkable 3D mini-metaverse of the LPU campus with avatar, proximity chat and voice; universal locations via Mapbox Geocoding and shareable links.',
    tags: ['React', 'Vite', 'Mapbox', 'Three.js'],
    repo: 'https://github.com/KUMAR-AKASH-M/micro-metaverse',
  },
  {
    name: 'Veyra',
    desc: 'Decentralized betting platform on Solana.',
    tags: ['Solana', 'Anchor', 'Rust', 'Next.js', 'TypeScript'],
    repo: 'https://github.com/KUMAR-AKASH-M/Veyra',
  },
  {
    name: 'VartaCast',
    desc: 'Riverside-style remote recording studio for podcasts.',
    tags: ['Next.js', 'React', 'Node.js', 'MongoDB', 'Socket.IO'],
    repo: 'https://github.com/KUMAR-AKASH-M/VartaCast',
  },
  {
    name: 'Timetable Planner',
    desc: 'Personal timetable and clash detection with alternative-section suggestions.',
    tags: ['React', 'Vite'],
    repo: 'https://github.com/KUMAR-AKASH-M/timetable-planner',
    live: 'https://kumar-akash-m.github.io/timetable-planner/',
  },
  {
    name: 'TapTag',
    desc: 'Android NFC/RFID card reader app.',
    tags: ['Kotlin', 'Android'],
    repo: 'https://github.com/KUMAR-AKASH-M/TapTag',
  },
  {
    name: 'many-minds',
    desc: 'Offline multi-model agent CLI — several small specialist models working together.',
    tags: ['Python', 'CLI'],
    repo: 'https://github.com/KUMAR-AKASH-M/many-minds',
  },
]

const SKILL_GROUPS = [
  {
    group: 'Languages',
    skills: ['C++', 'JavaScript', 'TypeScript', 'Python', 'Java', 'SQL', 'Kotlin', 'Rust'],
  },
  {
    group: 'Frontend',
    skills: ['React.js', 'Next.js', 'Tailwind CSS', 'HTML', 'CSS', 'Three.js'],
  },
  {
    group: 'Backend & Database',
    skills: ['Node.js', 'Express.js', 'MongoDB', 'PostgreSQL', 'Redis'],
  },
  {
    group: 'Tools',
    skills: ['Git', 'GitHub', 'Docker', 'Firebase', 'WebSockets', 'REST APIs', 'Mapbox'],
  },
]

const TRAINING = [
  {
    title: 'Advanced Backend Development with Node.js, Express and MongoDB',
    org: 'Lovely Professional University',
    detail: 'Grade A · Jun–Jul 2026',
  },
  {
    title: 'Web Development Training',
    org: 'Decent Design LLP',
    detail: 'Jun–Jul 2024',
  },
  {
    title: 'Inno-Tech — National-level innovation event',
    org: 'Pushpa Gujral Science City',
    detail: '2nd position · Mar 2025',
  },
]

export default function App() {
  const [roleIndex, setRoleIndex] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const timer = setInterval(() => {
      setRoleIndex((i) => (i + 1) % ROLES.length)
    }, 2400)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="page">
      <header className="nav">
        <a href="#top" className="nav-logo">
          <span className="red-dot-small" /> KA
        </a>
        <button
          className="nav-toggle"
          aria-label="Toggle navigation"
          onClick={() => setMenuOpen((o) => !o)}
        >
          {menuOpen ? '✕' : '☰'}
        </button>
        <nav className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
          <a href="#timeline" onClick={() => setMenuOpen(false)}>Timeline</a>
          <a href="#projects" onClick={() => setMenuOpen(false)}>Projects</a>
          <a href="#opensource" onClick={() => setMenuOpen(false)}>Open Source</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
        </nav>
      </header>

      <main id="top">
        <section className="hero">
          <span className="hero-dot" aria-hidden="true" />
          <h1 className="hero-title">PORTFOLIO</h1>
          <p className="hero-name">Kumar Akash</p>
          <p className="hero-role" key={roleIndex}>{ROLES[roleIndex]}</p>
          <p className="hero-sub">
            BTech CSE student building in public — open source, web apps, and
            things that ship.
          </p>
          <div className="hero-actions">
            <a className="btn btn-red" href="#projects">See my work</a>
            <a className="btn btn-outline" href="#contact">Let&apos;s connect</a>
          </div>
          <a className="hero-scroll" href="#about" aria-label="Scroll to about">
            ↓
          </a>
        </section>

        <section id="about" className="section">
          <SectionHeading index="01 — About" title="About" />
          <Reveal>
            <p className="about-text">
              I&apos;m a BTech Computer Science student at Lovely Professional
              University (lateral entry, 2025–2028) with a Diploma in Computer
              Science and Engineering (CGPA 7.1). I contribute to JupyterLab,
              build web apps and dev tools, and share the work in public on X
              as{' '}
              <a href="https://x.com/KumarAkash84096" target="_blank" rel="noreferrer">
                @KumarAkash84096
              </a>
              .
            </p>
            <p className="about-text">
              I like small, testable problems, real users, and shipping things
              people can actually open and use.
            </p>
          </Reveal>
        </section>

        <section id="timeline" className="section">
          <SectionHeading index="02 — Timeline" title="Timeline" />
          <ol className="timeline">
            {TIMELINE.map((item) => (
              <li key={item.title}>
                <Reveal>
                  <span className="timeline-period">{item.period}</span>
                  <h3>{item.title}</h3>
                  {item.place && <p className="timeline-place">{item.place}</p>}
                  {item.detail && <p className="timeline-detail">{item.detail}</p>}
                </Reveal>
              </li>
            ))}
          </ol>
        </section>

        <section id="projects" className="section">
          <SectionHeading index="03 — Projects" title="Projects" />
          <div className="project-grid">
            {PROJECTS.map((p) => (
              <Reveal key={p.name} className="project-card">
                <h3>{p.name}</h3>
                <p>{p.desc}</p>
                <ul className="tags">
                  {p.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <div className="project-links">
                  <a href={p.repo} target="_blank" rel="noreferrer">
                    GitHub →
                  </a>
                  {p.live && (
                    <a href={p.live} target="_blank" rel="noreferrer">
                      Live site →
                    </a>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="opensource" className="section">
          <SectionHeading index="04 — Open Source" title="Open Source" />
          <Reveal>
            <div className="oss-card">
              <h3>JupyterLab</h3>
              <p className="oss-big">
                3 merged PRs <span className="oss-muted">(#20387, #20406, #20431)</span>
              </p>
              <p className="oss-big">3 open PRs — and counting.</p>
              <p>
                Contributing toward GSoC 2027: small, testable fixes, reviewed
                and merged upstream.
              </p>
              <a
                href="https://github.com/jupyterlab/jupyterlab/pulls?q=is%3Apr+author%3AKUMAR-AKASH-M+is%3Amerged"
                target="_blank"
                rel="noreferrer"
              >
                See merged PRs →
              </a>
            </div>
          </Reveal>
        </section>

        <section id="skills" className="section">
          <SectionHeading index="05 — Skills" title="Skills" />
          <div className="skill-groups">
            {SKILL_GROUPS.map((g) => (
              <Reveal key={g.group}>
                <h3>{g.group}</h3>
                <ul className="tags tags-big">
                  {g.skills.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="training" className="section">
          <SectionHeading index="06 — Training &amp; Achievements" title="Training &amp; Achievements" />
          <div className="training-list">
            {TRAINING.map((t) => (
              <Reveal key={t.title} className="training-item">
                <h3>{t.title}</h3>
                <p>
                  {t.org} · {t.detail}
                </p>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="contact" className="section contact">
          <Reveal>
            <p className="section-kicker">
              <span className="red-dot-small" /> 07 — Contact
            </p>
            <h2 className="section-title">Let&apos;s Connect</h2>
            <p className="contact-text">
              Open to freelance, collaborations, and full-time roles.
            </p>
            <div className="contact-links">
              <a href="https://github.com/kumar-akash-m" target="_blank" rel="noreferrer">
                GitHub
              </a>
              <a
                href="https://www.linkedin.com/in/kumar-akash01"
                target="_blank"
                rel="noreferrer"
              >
                LinkedIn
              </a>
              <a href="https://x.com/KumarAkash84096" target="_blank" rel="noreferrer">
                X
              </a>
              <a href="mailto:kumaraakash.mishra@gmail.com">Email</a>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="footer">
        <p>© 2026 Kumar Akash · Built with React &amp; Vite</p>
      </footer>
    </div>
  )
}
