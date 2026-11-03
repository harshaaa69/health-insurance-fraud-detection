
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  BrainCircuit,
  Code2,
  Database,
  Fingerprint,
  ShieldCheck,
} from "lucide-react"
import "../../styles/footer-finish.css"

const researchLinks = [
  { label: "Research foundation", href: "#research" },
  { label: "Model laboratory", href: "#laboratory" },
  { label: "Evaluation results", href: "#evaluation" },
  { label: "Feature analysis", href: "#explainability" },
  { label: "Methodology", href: "#methodology" },
]

const platformLinks = [
  { label: "Workspace overview", href: "/workspace" },
  { label: "New assessment", href: "/workspace/new-assessment" },
]

export default function PremiumFooter() {
  function backToTop() {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    })
  }

  return (
    <footer className="vp-footer">
      <div className="vp-footer-glow" aria-hidden="true" />

      <div className="vp-container">
        <div className="vp-footer-cta">
          <div className="vp-footer-cta-copy">
            <span className="vp-footer-kicker">
              <span className="vp-footer-kicker-dot" />
              THE INTELLIGENCE WORKSPACE
            </span>

            <h2>
              Give the data
              <br />
              <em>some perspective.</em>
            </h2>

            <p>
              Explore the model, review provider risk assessments and
              understand the signals behind the predictions.
            </p>
          </div>

          <div className="vp-footer-cta-actions">
            <a href="/workspace" className="vp-footer-primary">
              Enter the workspace
              <ArrowUpRight size={20} />
            </a>
            <a href="#laboratory" className="vp-footer-secondary">
              Explore research results
              <ArrowRight size={17} />
            </a>
          </div>

          <div className="vp-footer-deco" aria-hidden="true">
            <div className="vp-footer-ring vp-footer-ring-one" />
            <div className="vp-footer-ring vp-footer-ring-two" />
            <div className="vp-footer-ring vp-footer-ring-three" />
          </div>
        </div>

        <div className="vp-footer-main">
          <div className="vp-footer-identity">
            <a href="/#top" className="vp-brand vp-footer-brand">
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

            <p>
              Explainable machine learning for healthcare provider
              fraud detection and risk assessment.
            </p>

            <div className="vp-footer-system">
              <span className="vp-footer-system-dot" />
              <span>Research application</span>
              <span className="vp-footer-system-divider" />
              <span>2026</span>
            </div>
          </div>

          <div className="vp-footer-column">
            <h3>RESEARCH</h3>
            {researchLinks.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
                <ArrowUpRight size={13} />
              </a>
            ))}
          </div>

          <div className="vp-footer-column">
            <h3>PLATFORM</h3>
            {platformLinks.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
                <ArrowUpRight size={13} />
              </a>
            ))}

            <div className="vp-footer-column-separator" />

            <h3>APPLICATION</h3>
            <span>Provider-level predictions</span>
            <span>Assessment history</span>
            <span>SHAP explanations</span>
          </div>

          <div className="vp-footer-column">
            <h3>TECHNOLOGY</h3>
            <div className="vp-tech-item">
              <BrainCircuit size={15} />
              CatBoost + SHAP
            </div>
            <div className="vp-tech-item">
              <Database size={15} />
              PostgreSQL
            </div>
            <div className="vp-tech-item">
              <Fingerprint size={15} />
              FastAPI
            </div>
            <div className="vp-tech-item">
              <Code2 size={15} />
              Private GitHub repository
            </div>
          </div>
        </div>

        <div className="vp-footer-disclaimer">
          <ShieldCheck size={19} />
          <p>
            VYRA is a research decision-support application. Its
            predictions indicate potential fraud risk for review,
            not confirmed fraudulent activity. Reported evaluation
            metrics are based on the recorded research test set.
          </p>
        </div>

        <div className="vp-bottom-finish">
          <div className="vp-bottom-divider">
            <span />
          </div>

          <div className="vp-bottom-bar">
            <div className="vp-bottom-identity">
              <span className="vp-bottom-monogram">V</span>

              <div>
                <strong>VYRA</strong>
                <span>Healthcare Fraud Intelligence</span>
              </div>
            </div>

            <div className="vp-bottom-statement">
              <span className="vp-bottom-statement-line" />
              <span>BUILT ON EVIDENCE. DESIGNED FOR CLARITY.</span>
              <span className="vp-bottom-statement-line" />
            </div>

            <div className="vp-bottom-actions">
              <a href="#laboratory" className="vp-bottom-explore">
                Explore the research
                <ArrowUpRight size={16} />
              </a>

              <button
                type="button"
                className="vp-bottom-return"
                onClick={backToTop}
                aria-label="Return to the beginning of the page"
                title="Return to beginning"
              >
                <ArrowUp size={18} />
              </button>
            </div>
          </div>

          <div className="vp-bottom-meta">
            <span>© 2026 VYRA. Academic research project.</span>

            <div>
              <span className="vp-bottom-live-dot" />
              <span>RESEARCH EDITION</span>
              <span className="vp-bottom-meta-separator" />
              <span>VERSION 1.0</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
