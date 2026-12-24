import { useCallback, useEffect, useState } from 'react'
import { WorkshopCanvas } from './components/WorkshopCanvas'
import {
  education,
  experience,
  extras,
  navItems,
  profile,
  projects,
  roles,
  skills,
} from './data'
import { careerTenure } from './tenure'

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [section, setSection] = useState('workshop')
  const [activeId, setActiveId] = useState(projects[0].id)
  const [copied, setCopied] = useState(false)
  const [now, setNow] = useState(() => new Date())
  const tenure = careerTenure(now)
  const active = projects.find((project) => project.id === activeId) ?? projects[0]

  const onSelect = useCallback((id: string) => {
    setActiveId(id)
    document.getElementById('work')?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible?.target.id) setSection(visible.target.id)
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: 0.2 },
    )
    navItems.forEach((item) => {
      const node = document.getElementById(item.id)
      if (node) observer.observe(node)
    })
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!copied) return
    const id = window.setTimeout(() => setCopied(false), 1400)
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

  useEffect(() => {
    const onScroll = () => {
      const progress = Math.min(1, window.scrollY / Math.max(window.innerHeight, 1))
      document.documentElement.style.setProperty('--scroll', progress.toFixed(3))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const copyEmail = async () => {
    await navigator.clipboard.writeText(profile.email)
    setCopied(true)
  }

  return (
    <>
      <div className="stage">
        <WorkshopCanvas selectedId={activeId} onSelect={onSelect} />
        <div className="stage-fade" />
      </div>

      <header className="nav">
        <div className="wrap nav-inner">
          <a className="brand" href="#top">
            <span className="mark" />
            Omkar Swami
          </a>
          <nav className="nav-links" aria-label="Primary">
            {navItems.map((item) => (
              <a key={item.id} href={`#${item.id}`} className={section === item.id ? 'active' : ''}>
                {item.label}
              </a>
            ))}
          </nav>
          <a className="btn" href={profile.resume} download>
            Resume
          </a>
          <button
            className="menu-btn"
            type="button"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? 'Close' : 'Menu'}
          </button>
        </div>
        <nav className={`mobile-nav ${menuOpen ? 'open' : ''}`}>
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
        <section className="hero wrap" id="workshop">
          <p className="eyebrow">Full stack developer · Mumbai</p>
          <p className="tenure-pill">{tenure.totalLabel} at TechStalwarts</p>
          <h1>Omkar Swami</h1>
          <p className="hero-role">Associate Software Engineer</p>
          <p className="lede">
            I shipped React and React Native features for inXits, and I work on the Fastify migration
            for the staffing platform. My own builds are Vistora, SlotSync, Crackit, and NexaShop.
          </p>
          <ul className="hero-facts">
            <li>
              <strong>inXits</strong>
              <span>React and React Native · Jun 2025 – Aug 2026</span>
            </li>
            <li>
              <strong>Staffing platform</strong>
              <span>Fastify 5 migration · from Oct 2025</span>
            </li>
            <li>
              <strong>NexaShop</strong>
              <span>Spring Boot API and React storefront</span>
            </li>
          </ul>
          <div className="actions">
            <a className="btn" href="#work">
              Open the work
            </a>
            <a className="btn-light" href={`mailto:${profile.email}`}>
              Email me
            </a>
          </div>
          <div className="dock" role="list">
            {projects.map((project) => (
              <button
                key={project.id}
                type="button"
                className={project.id === activeId ? 'active' : ''}
                onClick={() => onSelect(project.id)}
              >
                <i style={{ background: project.color }} />
                {project.name}
              </button>
            ))}
          </div>
        </section>

        <section className="section wrap" id="work">
          <p className="eyebrow">Selected work</p>
          <h2>{active.name}</h2>
          <p className="section-lead">
            {active.tag} · {active.status}
          </p>

          <div className="project-tabs" role="tablist" aria-label="Projects">
            {projects.map((project) => (
              <button
                key={project.id}
                className={`tab ${project.id === active.id ? 'active' : ''}`}
                type="button"
                onClick={() => setActiveId(project.id)}
              >
                {project.name}
              </button>
            ))}
          </div>

          <article className="detail">
            <div>
              <p>{active.blurb}</p>
              <ul>
                {active.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              <div className="chips">
                {active.stack.map((item) => (
                  <span className="chip" key={item}>
                    {item}
                  </span>
                ))}
              </div>
              <div className="links">
                {active.links.map((link) => (
                  <a key={link.href} href={link.href} target="_blank" rel="noreferrer">
                    {link.label}
                  </a>
                ))}
              </div>
            </div>
            <div className="metric-card" style={{ borderColor: active.color }}>
              <strong style={{ color: active.color }}>{active.metric}</strong>
              <span>{active.metricLabel}</span>
            </div>
          </article>

          <div className="extras">
            {extras.map((item) => (
              <a key={item.name} href={item.href} target="_blank" rel="noreferrer">
                <strong>{item.name}</strong>
                <span>{item.note}</span>
              </a>
            ))}
          </div>
        </section>

        <section className="section wrap" id="experience">
          <p className="eyebrow">Day job</p>
          <h2>TechStalwarts, Mumbai.</h2>
          <p className="section-lead">
            {tenure.totalLabel} since June 2025. Associate Software Intern for 4 months, then Associate Software Engineer
            from October 2025.
          </p>
          <div className="roles">
            {roles.map((role) => (
              <article className="role" key={role.title}>
                <small>{role.period}</small>
                <h3>{role.title}</h3>
                <p>
                  {role.title === 'Associate Software Engineer'
                    ? `${tenure.aseLabel} in this role.`
                    : role.note}
                </p>
              </article>
            ))}
          </div>
          <div className="jobs">
            {experience.map((job) => (
              <article className="job" key={job.title}>
                <small>{job.period}</small>
                <h3>{job.title}</h3>
                <ul>
                  {job.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section className="section wrap" id="about">
          <p className="eyebrow">About</p>
          <h2>Full stack, from the screen to the API.</h2>
          <div className="about-grid">
            <article className="about-card">
              <p>
                I want a full stack or backend role where I can own a feature from the screen to the
                database. The Node work is auth, roles, and booking rules. NexaShop is a Spring Boot
                project I built, with a React storefront.
              </p>
              <p>{education}</p>
            </article>
            <article className="about-card">
              <h3>Skills</h3>
              <div className="skill-wrap">
                {skills.map((skill) => (
                  <span className="chip" key={skill}>
                    {skill}
                  </span>
                ))}
              </div>
            </article>
          </div>
        </section>

        <section className="section wrap" id="contact">
          <div className="contact">
            <div>
              <p className="eyebrow">Contact</p>
              <h2>Come into the workshop.</h2>
              <p>Email is the fastest way to reach me.</p>
              <div className="actions">
                <a className="btn" href={`mailto:${profile.email}`}>
                  {profile.email}
                </a>
                <a className="btn-light" href={profile.resume} download>
                  Resume
                </a>
              </div>
            </div>
            <div className="contact-list">
              <button type="button" onClick={copyEmail}>
                <strong>{copied ? 'Copied' : 'Copy email'}</strong>
                <span>Email</span>
              </button>
              <a href={profile.phoneHref}>
                <strong>{profile.phone}</strong>
                <span>Phone</span>
              </a>
              <a href={profile.linkedin} target="_blank" rel="noreferrer">
                <strong>LinkedIn</strong>
                <span>omkarswami20</span>
              </a>
              <a href={profile.github} target="_blank" rel="noreferrer">
                <strong>GitHub</strong>
                <span>omkarswami20</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap footer-inner">
          <span>© {new Date().getFullYear()} Omkar Swami</span>
          <span>Night workshop · Mumbai</span>
        </div>
      </footer>
    </>
  )
}
