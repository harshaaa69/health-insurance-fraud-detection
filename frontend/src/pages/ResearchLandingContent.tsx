
import { useEffect, useRef, useState } from "react"
import {
  Activity,
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BrainCircuit,
  CheckCircle2,
  Database,
  Fingerprint,
  GitBranch,
  Layers3,
  Menu,
  Microscope,
  ScanSearch,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react"
import ResearchLaboratory from "../components/research/ResearchLaboratory"
import "../styles/research-v2.css"

const performance = [
  { name: "Accuracy", value: 91.13, detail: "Overall test accuracy" },
  { name: "Precision", value: 51.59, detail: "Fraud-class precision" },
  { name: "Fraud recall", value: 80.2, detail: "Fraud-class sensitivity" },
  { name: "F1 score", value: 62.79, detail: "Precision-recall balance" },
  { name: "ROC-AUC", value: 95.68, detail: "Ranking discrimination" },
  { name: "PR-AUC", value: 73.36, detail: "Precision-recall area" },
]

const researchSteps = [
  {
    number: "01",
    name: "Data integration",
    description:
      "Combine beneficiary, inpatient, outpatient and provider-label datasets.",
    icon: Database,
  },
  {
    number: "02",
    name: "Feature engineering",
    description:
      "Aggregate claim activity into 48 provider-level model features.",
    icon: Layers3,
  },
  {
    number: "03",
    name: "Model experiments",
    description:
      "Evaluate baseline, weighted, SMOTE and tuned model configurations.",
    icon: GitBranch,
  },
  {
    number: "04",
    name: "Risk assessment",
    description:
      "Use Tuned CatBoost for provider-level fraud classification.",
    icon: ScanSearch,
  },
  {
    number: "05",
    name: "Interpretation",
    description:
      "Examine feature contributions through SHAP explanations.",
    icon: BrainCircuit,
  },
]

const findings = [
  { name: "Total reimbursed", correlation: 0.5756 },
  { name: "Inpatient reimbursement", correlation: 0.5328 },
  { name: "Total deductible", correlation: 0.5321 },
  { name: "Inpatient claim count", correlation: 0.5254 },
  { name: "Unique inpatient beneficiaries", correlation: 0.5193 },
]

const evaluation = [
  { label: "True negatives", value: 905, code: "TN" },
  { label: "False positives", value: 76, code: "FP" },
  { label: "False negatives", value: 20, code: "FN" },
  { label: "True positives", value: 81, code: "TP" },
]

function useScrollReveal() {
  useEffect(() => {
    const elements = document.querySelectorAll(".rv-reveal")

    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("rv-visible"))
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("rv-visible")
            observer.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    )

    elements.forEach((element) => observer.observe(element))

    return () => observer.disconnect()
  }, [])
}

function SectionIntro({
  index,
  eyebrow,
  title,
  accent,
  description,
}: {
  index: string
  eyebrow: string
  title: string
  accent: string
  description: string
}) {
  return (
    <div className="rv-section-intro rv-reveal">
      <div>
        <span className="rv-section-number">
          {index} / {eyebrow}
        </span>
        <h2>
          {title}
          <br />
          <em>{accent}</em>
        </h2>
      </div>
      <p>{description}</p>
    </div>
  )
}

function HeroVisual() {
  return (
    <div className="rv-hero-visual" aria-hidden="true">
      <div className="rv-orbit rv-orbit-one" />
      <div className="rv-orbit rv-orbit-two" />
      <div className="rv-orbit rv-orbit-three" />

      <div className="rv-core">
        <div className="rv-core-ring">
          <Fingerprint size={82} strokeWidth={1.05} />
        </div>
      </div>

      <div className="rv-satellite rv-satellite-a" />
      <div className="rv-satellite rv-satellite-b" />
      <div className="rv-satellite rv-satellite-c" />

      <div className="rv-glass rv-glass-top">
        <div className="rv-glass-icon">
          <ShieldCheck size={20} />
        </div>
        <div>
          <small>RESEARCH ENGINE</small>
          <strong>Tuned CatBoost</strong>
        </div>
        <span className="rv-status-dot" />
      </div>

      <div className="rv-glass rv-glass-bottom">
        <div>
          <small>TEST ROC-AUC</small>
          <strong>95.68%</strong>
        </div>
        <div className="rv-mini-bars">
          {[36, 57, 43, 75, 65, 89, 100].map((height, index) => (
            <i key={index} style={{ height: `${height}%` }} />
          ))}
        </div>
      </div>

      <div className="rv-visual-caption">
        <span>PROVIDER-LEVEL INTELLIGENCE</span>
        <span>48 FEATURE SIGNALS</span>
      </div>
    </div>
  )
}

