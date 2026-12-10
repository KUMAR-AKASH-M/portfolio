import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Lenis from 'lenis'
import SplitText from './bits/SplitText'
import Magnet from './bits/Magnet'
import SpotlightCard from './bits/SpotlightCard'
import './bits/SpotlightCard.css'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const ROLES = [
  'Software Developer',
  'Open Source Contributor',
  'Full-Stack Developer',
  'CS Student @ LPU',
]

const HERO_IMG = `${import.meta.env.BASE_URL}media-generation-hero-illustration-0-105e4927-9e1f-4c4e-932f-4a7b3f8cb16b.png`

const MARQUEE_WORDS = [
  'Software Developer',
  'Open Source Contributor',
  'Full-Stack Developer',
  'React',
  'TypeScript',
  'JupyterLab',
  'Building in Public',
]

function Reveal({ children, className = '', delay = 0 }) {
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
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`reveal ${visible ? 'visible' : ''} ${className}`}
    >
      {children}
    </div>
  )
}

function SectionHeading({ index, statement, reduced }) {
  return (
    <Reveal>
      <p className="section-kicker">
        <span className="red-dot-small" /> {index}
      </p>
      {reduced ? (
        <h2 className="section-title">{statement}</h2>
      ) : (
        <SplitText
          tag="h2"
          text={statement}
          className="section-title"
          splitType="words"
          effect="rise"
          trigger="view"
          delay={55}
          duration={0.9}
        />
      )}
    </Reveal>
  )
}

const ART = {
  globe: (
    <svg viewBox="0 0 64 64" fill="none" stroke="#fff6e5" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="32" cy="32" r="22" />
      <ellipse cx="32" cy="32" rx="10" ry="22" />
      <line x1="10" y1="32" x2="54" y2="32" />
      <path d="M46 8 L46 14" />
      <circle cx="46" cy="18" r="3" />
    </svg>
  ),
  chart: (
    <svg viewBox="0 0 64 64" fill="none" stroke="#fff6e5" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="14" y1="50" x2="14" y2="34" />
      <line x1="26" y1="50" x2="26" y2="26" />
      <line x1="38" y1="50" x2="38" y2="18" />
      <line x1="50" y1="50" x2="50" y2="12" />
      <polyline points="12,30 26,22 40,26 54,12" />
    </svg>
  ),
  mic: (
    <svg viewBox="0 0 64 64" fill="none" stroke="#fff6e5" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="25" y="8" width="14" height="28" rx="7" />
      <path d="M19 30 a13 13 0 0 0 26 0" />
      <line x1="32" y1="43" x2="32" y2="52" />
      <line x1="24" y1="52" x2="40" y2="52" />
    </svg>
  ),
  calendar: (
    <svg viewBox="0 0 64 64" fill="none" stroke="#fff6e5" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="10" y="14" width="44" height="40" rx="4" />
      <line x1="10" y1="26" x2="54" y2="26" />
      <line x1="22" y1="8" x2="22" y2="18" />
      <line x1="42" y1="8" x2="42" y2="18" />
      <polyline points="20,40 28,48 44,34" />
    </svg>
  ),
  nfc: (
    <svg viewBox="0 0 64 64" fill="none" stroke="#fff6e5" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="8" y="34" width="26" height="18" rx="3" />
      <line x1="14" y1="42" x2="24" y2="42" />
      <path d="M40 46 a10 10 0 0 1 0 -14" />
      <path d="M46 52 a18 18 0 0 1 0 -26" />
      <path d="M52 58 a26 26 0 0 1 0 -38" />
    </svg>
  ),
  nodes: (
    <svg viewBox="0 0 64 64" fill="none" stroke="#fff6e5" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="16" cy="18" r="6" />
      <circle cx="48" cy="16" r="6" />
      <circle cx="32" cy="46" r="6" />
      <line x1="21" y1="21" x2="27" y2="41" />
      <line x1="43" y1="20" x2="37" y2="42" />
      <line x1="22" y1="18" x2="42" y2="16" />
    </svg>
  ),
}

