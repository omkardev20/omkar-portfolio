import { useEffect, useMemo, useRef, useState } from 'react'
import {
  education,
  experience,
  featuredProjects,
  moreProjects,
  navItems,
  profile,
  roles,
  skillGroups,
  stats,
  terminalFrames,
  type Project,
} from './data'
import { careerTenure } from './tenure'

function useMumbaiClock() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [])

  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(now)
}

function Cursor() {
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return

    let x = window.innerWidth / 2
    let y = window.innerHeight / 2
    let rx = x
    let ry = y
    let frame = 0

    const onMove = (event: MouseEvent) => {
      x = event.clientX
      y = event.clientY
      const hot = Boolean((event.target as HTMLElement | null)?.closest('a, button'))
      ring.current?.classList.toggle('is-hot', hot)
    }

    const tick = () => {
      rx += (x - rx) * 0.18
      ry += (y - ry) * 0.18
      if (dot.current) dot.current.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`
      if (ring.current) ring.current.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`
      frame = window.requestAnimationFrame(tick)
    }

    window.addEventListener('mousemove', onMove)
    frame = window.requestAnimationFrame(tick)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <>
      <div ref={dot} className="cursor-dot" />
      <div ref={ring} className="cursor-ring" />
    </>
  )
}

function ProjectBlock({ project, openDetails = false }: { project: Project; openDetails?: boolean }) {
  return (
    <article className="project" id={project.id}>
      <div className="project-index">{project.index}</div>
      <div>
        <div className="project-top">
          <div>
            <div className="project-kicker">{project.kicker}</div>
            <h3>{project.name}</h3>
          </div>
          <span className={`status ${project.status === 'In progress' ? '' : 'shipped'}`}>
            {project.status}
          </span>
        </div>
        <p>{project.summary}</p>
        {openDetails ? (
          <ul className="details">
            {project.details.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : null}
        <div className="chips">
          {project.stack.map((item) => (
            <span className="chip" key={item}>
              {item}
            </span>
          ))}
        </div>
        <div className="links" style={{ marginTop: 16 }}>
          {project.links.map((link) => (
            <a key={link.href} href={link.href} target="_blank" rel="noreferrer">
              {link.label} ↗
            </a>
          ))}
        </div>
      </div>
    </article>
  )
}

export default function App() {
  const clock = useMumbaiClock()
  const [menuOpen, setMenuOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [section, setSection] = useState('work')
  const [copied, setCopied] = useState(false)
  const [frame, setFrame] = useState(0)
  const [progress, setProgress] = useState(0)
  const [now, setNow] = useState(() => new Date())
  const tenure = careerTenure(now)
  const inputRef = useRef<HTMLInputElement>(null)
  const liveStats = [
    { value: tenure.totalLabel, label: 'At TechStalwarts since June 2025' },
    ...stats,
  ]

  const commands = useMemo(
    () => [
      ...navItems.map((item) => ({
        id: item.id,
        label: `Go to ${item.label}`,
        hint: 'Section',
        run: () => document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth' }),
      })),
      {
        id: 'resume',
        label: 'Download resume',
        hint: 'PDF',
        run: () => window.open(profile.resume, '_blank'),
      },
      {
        id: 'github',
        label: 'Open GitHub',
        hint: 'Link',
        run: () => window.open(profile.github, '_blank'),
      },
      {
        id: 'linkedin',
        label: 'Open LinkedIn',
        hint: 'Link',
        run: () => window.open(profile.linkedin, '_blank'),
      },
      {
        id: 'email',
        label: 'Copy email',
        hint: profile.email,
        run: async () => {
          await navigator.clipboard.writeText(profile.email)
          setCopied(true)
        },
      },
    ],
    [],
  )

  const filtered = commands.filter((command) =>
    command.label.toLowerCase().includes(query.toLowerCase()),
  )

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? (window.scrollY / max) * 100 : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const ids = navItems.map((item) => item.id)
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible?.target.id) setSection(visible.target.id)
      },
      { rootMargin: '-35% 0px -50% 0px', threshold: [0.15, 0.4] },
    )
    ids.forEach((id) => {
      const node = document.getElementById(id)
      if (node) observer.observe(node)
    })
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const id = window.setInterval(() => {
      setFrame((current) => (current + 1) % terminalFrames.length)
    }, 3200)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setPaletteOpen((open) => !open)
      }
      if (event.key === 'Escape') {
        setPaletteOpen(false)
        setMenuOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    document.body.classList.toggle('palette-open', paletteOpen)
    if (paletteOpen) {
      setQuery('')
      setActive(0)
      window.setTimeout(() => inputRef.current?.focus(), 20)
    }
  }, [paletteOpen])

  useEffect(() => {
    if (!copied) return
    const id = window.setTimeout(() => setCopied(false), 1600)
    return () => window.clearTimeout(id)
  }, [copied])

  useEffect(() => {
    const tick = () => setNow(new Date())
    const delay = () => {
      const current = new Date()
      const nextMonth = new Date(current.getFullYear(), current.getMonth() + 1, 1, 0, 0, 2)
      return nextMonth.getTime() - current.getTime()
    }
    const id = window.setTimeout(tick, delay())
    return () => window.clearTimeout(id)
  }, [now])

  const copyEmail = async () => {
    await navigator.clipboard.writeText(profile.email)
    setCopied(true)
  }

  const current = terminalFrames[frame]

  return (
    <>
      <div className="grid-bg" />
      <div className="grain" />
      <div className="progress" style={{ width: `${progress}%` }} />
      <Cursor />

      <div className="shell">
        <header className="nav">
          <div className="wrap nav-inner">
            <a className="brand" href="#top">
              <span className="brand-mark">OS</span>
              Omkar Swami
            </a>
            <nav className="nav-links" aria-label="Primary">
              {navItems.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={section === item.id ? 'is-active' : ''}
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="nav-actions">
              <button className="kbd" type="button" onClick={() => setPaletteOpen(true)}>
                Search <span>Ctrl K</span>
              </button>
              <a className="solid" href={profile.resume} download>
                Resume
              </a>
              <button
                className="menu-btn"
                type="button"
                aria-expanded={menuOpen}
                aria-label="Open menu"
                onClick={() => setMenuOpen((open) => !open)}
              >
                {menuOpen ? '✕' : '☰'}
              </button>
            </div>
          </div>
          <nav className={`mobile-nav ${menuOpen ? 'is-open' : ''}`}>
            {navItems.map((item) => (
              <a key={item.id} href={`#${item.id}`} onClick={() => setMenuOpen(false)}>
                {item.label}
              </a>
            ))}
            <a href={profile.resume} download>
              Download resume
            </a>
          </nav>
        </header>

        <main id="top">
          <section className="hero wrap">
            <div className="hero-grid">
              <div>
                <div className="eyebrow">
                  <span className="pulse" />
                  Open to full-stack and backend roles
                </div>
                <h1>
                  Omkar
                  <em>Swami</em>
                </h1>
                <p className="lede">
                  Associate Software Engineer in Mumbai. I shipped React and React Native features
                  for inXits, and I work on the Fastify migration for the staffing platform. My own
                  builds are Vistora, SlotSync, Crackit, and NexaShop.
                </p>
                <div className="hero-actions">
                  <a className="solid" href="#work">
                    See the work
                  </a>
                  <a className="ghost" href={`mailto:${profile.email}`}>
                    Write to me
                  </a>
                </div>
                <div className="hero-meta">
                  <span>{profile.location}</span>
                  <span>IST {clock}</span>
                  <span>{tenure.totalLabel} at TechStalwarts</span>
                </div>
              </div>

              <aside className="terminal" aria-label="Selected request traces">
                <div className="terminal-bar">
                  <div className="dots">
                    <span />
                    <span />
                    <span />
                  </div>
                  <span>{current.label}</span>
                </div>
                <div className="terminal-body">
                  {current.lines.map((line) => (
                    <p className={`t-line ${line.kind}`} key={line.text}>
                      <span className="t-prompt">{line.kind === 'in' ? '>' : '·'}</span>
                      {line.text}
                    </p>
                  ))}
                </div>
              </aside>
            </div>

            <div className="stats">
              {liveStats.map((item) => (
                <div className="stat" key={item.label}>
                  <strong>{item.value}</strong>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </section>

          <div className="marquee" aria-hidden="true">
            <div className="marquee-track">
              {[...skillGroups.flatMap((group) => group.items), ...skillGroups.flatMap((group) => group.items)].map(
                (item, index) => (
                  <span key={`${item}-${index}`}>{item}</span>
                ),
              )}
            </div>
          </div>

          <section className="section wrap" id="work">
            <div className="section-head">
              <div>
                <p className="kicker">Selected work</p>
                <h2>Built around auth, data, and real flows.</h2>
              </div>
              <p>
                These are the projects I would walk through in an interview. Each one has a public
                repository.
              </p>
            </div>
            {featuredProjects.map((project) => (
              <ProjectBlock key={project.id} project={project} openDetails />
            ))}
            <div className="section-head" style={{ marginTop: 56 }}>
              <div>
                <p className="kicker">Also on GitHub</p>
                <h2>Smaller builds.</h2>
              </div>
            </div>
            <div className="more-grid">
              {moreProjects.map((project) => (
                <article className="more-card" key={project.id}>
                  <span className="status">{project.status}</span>
                  <h3>{project.name}</h3>
                  <p>{project.summary}</p>
                  <div className="links">
                    {project.links.map((link) => (
                      <a key={link.href} href={link.href} target="_blank" rel="noreferrer">
                        {link.label} ↗
                      </a>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="section wrap" id="experience">
            <div className="section-head">
              <div>
                <p className="kicker">Experience</p>
                <h2>Production work from the day job.</h2>
              </div>
              <p>
                {tenure.totalLabel} since June 2025. Associate Software Intern for 4 months, then
                Associate Software Engineer from October 2025.
              </p>
            </div>
            <div className="about-grid" style={{ marginBottom: 18 }}>
              {roles.map((role) => (
                <article className="panel" key={role.title}>
                  <p className="kicker">{role.period}</p>
                  <h3>{role.title}</h3>
                  <p>
                    {role.title === 'Associate Software Engineer'
                      ? `${tenure.aseLabel} in this role.`
                      : role.note}
                  </p>
                </article>
              ))}
            </div>
            <div className="timeline">
              {experience.map((job) => (
                <article className="role" key={job.product}>
                  <div className="role-meta">
                    <div>{job.period}</div>
                    <div>{job.place}</div>
                    <div>{job.role}</div>
                  </div>
                  <div>
                    <h3>{job.product}</h3>
                    <div className="role-meta">{job.company}</div>
                    <ul>
                      {job.points.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="section wrap" id="stack">
            <div className="section-head">
              <div>
                <p className="kicker">Stack</p>
                <h2>What I actually use.</h2>
              </div>
              <p>Taken from the resume and the repositories. Docker and cloud are the next layer I am adding.</p>
            </div>
            <div className="skill-grid">
              {skillGroups.map((group) => (
                <article className="skill-card" key={group.title}>
                  <h3>{group.title}</h3>
                  <div className="chips">
                    {group.items.map((item) => (
                      <span className="chip" key={item}>
                        {item}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="section wrap" id="about">
            <div className="section-head">
              <div>
                <p className="kicker">About</p>
                <h2>Full stack, with a backend bias.</h2>
              </div>
            </div>
            <div className="about-grid">
              <article className="panel">
                <p>{profile.summary}</p>
                <p>
                  I want a full stack or backend role where I can own a feature from the screen to
                  the database. The Node work is auth, roles, and booking rules. NexaShop is a Spring
                  Boot project I built, with a React storefront.
                </p>
                <p>
                  {education.degree} from {education.school}, {education.place}. {education.meta}.
                </p>
              </article>
              <article className="panel">
                <p className="kicker">Now</p>
                <ul className="now-list">
                  <li>
                    <strong>Work</strong>
                    <span>
                      Associate Software Engineer. inXits closed in August 2026; the Fastify
                      migration is ongoing.
                    </span>
                  </li>
                  <li>
                    <strong>Build</strong>
                    <span>SlotSync, Crackit, and NexaShop.</span>
                  </li>
                  <li>
                    <strong>Next</strong>
                    <span>Dockerize one API, deploy it properly, then learn one cloud in public.</span>
                  </li>
                </ul>
              </article>
            </div>
          </section>

          <section className="section wrap" id="contact">
            <div className="section-head">
              <div>
                <p className="kicker">Contact</p>
                <h2>Let’s talk about a role.</h2>
              </div>
              <p>Email is the fastest way. Resume, GitHub, and LinkedIn are one click away.</p>
            </div>
            <div className="contact-grid">
              <article className="panel contact-card">
                <button className="linkish" type="button" onClick={copyEmail}>
                  <strong>{copied ? 'Email copied' : profile.email}</strong>
                  <span>Copy</span>
                </button>
                <a href={profile.phoneHref}>
                  <strong>{profile.phone}</strong>
                  <span>Phone</span>
                </a>
                <a href={profile.linkedin} target="_blank" rel="noreferrer">
                  <strong>linkedin.com/in/omkarswami20</strong>
                  <span>LinkedIn</span>
                </a>
                <a href={profile.github} target="_blank" rel="noreferrer">
                  <strong>github.com/omkarswami20</strong>
                  <span>GitHub</span>
                </a>
              </article>
              <article className="panel">
                <p>
                  Based in Mumbai. Open to local roles and to backend or full stack roles abroad.
                </p>
                <div className="hero-actions">
                  <a className="solid" href={`mailto:${profile.email}`}>
                    Email Omkar
                  </a>
                  <a className="ghost" href={profile.resume} download>
                    Download resume
                  </a>
                </div>
              </article>
            </div>
          </section>
        </main>

        <footer className="footer">
          <div className="wrap footer-inner">
            <span>© {new Date().getFullYear()} Omkar Swami</span>
            <span>Mumbai · Full stack developer</span>
          </div>
        </footer>
      </div>

      {paletteOpen ? (
        <div
          className="palette-backdrop"
          onClick={() => setPaletteOpen(false)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') setPaletteOpen(false)
          }}
        >
          <div
            className="palette"
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            onClick={(event) => event.stopPropagation()}
          >
            <input
              ref={inputRef}
              value={query}
              placeholder="Jump to a section, copy email, open GitHub…"
              onChange={(event) => {
                setQuery(event.target.value)
                setActive(0)
              }}
              onKeyDown={(event) => {
                if (event.key === 'ArrowDown') {
                  event.preventDefault()
                  setActive((value) => Math.min(value + 1, filtered.length - 1))
                }
                if (event.key === 'ArrowUp') {
                  event.preventDefault()
                  setActive((value) => Math.max(value - 1, 0))
                }
                if (event.key === 'Enter' && filtered[active]) {
                  filtered[active].run()
                  setPaletteOpen(false)
                }
              }}
            />
            <div className="palette-list">
              {filtered.map((command, index) => (
                <button
                  key={command.id}
                  className={`palette-item ${index === active ? 'is-active' : ''}`}
                  type="button"
                  onMouseEnter={() => setActive(index)}
                  onClick={() => {
                    command.run()
                    setPaletteOpen(false)
                  }}
                >
                  {command.label}
                  <small>{command.hint}</small>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}