function ConfusionMatrix() {
  const cells = [
    { label: "True negative", value: 905, kind: "correct" },
    { label: "False positive", value: 76, kind: "incorrect" },
    { label: "False negative", value: 20, kind: "incorrect" },
    { label: "True positive", value: 81, kind: "correct" },
  ]

  return (
    <div className="rv-confusion">
      <div className="rv-confusion-title">
        <div>
          <span className="rv-small-kicker">TEST SET / 1,082 PROVIDERS</span>
          <h3>Confusion matrix</h3>
        </div>
        <CheckCircle2 size={22} />
      </div>

      <div className="rv-confusion-axis">
        <span>Predicted non-fraud</span>
        <span>Predicted fraud</span>
      </div>

      <div className="rv-confusion-grid">
        {cells.map((cell) => (
          <div
            className={`rv-confusion-cell rv-confusion-${cell.kind}`}
            key={cell.label}
          >
            <strong>{cell.value}</strong>
            <span>{cell.label}</span>
          </div>
        ))}
      </div>

      <div className="rv-confusion-caption">
        <span>Row 1: Actual non-fraud</span>
        <span>Row 2: Actual fraud</span>
      </div>

      <p>
        Recorded evaluation of the selected CatBoost model at a 0.22
        decision threshold.
      </p>
    </div>
  )
}

