import { Component, Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Lenis from 'lenis'
import SplitText from './bits/SplitText'
import Magnet from './bits/Magnet'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const PFP_IMG = `${import.meta.env.BASE_URL}kumar-pfp.jpg`
const EMAIL = 'kumaraakash.mishra@gmail.com'

// 3D hanging ID card (React Bits Lanyard, three.js). Lazy-loaded so the
// three.js chunk never blocks first paint; the loader covers its load.
// If the chunk fails, fall back to the static 2D card.
const Lanyard = lazy(() => import('./bits/Lanyard'))

class LanyardBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { failed: false }
  }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (this.state.failed) return <HeroIdCard motionOn />
    return this.props.children
  }
}

const CHAPTERS = [
  { key: 'hero', selector: '.hero', label: 'Hero' },
  { key: 'about', selector: '#about', label: 'About' },
  { key: 'opensource', selector: '#opensource', label: 'Open Source' },
  { key: 'projects', selector: '#projects', label: 'Projects' },
  { key: 'skills', selector: '#skills', label: 'Skills' },
  { key: 'timeline', selector: '#timeline', label: 'Timeline' },
  { key: 'training', selector: '#training', label: 'Training' },
  { key: 'contact', selector: '#contact', label: 'Contact' },
]

function Reveal({ children, className = '', delay = 0, ...rest }) {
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
      {...rest}
    >
      {children}
    </div>
  )
}

function SectionHeading({ index, statement }) {
  return (
    <Reveal>
      <p className="section-kicker">
        <span className="red-dot-small" /> {index}
      </p>
      <h2 className="section-title">
        <span className="title-dim">{statement}</span>
        <span className="title-fill" aria-hidden="true">{statement}</span>
      </h2>
    </Reveal>
  )
}

// Red dot + ring cursor: a small red dot tracks the pointer exactly,
// an ink ring trails behind it with a slight lag. Over links the ring
// expands; over data-cursor zones it grows into a filled red disc
// carrying the label (VIEW / REPO / DRAG / COPY).
function CustomCursor({ enabled }) {
  const dotRef = useRef(null)
  const ringRef = useRef(null)
  const labelRef = useRef(null)

  useEffect(() => {
    if (!enabled) return undefined
    const dot = dotRef.current
    const ring = ringRef.current
    if (!dot || !ring) return undefined
    document.documentElement.classList.add('has-custom-cursor')
    let mx = -100
    let my = -100
    let rx = -100
    let ry = -100
    let raf = null
    const loop = () => {
      rx += (mx - rx) * 0.18
      ry += (my - ry) * 0.18
      ring.style.transform = `translate(${rx}px, ${ry}px)`
      raf = requestAnimationFrame(loop)
    }
    const move = (e) => {
      mx = e.clientX
      my = e.clientY
      dot.style.transform = `translate(${mx}px, ${my}px)`
      dot.classList.add('cursor-on')
      ring.classList.add('cursor-on')
      if (!raf) {
        rx = mx
        ry = my
        loop()
      }
    }
    const over = (e) => {
      const labelled = e.target.closest('[data-cursor]')
      const interactive = e.target.closest('a, button')
      ring.classList.toggle('cursor-disc', Boolean(labelled))
      ring.classList.toggle('cursor-grow', !labelled && Boolean(interactive))
      dot.classList.toggle('cursor-dot-hide', Boolean(labelled))
      if (labelRef.current) {
        labelRef.current.textContent = labelled ? labelled.dataset.cursor || '' : ''
      }
    }
    const down = () => ring.classList.add('cursor-press')
    const up = () => ring.classList.remove('cursor-press')
    const hide = () => {
      dot.classList.remove('cursor-on')
      ring.classList.remove('cursor-on')
    }

    window.addEventListener('mousemove', move)
    document.addEventListener('mouseover', over)
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    document.documentElement.addEventListener('mouseleave', hide)
    return () => {
      window.removeEventListener('mousemove', move)
      document.removeEventListener('mouseover', over)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      document.documentElement.removeEventListener('mouseleave', hide)
      document.documentElement.classList.remove('has-custom-cursor')
      if (raf) cancelAnimationFrame(raf)
    }
  }, [enabled])

  if (!enabled) return null
  return (
    <>
      <div ref={ringRef} className="cursor-ring" aria-hidden="true">
        <span ref={labelRef} className="cursor-ring-label" />
      </div>
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
    </>
  )
}

function MotionToggle({ motionOn, onToggle }) {
  return (
    <button
      type="button"
      className="motion-toggle"
      aria-pressed={motionOn}
      aria-label={`Motion is ${motionOn ? 'on' : 'off'}. Click to toggle motion`}
      data-cursor="VIEW"
      onClick={onToggle}
    >
      <span className="motion-toggle__dot" aria-hidden="true" />
      <span>MOTION: {motionOn ? 'ON' : 'OFF'}</span>
    </button>
  )
}

// Multilingual greetings in the loader, Dennis-style: on a first visit
// (motion on) a full-screen loader cycles "Hello" through major
// languages, then slides up to reveal the hero. Return visits in the
// same session skip it, and motion off never shows it.
const GREETINGS = [
  'Hello',
  'Hola',
  'Bonjour',
  'Hallo',
  'Ciao',
  'Olá',
  'नमस्ते',
  'こんにちは',
  '안녕하세요',
  '你好',
]

function Loader({ onExitStart, onDone }) {
  const [index, setIndex] = useState(0)
  const rootRef = useRef(null)

  useEffect(() => {
    const html = document.documentElement
    html.style.overflow = 'hidden'
    // The page reserves a stable scrollbar gutter; without this the
    // fixed loader leaves a cream strip along the right edge.
    html.style.scrollbarGutter = 'auto'
    const timers = []
    // First greeting holds a beat, then the rest cycle fast.
    let t = 550
    for (let i = 1; i < GREETINGS.length; i += 1) {
      timers.push(setTimeout(() => setIndex(i), t))
      t += 130
    }
    timers.push(
      setTimeout(() => {
        onExitStart?.()
        gsap.to(rootRef.current, {
          yPercent: -100,
          duration: 0.65,
          ease: 'power4.inOut',
          onComplete: () => onDone?.(),
        })
      }, t + 150)
    )
    return () => {
      timers.forEach(clearTimeout)
      html.style.overflow = ''
      html.style.scrollbarGutter = ''
    }
  }, [onExitStart, onDone])

  return (
    <div ref={rootRef} className="loader" aria-hidden="true">
      <p className="loader__greeting">
        <span className="loader__dot" />
        <span>{GREETINGS[index]}</span>
      </p>
      <p className="loader__caption">Kumar Akash — Portfolio · 2026–27</p>
    </div>
  )
}