const TIMELINE = [
  {
    period: 'Apr 2020 – May 2021',
    title: 'Matriculation',
    place: 'Delhi Public School, Supaul',
    detail: '',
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
    detail: '',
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
    art: 'globe',
  },
  {
    name: 'Veyra',
    desc: 'Decentralized betting platform on Solana.',
    tags: ['Solana', 'Anchor', 'Rust', 'Next.js', 'TypeScript'],
    repo: 'https://github.com/KUMAR-AKASH-M/Veyra',
    art: 'chart',
  },
  {
    name: 'VartaCast',
    desc: 'Riverside-style remote recording studio for podcasts.',
    tags: ['Next.js', 'React', 'Node.js', 'MongoDB', 'Socket.IO'],
    repo: 'https://github.com/KUMAR-AKASH-M/VartaCast',
    art: 'mic',
  },
  {
    name: 'Timetable Planner',
    desc: 'Personal timetable and clash detection with alternative-section suggestions.',
    tags: ['React', 'Vite'],
    repo: 'https://github.com/KUMAR-AKASH-M/timetable-planner',
    live: 'https://kumar-akash-m.github.io/timetable-planner/',
    art: 'calendar',
  },
  {
    name: 'TapTag',
    desc: 'Android NFC/RFID card reader app.',
    tags: ['Kotlin', 'Android'],
    repo: 'https://github.com/KUMAR-AKASH-M/TapTag',
    art: 'nfc',
  },
  {
    name: 'many-minds',
    desc: 'Offline multi-model agent CLI — several small specialist models working together.',
    tags: ['Python', 'CLI'],
    repo: 'https://github.com/KUMAR-AKASH-M/many-minds',
    art: 'nodes',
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
  const [reducedMotion] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
  const rootRef = useRef(null)
  const lenisRef = useRef(null)

  useEffect(() => {
    const timer = setInterval(() => {
      setRoleIndex((i) => (i + 1) % ROLES.length)
    }, 2400)
    return () => clearInterval(timer)
  }, [])

  useGSAP(
    () => {
      if (reducedMotion) return undefined

      const lenis = new Lenis({ duration: 1.15, smoothWheel: true })
      lenisRef.current = lenis
      lenis.on('scroll', ScrollTrigger.update)
      const raf = (time) => lenis.raf(time * 1000)
      gsap.ticker.add(raf)
      gsap.ticker.lagSmoothing(0)

      // Hero intro: name, role line, sub and buttons rise in after the title
      gsap.from('.hero-name, .hero-sub, .hero-actions', {
        y: 24,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.12,
        delay: 0.35,
      })
      gsap.from('.hero-illustration-wrap', {
        y: 48,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        delay: 0.65,
      })

      // Hero illustration drifts down gently as you scroll away
      gsap.to('.hero-illustration-wrap', {
        yPercent: 10,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })

      // Marquee runs on GSAP so it can speed up with scroll velocity
      const trackTween = gsap.to('.marquee-track', {
        xPercent: -50,
        ease: 'none',
        duration: 26,
        repeat: -1,
      })
      let decay
      const onScroll = ({ velocity }) => {
        const boost = Math.min(Math.abs(velocity) * 0.12, 3)
        gsap.to(trackTween, {
          timeScale: 1 + boost,
          duration: 0.25,
          overwrite: 'auto',
        })
        clearTimeout(decay)
        decay = setTimeout(
          () => gsap.to(trackTween, { timeScale: 1, duration: 0.6 }),
          150
        )
      }
      lenis.on('scroll', onScroll)

      return () => {
        clearTimeout(decay)
        lenis.off('scroll', onScroll)
        lenis.destroy()
        lenisRef.current = null
        gsap.ticker.remove(raf)
      }
    },
    { scope: rootRef, dependencies: [reducedMotion] }
  )

  const scrollToId = (e, id) => {
    e.preventDefault()
    setMenuOpen(false)
    if (lenisRef.current) {
      lenisRef.current.scrollTo(id, { offset: -70 })
    } else {
      document
        .querySelector(id)
        ?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' })
    }
  }

  return (
    <div className="page" ref={rootRef}>
      <header className="nav">
        <a href="#top" className="nav-logo" onClick={(e) => scrollToId(e, '#top')}>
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
          <a href="#about" onClick={(e) => scrollToId(e, '#about')}>About</a>
          <a href="#timeline" onClick={(e) => scrollToId(e, '#timeline')}>Timeline</a>
          <a href="#projects" onClick={(e) => scrollToId(e, '#projects')}>Projects</a>
          <a href="#opensource" onClick={(e) => scrollToId(e, '#opensource')}>Open Source</a>
          <a href="#contact" onClick={(e) => scrollToId(e, '#contact')}>Contact</a>
        </nav>
      </header>

      <main id="top">
        <section className="hero">
          <span className="hero-dot" aria-hidden="true" />
          {reducedMotion ? (
            <h1 className="hero-title">PORTFOLIO</h1>
          ) : (
            <SplitText
              tag="h1"
              text="PORTFOLIO"
              className="hero-title"
              splitType="chars"
              effect="rise"
              trigger="load"
              delay={45}
              duration={1}
            />
          )}
          <p className="hero-name">Kumar Akash</p>
          <p className="hero-role" key={roleIndex}>{ROLES[roleIndex]}</p>
          <p className="hero-sub">
            BTech CSE student building in public — open source, web apps, and
            things that ship.
          </p>
          <div className="hero-actions">
            <Magnet magnetStrength={1.5} padding={40} maxOffset={12}>
              <a className="btn btn-red" href="#projects" onClick={(e) => scrollToId(e, '#projects')}>See my work</a>
            </Magnet>
            <Magnet magnetStrength={1.5} padding={40} maxOffset={12}>
              <a className="btn btn-outline" href="#contact" onClick={(e) => scrollToId(e, '#contact')}>Let&apos;s connect</a>
            </Magnet>
          </div>
          <div className="hero-illustration-wrap">
            <img
              className="hero-illustration"
              src={HERO_IMG}
              alt="Illustration of Kumar Akash coding on a laptop"
            />
          </div>
        </section>

        <div className="marquee marquee-js" aria-hidden="true">
          <div className="marquee-track">
            {[...MARQUEE_WORDS, ...MARQUEE_WORDS].map((w, i) => (
              <span key={i} className="marquee-item">
                {w} <i>•</i>
              </span>
            ))}
          </div>
        </div>

        <section id="about" className="section">
          <SectionHeading index="01 — About" statement="Building in public." reduced={reducedMotion} />
          <Reveal>
            <p className="about-text">
              I&apos;m a BTech Computer Science student at Lovely Professional
              University (lateral entry, 2025–2028) with a Diploma in Computer
              Science and Engineering. I contribute to JupyterLab,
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
          <SectionHeading index="02 — Timeline" statement="How I got here." reduced={reducedMotion} />
          <ol className="timeline">
            {TIMELINE.map((item, i) => (
              <li key={item.title}>
                <Reveal delay={i * 90}>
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
          <SectionHeading index="03 — Projects" statement="Things I shipped." reduced={reducedMotion} />
          <div className="project-grid">
            {PROJECTS.map((p, i) => (
              <Reveal key={p.name} className="project-card" delay={i * 90}>
                <SpotlightCard
                  className="project-spotlight"
                  theme="dark"
                  spotlightColor="rgba(226, 58, 46, 0.45)"
                  intensity={0.45}
                  spotlightSize={300}
                >
                  <div className="project-art">{ART[p.art]}</div>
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
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="opensource" className="section section-red">
          <div className="section-inner">
            <SectionHeading index="04 — Open Source" statement="Merged upstream." reduced={reducedMotion} />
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
          </div>
        </section>

        <section id="skills" className="section">
          <SectionHeading index="05 — Skills" statement="Tools I reach for." reduced={reducedMotion} />
          <div className="skill-groups">
            {SKILL_GROUPS.map((g, i) => (
              <Reveal key={g.group} delay={i * 90}>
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
          <SectionHeading index="06 — Training &amp; Achievements" statement="Learning, proven." reduced={reducedMotion} />
          <div className="training-list">
            {TRAINING.map((t, i) => (
              <Reveal key={t.title} className="training-item" delay={i * 90}>
                <h3>{t.title}</h3>
                <p>
                  {t.org} · {t.detail}
                </p>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="contact" className="section section-dark">
          <div className="section-inner">
            <Reveal>
              <p className="section-kicker">
                <span className="red-dot-small" /> 07 — Contact
              </p>
              {reducedMotion ? (
                <h2 className="section-title">Let&apos;s work together.</h2>
              ) : (
                <SplitText
                  tag="h2"
                  text="Let's work together."
                  className="section-title"
                  splitType="words"
                  effect="rise"
                  trigger="view"
                  delay={55}
                  duration={0.9}
                />
              )}
              <p className="contact-text">
                Open to freelance, collaborations, and full-time roles.
              </p>
              <div className="contact-links">
                <Magnet magnetStrength={1.5} padding={32} maxOffset={10}>
                  <a href="https://github.com/kumar-akash-m" target="_blank" rel="noreferrer">
                    GitHub
                  </a>
                </Magnet>
                <Magnet magnetStrength={1.5} padding={32} maxOffset={10}>
                  <a
                    href="https://www.linkedin.com/in/kumar-akash01"
                    target="_blank"
                    rel="noreferrer"
                  >
                    LinkedIn
                  </a>
                </Magnet>
                <Magnet magnetStrength={1.5} padding={32} maxOffset={10}>
                  <a href="https://x.com/KumarAkash84096" target="_blank" rel="noreferrer">
                    X
                  </a>
                </Magnet>
                <Magnet magnetStrength={1.5} padding={32} maxOffset={10}>
                  <a href="mailto:kumaraakash.mishra@gmail.com">Email</a>
                </Magnet>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="footer">
        <p>© 2026 Kumar Akash · Built with React, Vite, GSAP &amp; Lenis</p>
      </footer>
    </div>
  )
}