export default function LandingPageV2() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const labRef = useRef<HTMLElement>(null)

  useScrollReveal()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30)
    onScroll()

    window.addEventListener("scroll", onScroll, { passive: true })

    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const scrollToLab = () => {
    labRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  return (
    <div className="rv-site">
      <header className={`rv-header ${scrolled ? "rv-scrolled" : ""}`}>
        <a href="#top" className="rv-brand">
          <span><Shield size={21} /></span>
          VYRA<em>.</em>
        </a>

        <nav className={menuOpen ? "rv-nav rv-nav-open" : "rv-nav"}>
          {[
            ["#research", "Research"],
            ["#laboratory", "Model laboratory"],
            ["#evaluation", "Evaluation"],
            ["#explainability", "Explainability"],
            ["#methodology", "Methodology"],
          ].map(([href, label]) => (
            <a
              href={href}
              key={href}
              onClick={() => setMenuOpen(false)}
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="rv-header-right">
          <a href="/workspace" className="rv-nav-cta">
            Open workspace <ArrowUpRight size={16} />
          </a>
          <button
            className="rv-mobile-menu"
            type="button"
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((previous) => !previous)}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </header>

      <main id="top">
        <section className="rv-hero">
          <div className="rv-hero-noise" />
          <div className="rv-container rv-hero-layout">
            <div className="rv-hero-content">
              <div className="rv-hero-badge">
                <span className="rv-pulse" />
                HEALTHCARE FRAUD INTELLIGENCE
                <ArrowUpRight size={13} />
              </div>

              <h1>
                Intelligence
                <br />
                <span>behind every</span>
                <br />
                signal.
              </h1>

              <p>
                An explainable machine learning research system for
                detecting potential fraud patterns across healthcare
                providers and understanding the evidence behind
                model predictions.
              </p>

              <div className="rv-hero-actions">
                <a className="rv-primary-button" href="/workspace">
                  Enter workspace <ArrowUpRight size={17} />
                </a>
                <button
                  className="rv-outline-button"
                  onClick={scrollToLab}
                  type="button"
                >
                  Explore experiments <ArrowDown size={17} />
                </button>
              </div>

              <div className="rv-hero-signals">
                <span><CheckCircle2 size={15} /> 5,410 providers</span>
                <span><CheckCircle2 size={15} /> 48 features</span>
                <span><CheckCircle2 size={15} /> Explainable AI</span>
              </div>
            </div>
            <HeroVisual />
          </div>

          <div className="rv-container rv-hero-bottom">
            <span>RESEARCH APPLICATION / 2026</span>
            <span>DATA • EXPERIMENTS • INTERPRETATION</span>
            <a href="#research">
              DISCOVER RESEARCH <ArrowDown size={14} />
            </a>
          </div>
        </section>

        <section className="rv-proof-strip">
          <div className="rv-container">
            <span><ShieldCheck size={17} /> Tuned CatBoost</span>
            <span><BrainCircuit size={17} /> SHAP</span>
            <span><Database size={17} /> PostgreSQL</span>
            <span><Activity size={17} /> FastAPI</span>
            <span><BarChart3 size={17} /> Research evaluation</span>
          </div>
        </section>

        <section id="research" className="rv-section rv-research-section">
          <div className="rv-container">
            <SectionIntro
              index="01"
              eyebrow="RESEARCH FOUNDATION"
              title="Real data."
              accent="Measured outcomes."
              description="A provider-level research dataset built from Medicare beneficiary, inpatient, outpatient and provider-label records."
            />

            <div className="rv-research-grid">
              <div className="rv-dataset-card rv-reveal">
                <div className="rv-card-heading">
                  <span>PROVIDER DATASET</span>
                  <Database size={22} />
                </div>
                <strong className="rv-dataset-count">
                  5,410<span>.</span>
                </strong>
                <h3>Healthcare providers</h3>
                <p>
                  One classification label per provider, with
                  engineered claim-pattern features.
                </p>

                <div className="rv-class-track">
                  <div />
                  <div />
                </div>

                <div className="rv-class-legend">
                  <span>
                    <i className="rv-normal-dot" />
                    4,904 non-fraud / 90.65%
                  </span>
                  <span>
                    <i className="rv-fraud-dot" />
                    506 labelled fraud / 9.35%
                  </span>
                </div>
              </div>

              <div className="rv-research-stat rv-reveal">
                <Layers3 size={29} />
                <strong>48</strong>
                <h3>Engineered features</h3>
                <p>
                  Provider-level signals derived from reimbursement,
                  utilization and beneficiary activity.
                </p>
              </div>

              <div className="rv-research-stat rv-reveal">
                <Microscope size={29} />
                <strong>14</strong>
                <h3>Evaluated configurations</h3>
                <p>
                  Recorded experiments covering several model families,
                  class-imbalance strategies and tuning.
                </p>
              </div>
            </div>

            <div className="rv-research-note rv-reveal">
              <ShieldAlert size={19} />
              <p>
                The dataset is imbalanced. Approximately 9.35% of
                providers carry a positive fraud label, making
                precision, recall and PR-AUC important alongside accuracy.
              </p>
            </div>
          </div>
        </section>

        <section className="rv-section rv-performance-section">
          <div className="rv-container">
            <SectionIntro
              index="02"
              eyebrow="SELECTED MODEL"
              title="Performance that"
              accent="can be inspected."
              description="The final Tuned CatBoost model was evaluated using the original 64:16:20 train-validation-test split with a 0.22 classification threshold."
            />

            <div className="rv-performance-grid">
              {performance.map((item, index) => (
                <div
                  className="rv-performance-card rv-reveal"
                  style={{ transitionDelay: `${index * 60}ms` }}
                  key={item.name}
                >
                  <div className="rv-performance-card-top">
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <Activity size={17} />
                  </div>
                  <p>{item.name}</p>
                  <strong>{item.value.toFixed(2)}%</strong>
                  <div className="rv-performance-progress">
                    <span style={{ width: `${item.value}%` }} />
                  </div>
                  <small>{item.detail}</small>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section
          className="rv-section rv-laboratory-section"
          id="laboratory"
          ref={labRef}
        >
          <div className="rv-container">
            <SectionIntro
              index="03"
              eyebrow="MODEL LABORATORY"
              title="Compare every"
              accent="recorded metric."
              description="Explore model configurations using the actual CSV results. Switch between the complete six-metric matrix and individual performance charts."
            />
            <div className="rv-reveal">
              <ResearchLaboratory />
            </div>
          </div>
        </section>

        <section className="rv-section rv-evaluation-section" id="evaluation">
          <div className="rv-container">
            <SectionIntro
              index="04"
              eyebrow="TEST EVALUATION"
              title="Look beyond"
              accent="accuracy."
              description="Inspect the classification outcomes to understand the trade-off between identifying fraud-labelled providers and incorrectly flagging non-fraud providers."
            />

            <div className="rv-evaluation-layout">
              <div className="rv-reveal">
                <ConfusionMatrix />
              </div>

              <div className="rv-evaluation-analysis rv-reveal">
                <span className="rv-small-kicker">DECISION ANALYSIS</span>
                <h3>A model designed to support review.</h3>
                <p>
                  At the selected threshold, the model identified
                  81 of 101 fraud-labelled providers in the held-out
                  test set. It also flagged 76 non-fraud providers.
                </p>

                <div className="rv-evaluation-stat">
                  {evaluation.map((item) => (
                    <div key={item.code}>
                      <span>{item.code}</span>
                      <strong>{item.value}</strong>
                      <small>{item.label}</small>
                    </div>
                  ))}
                </div>

                <div className="rv-evaluation-warning">
                  <ShieldAlert size={21} />
                  <p>
                    Predictions identify candidates for further
                    investigation. They do not establish that
                    fraudulent activity occurred.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          className="rv-section rv-explain-section"
          id="explainability"
        >
          <div className="rv-container">
            <SectionIntro
              index="05"
              eyebrow="FEATURE ANALYSIS"
              title="Understanding"
              accent="the signals."
              description="The research examines how engineered provider characteristics relate to the fraud label and how the final model uses features during prediction."
            />

            <div className="rv-explain-layout">
              <div className="rv-findings-card rv-reveal">
                <div className="rv-findings-heading">
                  <div>
                    <span className="rv-small-kicker">EDA FINDINGS</span>
                    <h3>Feature correlations</h3>
                  </div>
                  <BarChart3 size={23} />
                </div>

                <p>
                  Recorded Pearson correlations with the provider-level
                  fraud target. These are associations, not SHAP values
                  or causal effects.
                </p>

                <div className="rv-finding-list">
                  {findings.map((item, index) => (
                    <div className="rv-finding" key={item.name}>
                      <div className="rv-finding-info">
                        <span>{String(index + 1).padStart(2, "0")}</span>
                        <strong>{item.name}</strong>
                        <b>{item.correlation.toFixed(4)}</b>
                      </div>
                      <div className="rv-finding-track">
                        <span
                          style={{
                            width: `${item.correlation * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rv-shap-card rv-reveal">
                <span className="rv-small-kicker">EXPLAINABLE AI</span>
                <div className="rv-shap-icon">
                  <BrainCircuit size={42} />
                </div>
                <h3>From a prediction to an explanation.</h3>
                <p>
                  SHAP helps examine the contribution of individual
                  features to a specific model prediction.
                </p>
                <div className="rv-shap-example">
                  <div>
                    <span className="rv-shap-swatch rv-shap-up" />
                    Positive SHAP value
                  </div>
                  <p>Raises the model's raw fraud score.</p>
                  <div>
                    <span className="rv-shap-swatch rv-shap-down" />
                    Negative SHAP value
                  </div>
                  <p>Lowers the model's raw fraud score.</p>
                </div>
                <a href="/workspace/new-assessment">
                  Explore provider assessment <ArrowUpRight size={17} />
                </a>
              </div>
            </div>
          </div>
        </section>

        <section id="methodology" className="rv-section rv-method-section">
          <div className="rv-container">
            <SectionIntro
              index="06"
              eyebrow="METHODOLOGY"
              title="From claims to"
              accent="interpretable risk."
              description="The project follows a structured research and development pipeline, separating data preparation, model evaluation and inference."
            />

            <div className="rv-pipeline">
              {researchSteps.map((step) => {
                const Icon = step.icon

                return (
                  <div className="rv-pipeline-step rv-reveal" key={step.number}>
                    <div className="rv-pipeline-top">
                      <span>{step.number}</span>
                      <Icon size={25} />
                    </div>
                    <h3>{step.name}</h3>
                    <p>{step.description}</p>
                    <ArrowRight size={19} className="rv-pipeline-arrow" />
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        <section className="rv-section rv-limitations-section">
          <div className="rv-container">
            <div className="rv-limits-layout rv-reveal">
              <div>
                <span className="rv-section-number">
                  07 / RESEARCH BOUNDARIES
                </span>
                <h2>What the model<br /><em>does not claim.</em></h2>
              </div>

              <div className="rv-limit-list">
                <p>
                  <CheckCircle2 size={18} />
                  Predictions concern providers, not individual claims.
                </p>
                <p>
                  <CheckCircle2 size={18} />
                  Fraud labels and model scores do not replace an
                  investigation.
                </p>
                <p>
                  <CheckCircle2 size={18} />
                  Model risk scores are not calibrated probabilities.
                </p>
                <p>
                  <CheckCircle2 size={18} />
                  Reported performance is based on the recorded
                  held-out evaluation, not external deployment validation.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="rv-final">
          <div className="rv-container rv-final-inner rv-reveal">
            <span><Sparkles size={17} /> VYRA INTELLIGENCE WORKSPACE</span>
            <h2>
              Research is only the beginning.
              <br />
              <em>Explore the application.</em>
            </h2>
            <p>
              Review model intelligence, assessment history and
              provider-level fraud-risk explanations.
            </p>
            <a className="rv-final-button" href="/workspace">
              Enter workspace <ArrowUpRight size={19} />
            </a>
          </div>
        </section>
      </main>

      <footer className="rv-footer">
        <div className="rv-container">
          <a href="#top" className="rv-brand">
            <span><Shield size={20} /></span>
            VYRA<em>.</em>
          </a>
          <p>Healthcare Fraud Intelligence</p>
          <small>
            AI Based Health Insurance Claim Fraud Detection and Risk
            Assessment System
          </small>
        </div>
      </footer>
    </div>
  )
}