// Hero ID card: Anup-style hanging badge in Kumar's poster palette,
// designed with Gemini. Ink lanyard strap with repeated printed text,
// flat clip, comic portrait edge-to-edge, red name/role band, hard
// offset shadow. Draggable with 2D pendulum + twist physics; still at
// rest, static when motion is off.
const STRAP_TEXT = "KUMAR AKASH · JUPYTERLAB · GSOC '27 · "

function HeroIdCard({ motionOn }) {
  const swingRef = useRef(null)

  useEffect(() => {
    const swingEl = swingRef.current
    if (!swingEl) return undefined
    if (!motionOn) {
      swingEl.style.transform = 'perspective(900px) rotateZ(0deg) rotateY(0deg)'
      return undefined
    }

    let rafId = 0
    let running = false
    let lastTime = performance.now()
    // Pendulum angle + subtle perspective twist, degrees and deg/s.
    let angle = 0
    let angVel = 0
    let twist = 0
    let twistVel = 0
    let dragging = false
    let pointerId = null
    let startX = 0
    let startY = 0
    let startAngle = 0
    let startTwist = 0
    let lastX = 0
    let lastMoveTime = 0

    const applyTransform = () => {
      swingEl.style.transform = `perspective(900px) rotateZ(${angle.toFixed(2)}deg) rotateY(${twist.toFixed(2)}deg)`
    }

    const step = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.033)
      lastTime = now
      if (!dragging) {
        // Underdamped pendulum spring back to front-facing.
        angVel += (-68 * angle - 5.4 * angVel) * dt
        angle += angVel * dt
        twistVel += (-85 * twist - 7.5 * twistVel) * dt
        twist += twistVel * dt
        if (
          Math.abs(angle) < 0.02 &&
          Math.abs(angVel) < 0.05 &&
          Math.abs(twist) < 0.02 &&
          Math.abs(twistVel) < 0.05
        ) {
          angle = 0
          angVel = 0
          twist = 0
          twistVel = 0
          applyTransform()
          running = false
          return // settled: stop the loop until the next grab
        }
      }
      applyTransform()
      rafId = requestAnimationFrame(step)
    }

    const startLoop = () => {
      if (running) return
      running = true
      lastTime = performance.now()
      rafId = requestAnimationFrame(step)
    }

    const onPointerDown = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return
      dragging = true
      pointerId = e.pointerId
      startX = e.clientX
      startY = e.clientY
      startAngle = angle
      startTwist = twist
      lastX = e.clientX
      lastMoveTime = performance.now()
      angVel = 0
      twistVel = 0
      try {
        swingEl.setPointerCapture(pointerId)
      } catch {
        // pointer capture unavailable — drag still works without it
      }
      startLoop()
    }

    const onPointerMove = (e) => {
      if (!dragging || e.pointerId !== pointerId) return
      const now = performance.now()
      const dx = e.clientX - startX
      const dy = e.clientY - startY
      const stepDx = e.clientX - lastX
      const stepDt = Math.max((now - lastMoveTime) / 1000, 0.008)
      angle = Math.max(-28, Math.min(28, startAngle + dx * 0.16 + dy * 0.03))
      twist = Math.max(-22, Math.min(22, startTwist + dx * 0.14))
      // Release impulse from horizontal flick speed.
      const flick = Math.max(-160, Math.min(160, (stepDx / stepDt) * 0.09))
      angVel = flick
      twistVel = Math.max(-140, Math.min(140, flick * 0.8))
      lastX = e.clientX
      lastMoveTime = now
    }

    const release = (e) => {
      if (!dragging) return
      if (e && pointerId !== null && e.pointerId !== pointerId) return
      dragging = false
      try {
        if (pointerId !== null && swingEl.hasPointerCapture(pointerId)) {
          swingEl.releasePointerCapture(pointerId)
        }
      } catch {
        // ignore release errors
      }
      pointerId = null
      startLoop()
    }

    swingEl.addEventListener('pointerdown', onPointerDown)
    swingEl.addEventListener('pointermove', onPointerMove)
    swingEl.addEventListener('pointerup', release)
    swingEl.addEventListener('pointercancel', release)

    return () => {
      cancelAnimationFrame(rafId)
      swingEl.removeEventListener('pointerdown', onPointerDown)
      swingEl.removeEventListener('pointermove', onPointerMove)
      swingEl.removeEventListener('pointerup', release)
      swingEl.removeEventListener('pointercancel', release)
      swingEl.style.transform = 'perspective(900px) rotateZ(0deg) rotateY(0deg)'
    }
  }, [motionOn])

  return (
    <figure className="hero-figure id-card-figure" aria-label="Kumar Akash ID badge">
      <div
        ref={swingRef}
        className="id-card-swing"
        data-cursor={motionOn ? 'DRAG' : undefined}
      >
        <div className="id-card-strap" aria-hidden="true">
          <span className="id-card-strap__text">{STRAP_TEXT.repeat(6)}</span>
        </div>
        <div className="id-card-clip" aria-hidden="true">
          <span className="id-card-clip__jaw" />
          <span className="id-card-clip__pin" />
        </div>
        <div className="id-card-body">
          <div className="id-card-photo-wrap">
            <img
              src={PFP_IMG}
              alt="Kumar Akash illustrated portrait"
              className="id-card-photo"
              draggable={false}
              loading="eager"
              decoding="async"
            />
          </div>
          <div className="id-card-meta">
            <span className="id-card-meta__tag">Pass · 2026–27</span>
            <div className="id-card-meta__name">Kumar Akash</div>
            <div className="id-card-meta__role">BTech CSE · Open Source</div>
          </div>
        </div>
      </div>
    </figure>
  )
}

// Timeline "The Journey So Far" — Jay-style horizontal journey.
// Desktop + motion on: the section pins and the visitor's scroll pans a
// wide red track left to right while a white wavy line draws itself
// (with a loop-the-loop before the final entry), a white dot travels the
// line's tip, and each entry fades in as the line reaches it. Entries
// alternate above/below the line; a pill scrubber at the bottom marks the
// step the line has reached. Motion off / phones: the same entries as a
// plain vertical list on the red field, no pin, no pan.
const JOURNEY_W = 1900
const JOURNEY_H = 520
const JOURNEY_DOT_X = [250, 730, 1210, 1690]
const JOURNEY_PATH =
  'M -20 260 C 120 260, 170 310, 250 310 S 560 210, 730 210 S 1040 310, 1210 310 S 1360 210, 1420 175 a 42 42 0 1 1 2 0 S 1600 210, 1690 210 S 1850 210, 1920 210'

