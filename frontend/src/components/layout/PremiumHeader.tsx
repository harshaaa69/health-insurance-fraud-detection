
import { useEffect, useState } from "react"
import {
  ArrowDown,
  ArrowUpRight,
  BarChart3,
  BrainCircuit,
  Database,
  Fingerprint,
  Menu,
  ShieldCheck,
  X,
} from "lucide-react"

const navigation = [
  { id: "research", label: "Research", icon: Database },
  { id: "laboratory", label: "Model laboratory", icon: BarChart3 },
  { id: "evaluation", label: "Evaluation", icon: Fingerprint },
  { id: "explainability", label: "Explainability", icon: BrainCircuit },
  { id: "methodology", label: "Methodology", icon: ShieldCheck },
]

export default function PremiumHeader() {
  const [scrolled, setScrolled] = useState(false)
  const [progress, setProgress] = useState(0)
  const [active, setActive] = useState("")
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const updateScroll = () => {
      const maximum =
        document.documentElement.scrollHeight - window.innerHeight

      setScrolled(window.scrollY > 24)
      setProgress(
        maximum > 0
          ? Math.min(100, Math.max(0, (window.scrollY / maximum) * 100))
          : 0
      )

      const offset = window.innerHeight * 0.32
      let current = ""

      for (const item of navigation) {
        const section = document.getElementById(item.id)

        if (section && section.getBoundingClientRect().top <= offset) {
          current = item.id
        }
      }

      setActive(current)
    }

    updateScroll()

    window.addEventListener("scroll", updateScroll, { passive: true })
    window.addEventListener("resize", updateScroll)

    return () => {
      window.removeEventListener("scroll", updateScroll)
      window.removeEventListener("resize", updateScroll)
    }
  }, [])

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false)
    }

    window.addEventListener("keydown", closeOnEscape)

    return () => window.removeEventListener("keydown", closeOnEscape)
  }, [])

  useEffect(() => {
    document.body.classList.toggle("vp-menu-active", menuOpen)

    return () => document.body.classList.remove("vp-menu-active")
  }, [menuOpen])

  function navigateTo(id: string) {
    setMenuOpen(false)

    document.getElementById(id)?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
      block: "start",
    })
  }

  return (
    <>
      <header className={`vp-header ${scrolled ? "vp-header-scrolled" : ""}`}>
        <div className="vp-header-inner">
          <a href="/#top" className="vp-brand" aria-label="VYRA Home">
            <span className="vp-brand-icon">
              <svg viewBox="0 0 44 44" aria-hidden="true">
                <path
                  d="M22 4 38 10.5V23c0 9.1-5.5 14.7-16 19C11.5 37.7 6 32.1 6 23V10.5L22 4Z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
                <path
                  d="m14 16 8 15 8-15"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span className="vp-brand-text">
              VYRA
              <small>HEALTHCARE INTELLIGENCE</small>
            </span>
          </a>

          <nav className="vp-desktop-nav" aria-label="Main navigation">
            {navigation.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`vp-nav-link ${active === item.id ? "vp-nav-active" : ""}`}
                onClick={() => navigateTo(item.id)}
                aria-current={active === item.id ? "location" : undefined}
              >
                {item.label}
                <span className="vp-nav-underline" />
              </button>
            ))}
          </nav>

          <div className="vp-header-actions">
            <a href="/workspace" className="vp-header-workspace">
              <span>Launch workspace</span>
              <ArrowUpRight size={17} strokeWidth={2} />
            </a>

            <button
              type="button"
              className={`vp-menu-toggle ${menuOpen ? "vp-menu-toggle-open" : ""}`}
              onClick={() => setMenuOpen((previous) => !previous)}
              aria-label={menuOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={menuOpen}
              aria-controls="vp-mobile-navigation"
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        <div className="vp-scroll-track" aria-hidden="true">
          <span style={{ width: `${progress}%` }} />
        </div>
      </header>

      <div
        className={`vp-mobile-backdrop ${menuOpen ? "vp-backdrop-visible" : ""}`}
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
      />

      <nav
        id="vp-mobile-navigation"
        className={`vp-mobile-panel ${menuOpen ? "vp-mobile-panel-open" : ""}`}
        aria-label="Mobile navigation"
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        <div className="vp-mobile-panel-top">
          <span>EXPLORE VYRA</span>
          <ArrowDown size={16} />
        </div>

        <div className="vp-mobile-links">
          {navigation.map((item, index) => {
            const Icon = item.icon

            return (
              <button
                type="button"
                key={item.id}
                className={active === item.id ? "vp-mobile-active" : ""}
                onClick={() => navigateTo(item.id)}
              >
                <span className="vp-mobile-index">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <Icon size={19} />
                <strong>{item.label}</strong>
                <ArrowUpRight size={16} />
              </button>
            )
          })}
        </div>

        <div className="vp-mobile-bottom">
          <span>PROVIDER-LEVEL FRAUD INTELLIGENCE</span>
          <a href="/workspace" onClick={() => setMenuOpen(false)}>
            Open workspace <ArrowUpRight size={17} />
          </a>
        </div>
      </nav>
    </>
  )
}