function TimelineSection({ motionOn, finePointer, wideScreen }) {
  const horizontal = motionOn && finePointer && wideScreen
  const sectionRef = useRef(null)
  const viewportRef = useRef(null)
  const trackRef = useRef(null)
  const pathRef = useRef(null)
  const tipRef = useRef(null)

  useEffect(() => {
    if (!horizontal) return undefined
    const section = sectionRef.current
    const viewport = viewportRef.current
    const track = trackRef.current
    const path = pathRef.current
    const tip = tipRef.current
    if (!section || !viewport || !track || !path || !tip) return undefined

    const ctx = gsap.context(() => {
      const total = path.getTotalLength()
      const dots = gsap.utils.toArray('.journey-dot', section)
      const cards = gsap.utils.toArray('.journey-entry', section)
      const pills = gsap.utils.toArray('.journey-pill', section)

      // Sit each dot exactly on the line at its entry's x.
      const dotLen = JOURNEY_DOT_X.map((x) => {
        let best = 0
        let bestD = Infinity
        for (let l = 0; l <= total; l += 4) {
          const p = path.getPointAtLength(l)
          const d = Math.abs(p.x - x)
          if (d < bestD) {
            bestD = d
            best = l
          }
        }
        return best
      })
      dots.forEach((dot, i) => {
        const p = path.getPointAtLength(dotLen[i])
        dot.setAttribute('cx', p.x)
        dot.setAttribute('cy', p.y)
      })

      const vw = viewport.clientWidth
      const travel = Math.max(track.scrollWidth - vw + 80, 0)
      gsap.set(path, { strokeDasharray: total, strokeDashoffset: total })
      gsap.set(cards, { opacity: 0, y: 24 })

      const apply = (progress) => {
        const drawn = progress * total
        gsap.set(path, { strokeDashoffset: total - drawn })
        const pt = path.getPointAtLength(drawn)
        tip.setAttribute('cx', pt.x)
        tip.setAttribute('cy', pt.y)
        cards.forEach((card, i) => {
          const reached = drawn >= dotLen[i] - 10
          // In view but not yet reached: faint, like Jay's next entry
          // sliding in pale before the line arrives.
          const inView = JOURNEY_DOT_X[i] < progress * travel + vw - 40
          gsap.set(card, {
            opacity: reached ? 1 : inView ? 0.3 : 0,
            y: reached ? 0 : 24,
          })
        })
        const active = Math.max(
          0,
          dotLen.filter((l) => drawn >= l - 10).length - 1
        )
        pills.forEach((pill, i) => pill.classList.toggle('is-active', i === active))
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: `+=${travel + 600}`,
          scrub: 1,
          pin: true,
          anticipatePin: 1,
          onUpdate: (self) => apply(self.progress),
        },
      })
      tl.to(track, { x: -travel, ease: 'none' }, 0)
      apply(0)
      return () => {
        tl.scrollTrigger?.kill()
        tl.kill()
      }
    }, section)
    return () => ctx.revert()
  }, [horizontal])

  return (
    <section id="timeline" ref={sectionRef} className="section section-red timeline-section">
      <div className="section-inner">
        <Reveal>
          <p className="section-kicker section-kicker--center">
            <span className="red-dot-small" /> 05 — Timeline
          </p>
          <h2 className="section-title section-title--center">The journey so far.</h2>
        </Reveal>
      </div>
      {horizontal ? (
        <>
          <div className="journey-viewport" ref={viewportRef}>
            <div
              className="journey-track"
              ref={trackRef}
              style={{ width: `${JOURNEY_W}px`, height: `${JOURNEY_H}px` }}
            >
              <svg
                className="journey-svg"
                viewBox={`0 0 ${JOURNEY_W} ${JOURNEY_H}`}
                aria-hidden="true"
              >
                <path ref={pathRef} className="journey-line" d={JOURNEY_PATH} fill="none" />
                {JOURNEY_DOT_X.map((x) => (
                  <circle key={x} className="journey-dot" r="6" />
                ))}
                <circle ref={tipRef} className="journey-tip" r="7" />
              </svg>
              {TIMELINE.map((item, i) => (
                <div
                  key={item.title}
                  className={`journey-entry ${
                    i % 2 === 0 ? 'journey-entry--above' : 'journey-entry--below'
                  }`}
                  style={{ left: `${JOURNEY_DOT_X[i] - 190}px` }}
                >
                  <span className="journey-period">{item.period}</span>
                  <h3>{item.title}</h3>
                  {item.place && <p className="journey-place">{item.place}</p>}
                </div>
              ))}
            </div>
          </div>
          <div className="journey-scrubber" aria-hidden="true">
            {TIMELINE.map((item) => (
              <span key={item.title} className="journey-pill">
                {item.period.split(' ')[1]}
              </span>
            ))}
          </div>
        </>
      ) : (
        <div className="section-inner">
          <ol className="timeline timeline--on-red">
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
        </div>
      )}
    </section>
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
  grad: (
    <svg viewBox="0 0 64 64" fill="none" stroke="#fff6e5" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="32,14 58,26 32,38 6,26" />
      <path d="M18 32 L18 44 C18 50 46 50 46 44 L46 32" />
      <line x1="58" y1="26" x2="58" y2="40" />
      <circle cx="58" cy="44" r="2.5" />
    </svg>
  ),
  leaf: (
    <svg viewBox="0 0 64 64" fill="none" stroke="#fff6e5" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M50 10 C30 12 16 24 14 44 C14 48 15 52 16 54 C20 54 44 52 50 34 C53 25 52 16 50 10 Z" />
      <path d="M16 54 C24 40 36 28 48 18" />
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
  // GlobeWave: dotted-globe outline with a play mark and broadcast arcs
  wave: (
    <svg viewBox="0 0 64 64" fill="none" stroke="#fff6e5" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="28" cy="36" r="20" />
      <ellipse cx="28" cy="36" rx="9" ry="20" />
      <line x1="8" y1="36" x2="48" y2="36" />
      <polygon points="24,28 24,44 38,36" fill="#fff6e5" stroke="none" />
      <path d="M44 14 a10 10 0 0 1 6 6" />
      <path d="M44 6 a18 18 0 0 1 14 14" />
      <circle cx="44" cy="22" r="2.5" fill="#fff6e5" stroke="none" />
    </svg>
  ),
}

const TIMELINE = [
  {
    period: 'Apr 2020 – May 2021',
    title: 'Matriculation',
    place: 'Delhi Public School, Supaul, Bihar',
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
    place: 'Lovely Professional University',
    detail: '',
  },
  {
    period: 'Aug 2025 – May 2028',
    title: 'BTech CSE (Lateral Entry)',
    place: 'Lovely Professional University',
    detail: '',
  },
]

// Manga-panel projects, Divyanshu-style: a full-width feature panel
// on top, then alternating wide/narrow rows with a slanted seam,
// halftone visual panel, hover inverts the body to ink and fires the
// visual red. Secondary projects live on the shelf below as spines.
const PANEL_PROJECTS = [
  {
    name: 'GlobeWave',
    role: 'Live Data · Streaming',
    desc: 'Spin a dotted globe and tune in: live TV, radio and 53 verified live cams across 24 countries, streaming right in the browser.',
    tags: ['React', 'HLS', 'Canvas 2D'],
    repo: 'https://github.com/KUMAR-AKASH-M/globewave',
    live: 'https://kumar-akash-m.github.io/globewave/',
    art: 'wave',
    feature: true,
  },
  {
    name: 'TutorConnect',
    role: 'Full Stack',
    desc: 'Online tutoring platform: students find tutors, book sessions and track milestones; tutors manage schedules and earnings.',
    tags: ['Next.js', 'TypeScript', 'Node.js', 'MongoDB'],
    repo: 'https://github.com/KUMAR-AKASH-M/TutorConnect',
    live: 'https://tutor-connect-ds8i.vercel.app/',
    art: 'grad',
  },
  {
    name: 'VartaCast',
    role: 'Full Stack · Realtime',
    desc: 'Riverside-style remote recording studio for podcasts, with multi-track recording and shareable episode links.',
    tags: ['Next.js', 'Express', 'Socket.IO', 'WebRTC'],
    repo: 'https://github.com/KUMAR-AKASH-M/VartaCast',
    art: 'mic',
  },
  {
    name: 'TapTag',
    role: 'Android',
    desc: 'NFC/RFID card reader that dumps Mifare Classic sectors, UIDs and NDEF from real cards like my college ID.',
    tags: ['Kotlin', 'Android', 'NFC'],
    repo: 'https://github.com/KUMAR-AKASH-M/TapTag',
    art: 'nfc',
  },
  {
    name: 'Micro-metaverse',
    role: '3D · Realtime',
    desc: 'Walkable 3D mini-metaverse of the LPU campus, and any place on Earth via Mapbox search, with proximity chat.',
    tags: ['React', 'Three.js', 'Mapbox', 'Socket.IO'],
    repo: 'https://github.com/KUMAR-AKASH-M/micro-metaverse',
    art: 'globe',
  },
  {
    name: 'Dhanvantari Vatika',
    role: 'Mobile · VR',
    desc: 'Ayurvedic garden and store app with a Babylon.js VR garden view and Stripe checkout.',
    tags: ['React Native', 'Expo', 'Babylon.js', 'Stripe'],
    repo: 'https://github.com/KUMAR-AKASH-M/Dhanvantari-Vatika-App',
    art: 'leaf',
  },
  {
    name: 'Veyra',
    role: 'Web3',
    desc: 'Decentralized betting platform on Solana, with a patched anchor-syn in the Anchor program.',
    tags: ['Solana', 'Anchor', 'Rust', 'Next.js'],
    repo: 'https://github.com/KUMAR-AKASH-M/Veyra',
    art: 'nodes',
  },
]

const SHELF_PROJECTS = [
  {
    name: 'OnyxNotch',
    honest: "Works on my laptop. Shipping it is another story.",
    desc: 'Mac-style notch for Windows, native C++.',
    tag: 'C++ · Win32',
    repo: 'https://github.com/KUMAR-AKASH-M/OnyxNotch',
  },
  {
    name: 'PhantomTyper',
    honest: "Pairing took longer than building it.",
    desc: 'Phone as a Bluetooth HID keyboard and mouse, plus an accessibility auto-typer.',
    tag: 'Kotlin · Compose',
    repo: 'https://github.com/KUMAR-AKASH-M/PhantomTyper',
  },
  {
    name: 'GhostLine',
    honest: "Hackathon prototype. Real crypto, no users yet.",
    desc: 'Secure closed-group comms prototype for defence personnel (SIH problem 25184).',
    tag: 'Expo · Crypto',
    repo: 'https://github.com/KUMAR-AKASH-M/ghostline',
  },
  {
    name: 'Timetable Planner',
    honest: "Class project. Classmates actually used it.",
    desc: 'Course catalogue, weekly grid and clash detection with alternative sections.',
    tag: 'React · Vite',
    repo: 'https://github.com/KUMAR-AKASH-M/timetable-planner',
    live: 'https://kumar-akash-m.github.io/timetable-planner/',
  },
  {
    name: 'Scholarship Scam Detection',
    honest: "Team build. Still can't spot a scam myself.",
    desc: 'Flags fraudulent scholarship schemes; team build, live on Vercel.',
    tag: 'Next.js · Team',
    repo: 'https://github.com/KUMAR-AKASH-M/ScholarshipScamDetectionPlatform',
    live: 'https://scholarship-scam-detection-platform.vercel.app/',
  },
  {
    name: 'many-minds',
    honest: "M1 done. M2 is 'not yet' since November.",
    desc: 'Offline multi-model agent CLI: several small specialist models working together.',
    tag: 'Python · CLI',
    repo: 'https://github.com/KUMAR-AKASH-M/many-minds',
  },
]

// Skill layers, Divyanshu-style: full-screen sticky panels that stack
// as you scroll, header strips accumulating like index tabs, each
// layer proven by the projects that use it. Last panel is red.
const SKILL_LAYERS = [
  {
    name: 'Languages',
    gloss: 'What I write in',
    skills: ['TypeScript', 'JavaScript', 'Python', 'Kotlin', 'C++', 'Rust', 'Java', 'SQL'],
    usedIn: '',
  },
  {
    name: 'Interface',
    gloss: 'What people touch',
    skills: ['React', 'Next.js', 'React Native', 'Tailwind CSS', 'Three.js', 'GSAP'],
    usedIn: 'TutorConnect · VartaCast · Micro-metaverse',
  },
  {
    name: 'API',
    gloss: 'What answers',
    skills: ['Node.js', 'Express', 'Socket.IO', 'WebRTC', 'REST APIs', 'JWT', 'Swagger'],
    usedIn: 'VartaCast · TutorConnect',
  },
  {
    name: 'Data',
    gloss: 'What remembers',
    skills: ['MongoDB', 'PostgreSQL', 'Redis', 'Firebase'],
    usedIn: 'TutorConnect · VartaCast',
  },
  {
    name: 'Mobile & Native',
    gloss: 'What runs on the device',
    skills: ['Android', 'Jetpack Compose', 'NFC', 'Bluetooth HID', 'Win32'],
    usedIn: 'TapTag · PhantomTyper · OnyxNotch',
  },
  {
    name: 'Web3',
    gloss: 'What proves',
    skills: ['Solana', 'Anchor', 'Rust'],
    usedIn: 'Veyra',
  },
  {
    name: 'Ship',
    gloss: 'What gets it live',
    skills: ['Git', 'GitHub', 'Docker', 'Vercel', 'Render', 'GitHub Pages'],
    usedIn: 'Everything above',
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

function ShelfProjects() {
  const [hovered, setHovered] = useState(-1)
  const books = [
    ...PANEL_PROJECTS.map((p, i) => ({
      ...p,
      code: String(i + 1).padStart(2, '0'),
      sub: p.tags.join(' · '),
      badge: p.live ? 'Live' : p.role,
      href: p.live || p.repo,
    })),
    ...SHELF_PROJECTS.map((p, i) => ({
      ...p,
      code: `A${i + 1}`,
      sub: p.tag,
      badge: p.live ? 'Live' : 'GitHub',
      href: p.live || p.repo,
    })),
  ]
  return (
    <div className="shelf">
      <div className="shelf-head">
        <div>
          <h3 className="shelf-title">The back catalogue.</h3>
          <p className="shelf-hint">Side projects and experiments. Pull one out.</p>
        </div>
        <div className="shelf-spines">
          {books.map((p, i) => (
            <a
              key={p.name}
              href={p.href}
              target="_blank"
              rel="noreferrer"
              data-cursor="OPEN"
              aria-label={`${p.name} — open`}
              className={`book book-${i % 3}${i % 2 ? ' book-narrow' : ''}${
                i === books.length - 1 ? ' book-lean' : ''
              }${i >= books.length - 3 ? ' book-flip' : ''}${hovered === i ? ' book-out' : ''}`}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(-1)}
            >
              <span className="book3d">
                <span className="book-spine">
                  <span className={`book-spine-title${p.name.length > 14 ? ' book-spine-title-long' : ''}`}>{p.name}</span>
                  <span className="book-spine-code">{p.code}</span>
                </span>
                <span className="book-cover" aria-hidden="true">
                  <span className="book-cover-code">{p.code}</span>
                  <span className={`book-cover-title${p.name.length > 14 ? ' book-cover-title-long' : p.name.length > 10 ? ' book-cover-title-mid' : ''}`}>{p.name}</span>
                  <span className="book-cover-sub">{p.sub}</span>
                  <span className="book-cover-badge">{p.badge}</span>
                </span>
                <span className="book-pages" aria-hidden="true" />
                <span className="book-back" aria-hidden="true" />
              </span>
            </a>
          ))}
        </div>
      </div>
      <ul className="shelf-rows">
        {SHELF_PROJECTS.map((p, i) => (
          <li
            key={p.name}
            className="shelf-row"
            onMouseEnter={() => setHovered(PANEL_PROJECTS.length + i)}
            onMouseLeave={() => setHovered(-1)}
          >
            <span className="shelf-code">A{i + 1}</span>
            <span className="shelf-name">{p.name}</span>
            <span className="shelf-desc">{p.desc}<span className="shelf-honest">{p.honest}</span></span>
            <span className="shelf-tag">{p.tag}</span>
            <span className="shelf-links">
              <a href={p.repo} target="_blank" rel="noreferrer" data-cursor="REPO">
                GitHub ↗
              </a>
              {p.live && (
                <a href={p.live} target="_blank" rel="noreferrer" data-cursor="VIEW">
                  Live ↗
                </a>
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeChapter, setActiveChapter] = useState(0)
  const [reducedMotion] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
  // Motion master switch: stored preference wins, otherwise follow the OS
  // reduced-motion setting. The MOTION toggle flips this at runtime.
  const [motionOn, setMotionOn] = useState(() => {
    try {
      const stored = localStorage.getItem('portfolio-motion')
      if (stored === 'on') return true
      if (stored === 'off') return false
    } catch {
      // storage unavailable — fall through to the OS setting
    }
    return (
      typeof window !== 'undefined' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
  })
  // Loader: first visit in the session, motion on, no reduced-motion.
  // Decided once at mount so the overlay is the first thing painted.
  const [showLoader, setShowLoader] = useState(() => {
    if (reducedMotion || !motionOn) return false
    try {
      return sessionStorage.getItem('portfolio-visited') !== '1'
    } catch {
      return true
    }
  })
  const [blueprintOn, setBlueprintOn] = useState(() => {
    try {
      return localStorage.getItem('portfolio-blueprint') === 'on'
    } catch {
      return false
    }
  })
  const [copied, setCopied] = useState(false)
  const copyTimerRef = useRef(null)
  const [finePointer] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(pointer: fine)').matches
  )
  const [wideScreen] = useState(
    () => typeof window !== 'undefined' && window.innerWidth > 768
  )
  const rootRef = useRef(null)
  const lenisRef = useRef(null)
  const progressRef = useRef(null)
  const introTlRef = useRef(null)

  // The hero intro timeline is built paused (see below) and played as
  // the loader starts sliding up, so the reveal and the entrance overlap.
  const handleLoaderExitStart = useCallback(() => {
    introTlRef.current?.play()
  }, [])
  const handleLoaderDone = useCallback(() => setShowLoader(false), [])

  // Preload the portrait so the hero paints with it
  useEffect(() => {
    const img = new Image()
    img.src = PFP_IMG
  }, [])

  // Blueprint / Ink mode: Shift+B toggles it, persisted across visits.
  useEffect(() => {
    document.documentElement.dataset.blueprint = blueprintOn ? 'on' : 'off'
    try {
      localStorage.setItem('portfolio-blueprint', blueprintOn ? 'on' : 'off')
    } catch {
      // storage unavailable — the mode still works for this visit
    }
  }, [blueprintOn])

  useEffect(() => {
    const onKey = (e) => {
      if (e.shiftKey && (e.key === 'B' || e.key === 'b')) {
        e.preventDefault()
        setBlueprintOn((v) => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const handleCopyEmail = async () => {
    let ok = false
    try {
      await navigator.clipboard.writeText(EMAIL)
      ok = true
    } catch {
      // clipboard API unavailable or denied — fall back to execCommand
    }
    if (!ok) {
      try {
        const ta = document.createElement('textarea')
        ta.value = EMAIL
        ta.style.position = 'fixed'
        ta.style.opacity = '0'
        document.body.appendChild(ta)
        ta.select()
        ok = document.execCommand('copy')
        document.body.removeChild(ta)
      } catch {
        ok = false
      }
    }
    if (ok) {
      setCopied(true)
      clearTimeout(copyTimerRef.current)
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000)
    }
  }

  // Chapter indicator: the section crossing the middle band of the viewport wins
  useEffect(() => {
    const targets = CHAPTERS.map((c) => document.querySelector(c.selector)).filter(Boolean)
    if (!targets.length) return undefined
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          const idx = targets.indexOf(entry.target)
          if (idx >= 0) setActiveChapter(idx)
        })
      },
      { rootMargin: '-45% 0px -45% 0px' }
    )
    targets.forEach((t) => observer.observe(t))
    return () => observer.disconnect()
  }, [])

  // Lenis lives and dies with the motion switch: it is created only
  // while motion is on, and destroyed when motion turns off. The old
  // code only called lenis.stop() on motion-off, but a stopped Lenis
  // preventDefaults every wheel/touch event and its scrollTo() no-ops,
  // so the page could not be scrolled at all and nav links did nothing.
  // Destroying it hands scrolling back to the browser; recreating it
  // on motion-on restores smooth scrolling.
  // NOTE: useGSAP with dependencies does NOT revert the context on a
  // dep change by default (it only re-runs the callback), so without
  // revertOnUpdate the old Lenis survived the toggle and kept scrolling.
  // revertOnUpdate: true makes the dep change revert first, which runs
  // the cleanup below and destroys the old Lenis.
  useGSAP(
    () => {
      if (reducedMotion || !motionOn) return undefined

      const lenis = new Lenis({ duration: 1.15, smoothWheel: true })
      lenisRef.current = lenis
      lenis.on('scroll', ScrollTrigger.update)
      const raf = (time) => lenis.raf(time * 1000)
      gsap.ticker.add(raf)
      gsap.ticker.lagSmoothing(0)

      // Top scroll-progress bar
      gsap.set(progressRef.current, { scaleX: 0 })
      gsap.to(progressRef.current, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.body,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.3,
        },
      })

      // About word-fill scrub (Minh Pham style)
      gsap.fromTo(
        '.about-fill .fill-word',
        { opacity: 0.18 },
        {
          opacity: 1,
          stagger: 0.06,
          ease: 'none',
          scrollTrigger: {
            trigger: '.about-fill',
            start: 'top 85%',
            end: 'top 55%',
            scrub: true,
          },
        }
      )

      // Section heading fill wipe (Minh Pham style)
      gsap.utils.toArray('.title-fill').forEach((el) => {
        gsap.to(el.previousElementSibling, {
          opacity: 0,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 45%', scrub: true },
        })
        gsap.fromTo(
          el,
          { clipPath: 'inset(0 100% 0 0)' },
          {
            clipPath: 'inset(0 0% 0 0)',
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top 92%',
              end: 'top 45%',
              scrub: true,
            },
          }
        )
      })

      return () => {
        lenis.destroy()
        lenisRef.current = null
        gsap.ticker.remove(raf)
      }
    },
    { scope: rootRef, dependencies: [reducedMotion, motionOn], revertOnUpdate: true }
  )

  // Apply the motion switch: persist it, flag it on <html>, and pause
  // the GSAP timeline and every ScrollTrigger accordingly. Lenis itself
  // is owned by the useGSAP above (created/destroyed with the switch),
  // not started/stopped here.
  useEffect(() => {
    document.documentElement.dataset.motion = motionOn ? 'on' : 'off'
    try {
      localStorage.setItem('portfolio-motion', motionOn ? 'on' : 'off')
    } catch {
      // storage unavailable — the switch still works for this visit
    }
    if (motionOn) {
      gsap.globalTimeline.resume()
      ScrollTrigger.getAll().forEach((t) => t.enable())
      ScrollTrigger.refresh()
    } else {
      gsap.globalTimeline.pause()
      ScrollTrigger.getAll().forEach((t) => t.disable())
    }
  }, [motionOn])

  // Hero intro: first visit gets a short staggered entrance, played as
  // the loader slides up; return visits (sessionStorage flag set) render
  // immediately, no replay. Skipped entirely while motion is off.
  // The timeline is built paused with immediateRender so the hero sits
  // in its from-state behind the loader — no flash of the final layout
  // when the loader lifts.
  useGSAP(
    () => {
      if (reducedMotion || !motionOn) return undefined
      let seen = false
      try {
        seen = sessionStorage.getItem('portfolio-visited') === '1'
      } catch {
        seen = false
      }
      if (seen) return undefined
      try {
        sessionStorage.setItem('portfolio-visited', '1')
      } catch {
        // storage unavailable — intro just replays next visit
      }
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } })
      tl.from('.hero-masthead', { y: 16, opacity: 0, duration: 0.4, immediateRender: true })
        .from('.hero-title', { y: 24, opacity: 0, duration: 0.45, immediateRender: true }, '-=0.25')
        .from(
          '.hero-sub, .hero-actions',
          { y: 16, opacity: 0, duration: 0.4, stagger: 0.08, immediateRender: true },
          '-=0.25'
        )
        .from(
          '.hero-figure',
          { y: 32, opacity: 0, duration: 0.5, immediateRender: true },
          '-=0.3'
        )
      introTlRef.current = tl
      return () => {
        if (introTlRef.current === tl) introTlRef.current = null
      }
    },
    { scope: rootRef, dependencies: [reducedMotion, motionOn] }
  )

  const scrollToId = (e, id) => {
    e.preventDefault()
    setMenuOpen(false)
    if (lenisRef.current) {
      lenisRef.current.scrollTo(id, { offset: -70 })
    } else {
      document
        .querySelector(id)
        ?.scrollIntoView({ behavior: motionOn ? 'smooth' : 'auto' })
    }
  }

  return (
    <div className="page" ref={rootRef}>
      {showLoader && (
        <Loader onExitStart={handleLoaderExitStart} onDone={handleLoaderDone} />
      )}
      <CustomCursor enabled={motionOn && finePointer} />
      <div className="scroll-progress" aria-hidden="true">
        <div ref={progressRef} className="scroll-progress-fill" />
      </div>
      <div className="chapter-rail" aria-hidden="true">
        <span className="chapter-rail-label">
          {String(activeChapter + 1).padStart(2, '0')} / {String(CHAPTERS.length).padStart(2, '0')} · {CHAPTERS[activeChapter].label}
        </span>
        <span className="chapter-rail-track">
          <span
            className="chapter-rail-fill"
            style={{ height: `${(activeChapter / (CHAPTERS.length - 1)) * 100}%` }}
          />
        </span>
      </div>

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
          <a href="#opensource" onClick={(e) => scrollToId(e, '#opensource')}>Open Source</a>
          <a href="#projects" onClick={(e) => scrollToId(e, '#projects')}>Projects</a>
          <a href="#timeline" onClick={(e) => scrollToId(e, '#timeline')}>Timeline</a>
          <a href="#contact" onClick={(e) => scrollToId(e, '#contact')}>Contact</a>
        </nav>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-masthead">
            <span>Portfolio · 2026–27</span>
            <span className="hero-masthead-right">
              <span>JupyterLab Contributor · Open to Internships &amp; GSoC &apos;27</span>
              <MotionToggle motionOn={motionOn} onToggle={() => setMotionOn((v) => !v)} />
            </span>
          </div>
          <div className="hero-body">
            <div className="hero-copy">
              <div
                className="lens-zone"
                onMouseMove={(e) => {
                  const r = e.currentTarget.getBoundingClientRect()
                  e.currentTarget.style.setProperty('--lx', `${e.clientX - r.left}px`)
                  e.currentTarget.style.setProperty('--ly', `${e.clientY - r.top}px`)
                }}
              >
                <h1 className="hero-title">Kumar Akash</h1>
                <p className="hero-sub">
                  BTech CSE at LPU · Open-Source Contributor
                </p>
                <div className="lens-honest" aria-hidden="true">
                  <span className="hero-title">Kumar Akash</span>
                  <span className="hero-sub">
                    BTech CSE at LPU · Still waiting on 3 PR reviews
                  </span>
                </div>
              </div>
              <div className="hero-actions">
                <Magnet magnetStrength={1.5} padding={40} maxOffset={12}>
                  <a className="hero-cta hero-cta-primary" href="#opensource" onClick={(e) => scrollToId(e, '#opensource')}>View Open Source</a>
                </Magnet>
                <Magnet magnetStrength={1.5} padding={40} maxOffset={12}>
                  <a className="hero-cta hero-cta-secondary" href="#projects" onClick={(e) => scrollToId(e, '#projects')}>Projects</a>
                </Magnet>
              </div>
            </div>
            {motionOn ? (
              <figure className="hero-figure id-card-figure" aria-label="Kumar Akash ID badge">
                <LanyardBoundary>
                  <Suspense fallback={null}>
                    <div className="hero-lanyard" data-cursor="DRAG">
                      <Lanyard
                        frontImage={`${import.meta.env.BASE_URL}card-front.jpg`}
                        backImage={`${import.meta.env.BASE_URL}card-back.png`}
                        strapImage={`${import.meta.env.BASE_URL}strap.png`}
                        cardColor="#fff6e5"
                        strapColor="#1a1a1a"
                        finish="glossy"
                        cornerRadius={0.25}
                        size={wideScreen ? 0.62 : 0.72}
                        strapLength={wideScreen ? 0.45 : 0.4}
                        anchor="center"
                        strapWidth={0.65}
                        metal="graphite"
                        breeze={0}
                        intro={false}
                      />
                    </div>
                  </Suspense>
                </LanyardBoundary>
              </figure>
            ) : (
              <HeroIdCard motionOn={motionOn} />
            )}
          </div>
        </section>

        <section id="about" className="section">
          <SectionHeading index="01 — About" statement="In public." />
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
            <p className="about-text about-fill">
              {'I like small, testable problems, real users, and shipping things people can actually open and use.'
                .split(' ')
                .map((w, i) => (
                  <span key={i} className="fill-word">{w} </span>
                ))}
            </p>
          </Reveal>
        </section>

        <section id="opensource" className="section section-red">
          <div className="section-inner">
            <SectionHeading index="02 — Open Source" statement="Merged upstream." />
            <Reveal>
              <div className="oss-card">
                <h3>JupyterLab</h3>
                <p className="oss-big">
                  3 merged <span className="oss-muted">(#20387, #20406, #20431)</span>
                </p>
                <p className="oss-big">3 open PRs — and counting.</p>
                <p>
                  Contributing toward GSoC 2027: small, testable fixes, reviewed
                  and merged upstream. Also co-author on a merged
                  jupyter-builder fix (#215).
                </p>
                <div className="oss-proof">
                  {[20387, 20406, 20431].map((n) => (
                    <a
                      key={n}
                      href={`https://github.com/jupyterlab/jupyterlab/pull/${n}`}
                      target="_blank"
                      rel="noreferrer"
                      data-cursor="PR"
                    >
                      PR #{n} merged ↗
                    </a>
                  ))}
                  <a
                    href="https://github.com/jupyterlab/jupyterlab/pulls?q=is%3Apr+author%3AKUMAR-AKASH-M+is%3Aopen"
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="PR"
                  >
                    Open PRs ↗
                  </a>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        <section id="projects" className="section section-wide">
          <SectionHeading index="03 — Projects" statement="Things I shipped." />
          <div className="panel-rows">
            {[[0], [1, 2], [3, 4], [5, 6]].map((indices, row) => (
              <Reveal
                key={indices[0]}
                className={`panel-row${row > 0 && (row - 1) % 2 ? ' panel-row-flip' : ''}${
                  indices.length === 1 ? ' panel-row-feature' : ''
                }`}
                delay={row * 60}
              >
                {indices.map((i) => {
                  const p = PANEL_PROJECTS[i]
                  return (
                  <article key={p.name} className="panel" data-cursor="VIEW">
                    <div className="panel-visual">
                      {ART[p.art]}
                      <span className="panel-ghost" aria-hidden="true">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      {p.feature && p.live && <span className="panel-live-tag">● Live</span>}
                      <span className="panel-badge">{String(i + 1).padStart(2, '0')}</span>
                    </div>
                    <div className="panel-body">
                      <p className="panel-eyebrow">
                        Project {String(i + 1).padStart(2, '0')} — {p.role}
                      </p>
                      <h3 className="panel-name">{p.name}</h3>
                      <p className="panel-desc">{p.desc}</p>
                      <div className="panel-foot">
                        <span className="panel-tags">
                          {p.tags.map((t, ti) => (
                            <span key={t} className={`tech-chip ${ti % 2 ? 'tilt-r' : 'tilt-l'}`}>{t}</span>
                          ))}
                        </span>
                        <span className="panel-links">
                          {p.live && (
                            <a href={p.live} target="_blank" rel="noreferrer" data-cursor="VIEW">
                              Live ↗
                            </a>
                          )}
                          <a href={p.repo} target="_blank" rel="noreferrer" data-cursor="REPO">
                            GitHub ↗
                          </a>
                        </span>
                      </div>
                    </div>
                  </article>
                  )
                })}
              </Reveal>
            ))}
          </div>
          <ShelfProjects />
        </section>

        <section id="skills" className="skills-layers">
          <div className="skills-head">
            <p className="section-kicker">
              <span className="red-dot-small" /> 04 — Skills
            </p>
            <h2 className="section-title">Every layer.</h2>
            <p className="skills-sub">
              Not a wall of logos. Keep scrolling and the layers stack up: what I use at each
              level of a product, and the projects that prove it.
            </p>
          </div>
          {SKILL_LAYERS.map((layer, i) => (
            <div
              key={layer.name}
              className={`layer${i === SKILL_LAYERS.length - 1 ? ' layer-red' : ''}`}
              style={{ '--i': i }}
            >
              <div className="layer-strip">
                <span className="layer-num">{String(i).padStart(2, '0')}</span>
                <span className="layer-strip-name">{layer.name}</span>
                <span className="layer-strip-gloss">{layer.gloss}</span>
              </div>
              <div className="layer-main">
                <h3 className="layer-title">{layer.name}</h3>
                <p className="layer-gloss">{layer.gloss}</p>
                <ul className="layer-chips">
                  {layer.skills.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
                {layer.usedIn && (
                  <p className="layer-used">
                    <span>Used in</span> {layer.usedIn}
                  </p>
                )}
              </div>
            </div>
          ))}
        </section>

        <TimelineSection motionOn={motionOn} finePointer={finePointer} wideScreen={wideScreen} />

        <section id="training" className="section">
          <SectionHeading index="06 — Training &amp; Achievements" statement="Learning, proven." />
          <div className="training-list">
            {TRAINING.map((t, i) => (
              <Reveal key={t.title} className="training-item" delay={i * 90}>
                <div className="training-main">
                  <p className="training-org">{t.org}</p>
                  <h3>{t.title}</h3>
                  <p className="training-detail">{t.detail}</p>
                </div>
                <span className="training-stamp" aria-hidden="true">{['GRADE A', '2024', '2ND'][i]}</span>
                <span className="training-stub" aria-hidden="true">{['2026', '2024', '2025'][i]}</span>
              </Reveal>
            ))}
          </div>
        </section>

        <footer id="contact" className="colophon section-dark">
          <div className="section-inner">
            <Reveal>
              <p className="section-kicker">
                <span className="red-dot-small" /> Colophon · Let&apos;s Connect
              </p>
              <div className="ghost-wrap">
                <span className="ghost-outline" aria-hidden="true">Build with me.</span>
              {!motionOn ? (
                <h2 className="section-title">Build with me.</h2>
              ) : (
                <SplitText
                  tag="h2"
                  text="Build with me."
                  className="section-title"
                  splitType="words"
                  effect="rise"
                  trigger="view"
                  delay={55}
                  duration={0.9}
                />
              )}
              </div>
              <p className="colophon-pitch">
                Open to freelance, collaborations, and full-time roles.
              </p>
              <p className="colophon-email">{EMAIL} <span className="honest-note">— 100% chance I read it</span></p>
              <div className="colophon-actions">
                <button
                  type="button"
                  className="colophon-copy-btn"
                  data-cursor={copied ? 'COPIED' : 'COPY'}
                  onClick={handleCopyEmail}
                >
                  {copied ? 'COPIED ✓' : 'COPY EMAIL'}
                </button>
                <a
                  className="colophon-mailto"
                  href={`mailto:${EMAIL}`}
                  data-cursor="VIEW"
                >
                  OPEN MAIL APP
                </a>
              </div>
              <div className="contact-links">
                <Magnet magnetStrength={1.5} padding={32} maxOffset={10}>
                  <a href="https://github.com/kumar-akash-m" target="_blank" rel="noreferrer">
                    <span className="swap-label">GitHub</span>
                    <span className="swap-honest">3 merged</span>
                  </a>
                </Magnet>
                <Magnet magnetStrength={1.5} padding={32} maxOffset={10}>
                  <a
                    href="https://www.linkedin.com/in/kumar-akash01"
                    target="_blank"
                    rel="noreferrer"
                   
                  >
                    <span className="swap-label">LinkedIn</span>
                    <span className="swap-honest">Rarely on</span>
                  </a>
                </Magnet>
                <Magnet magnetStrength={1.5} padding={32} maxOffset={10}>
                  <a href="https://x.com/KumarAkash84096" target="_blank" rel="noreferrer">
                    <span className="swap-label">X</span>
                    <span className="swap-honest">In public</span>
                  </a>
                </Magnet>
                <Magnet magnetStrength={1.5} padding={32} maxOffset={10}>
                  <a href={`${import.meta.env.BASE_URL}resume.pdf`} target="_blank" rel="noreferrer">
                    <span className="swap-label">Resume</span>
                    <span className="swap-honest">1 page, promise</span>
                  </a>
                </Magnet>
              </div>
              <p className="colophon-hint">
                {blueprintOn
                  ? 'BLUEPRINT MODE ACTIVE (SHIFT + B)'
                  : 'PRESS SHIFT + B FOR BLUEPRINT MODE'}
              </p>
              <p className="colophon-status">
                <span>PHAGWARA, INDIA</span>
                <span><span className="status-dot" /> OPEN TO INTERNSHIPS &amp; GSoC &apos;27</span>
                <span>© 2026 KUMAR AKASH</span>
              </p>
            </Reveal>
          </div>
        </footer>
      </main>
    </div>
  )
}
