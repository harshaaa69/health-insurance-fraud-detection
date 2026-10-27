
import { useEffect, useRef, useState } from "react"
import {
  Activity,
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  CheckCircle2,
  ChevronDown,
  Database,
  Fingerprint,
  GitCompareArrows,
  Layers,
  Menu,
  Shield,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from "lucide-react"

type MetricKey = "f1" | "recall" | "prAuc"
type SplitKey = "original" | "alternative"

type Experiment = {
  name: string
  f1: number
  recall: number
  prAuc: number
}

const experiments: Record<SplitKey, Experiment[]> = {
  original: [
    { name: "Logistic Regression", f1: 0.6092, recall: 0.5248, prAuc: 0.6238 },
    { name: "Random Forest", f1: 0.6145, recall: 0.5446, prAuc: 0.7065 },
    { name: "XGBoost", f1: 0.625, recall: 0.5941, prAuc: 0.69 },
    { name: "LightGBM", f1: 0.6264, recall: 0.5644, prAuc: 0.733 },
    { name: "CatBoost", f1: 0.6409, recall: 0.5743, prAuc: 0.7402 },
    { name: "Random Forest Balanced", f1: 0.632, recall: 0.7228, prAuc: 0.6945 },
    { name: "CatBoost Balanced", f1: 0.6045, recall: 0.802, prAuc: 0.7316 },
    { name: "XGBoost SMOTE", f1: 0.6348, recall: 0.7228, prAuc: 0.6959 },
    { name: "LightGBM SMOTE", f1: 0.6301, recall: 0.6832, prAuc: 0.7301 },
    { name: "CatBoost SMOTE", f1: 0.618, recall: 0.7129, prAuc: 0.7351 },
    { name: "Final Tuned CatBoost", f1: 0.6279, recall: 0.802, prAuc: 0.7336 },
  ],
  alternative: [
    { name: "Logistic Regression", f1: 0.5918, recall: 0.5197, prAuc: 0.5464 },
    { name: "Random Forest", f1: 0.5725, recall: 0.5197, prAuc: 0.6676 },
    { name: "XGBoost", f1: 0.539, recall: 0.5, prAuc: 0.6344 },
    { name: "LightGBM", f1: 0.5387, recall: 0.4803, prAuc: 0.6459 },
    { name: "CatBoost", f1: 0.5694, recall: 0.5263, prAuc: 0.6636 },
    { name: "Random Forest Balanced", f1: 0.6118, recall: 0.6842, prAuc: 0.63 },
    { name: "CatBoost Balanced", f1: 0.5662, recall: 0.7171, prAuc: 0.6559 },
    { name: "XGBoost SMOTE", f1: 0.5538, recall: 0.5921, prAuc: 0.6141 },
    { name: "LightGBM SMOTE", f1: 0.5854, recall: 0.6316, prAuc: 0.6478 },
    { name: "CatBoost SMOTE", f1: 0.5714, recall: 0.6447, prAuc: 0.6273 },
    { name: "Final Tuned CatBoost", f1: 0.5737, recall: 0.7171, prAuc: 0.6819 },
  ],
}

const finalMetrics = [
  { label: "Accuracy", value: "91.13%", description: "Correct classifications" },
  { label: "Precision", value: "51.59%", description: "Precision on fraud class" },
  { label: "Fraud recall", value: "80.20%", description: "Identified labelled fraud providers" },
  { label: "F1 score", value: "62.79%", description: "Precision-recall balance" },
  { label: "ROC-AUC", value: "95.68%", description: "Overall class discrimination" },
  { label: "PR-AUC", value: "73.36%", description: "Precision-recall area" },
]

const capabilities = [
  {
    number: "01",
    icon: ShieldCheck,
    name: "Provider risk assessment",
    detail: "Identify unusual provider-level patterns through supervised machine learning.",
    className: "vy-capability-large",
  },
  {
    number: "02",
    icon: BrainCircuit,
    name: "Explainable predictions",
    detail: "Understand feature contributions with SHAP.",
    className: "",
  },
  {
    number: "03",
    icon: Database,
    name: "Assessment history",
    detail: "Persist predictions and explanations in PostgreSQL.",
    className: "",
  },
  {
    number: "04",
    icon: Layers,
    name: "48 engineered features",
    detail: "Turn provider reimbursement and claim activity into model-ready signals.",
    className: "",
  },
  {
    number: "05",
    icon: Activity,
    name: "Risk prioritization",
    detail: "Translate a model score into review categories, not fraud verdicts.",
    className: "vy-capability-large",
  },
]

function useReveal() {
  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>(".vy-reveal")

    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("vy-visible"))
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("vy-visible")
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.1, rootMargin: "0px 0px -35px 0px" }
    )

    elements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [])
}

function ResearchVisual() {
  return (
    <div className="vy-visual" aria-label="Decorative model intelligence illustration">
      <div className="vy-visual-grid" />
      <div className="vy-visual-circle vy-circle-one" />
      <div className="vy-visual-circle vy-circle-two" />
      <div className="vy-visual-circle vy-circle-three" />

      <div className="vy-floating-tag vy-floating-top">
        <span className="vy-tag-icon"><Activity size={16} /></span>
        <span>
          <small>ANALYSIS ENGINE</small>
          <strong>Model active</strong>
        </span>
        <span className="vy-online-dot" />
      </div>

      <div className="vy-core">
        <div className="vy-core-inside">
          <Fingerprint size={77} strokeWidth={1.1} />
        </div>
        <span className="vy-core-dot vy-core-dot-a" />
        <span className="vy-core-dot vy-core-dot-b" />
        <span className="vy-core-dot vy-core-dot-c" />
      </div>

      <div className="vy-floating-tag vy-floating-bottom">
        <div className="vy-floating-chart">
          {[22, 48, 38, 74, 57, 91, 67].map((value, index) => (
            <span key={index} style={{ height: `${value}%` }} />
          ))}
        </div>
        <span>
          <small>MODEL ROC-AUC</small>
          <strong>0.9568</strong>
        </span>
      </div>

      <div className="vy-visual-bottom-label">
        <span>PROVIDER SIGNAL ANALYSIS</span>
        <span>48 / 48 FEATURES</span>
      </div>
    </div>
  )
}

function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [metric, setMetric] = useState<MetricKey>("f1")
  const [split, setSplit] = useState<SplitKey>("original")
  const [showAll, setShowAll] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const resultsRef = useRef<HTMLElement>(null)

  useReveal()

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 30)
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [])

  const selectedModels = experiments[split]
    .slice()
    .sort((a, b) => b[metric] - a[metric])

  const displayedModels = showAll
    ? selectedModels
    : selectedModels.slice(0, 6)

  const metricName = {
    f1: "F1 score",
    recall: "Fraud recall",
    prAuc: "PR-AUC",
  }[metric]

  const goToResults = () => {
    resultsRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  return (
    <div className="vy-site">
      <header className={`vy-header ${scrolled ? "vy-header-scrolled" : ""}`}>
        <a href="#top" className="vy-brand" aria-label="VYRA home">
          <span className="vy-brand-symbol"><Shield size={21} /></span>
          <span>VYRA<span className="vy-brand-period">.</span></span>
        </a>

        <nav className={`vy-nav ${menuOpen ? "vy-nav-open" : ""}`}>
          <a href="#research" onClick={() => setMenuOpen(false)}>Research</a>
          <a href="#models" onClick={() => setMenuOpen(false)}>Models</a>
          <a href="#capabilities" onClick={() => setMenuOpen(false)}>Capabilities</a>
          <a href="#approach" onClick={() => setMenuOpen(false)}>Methodology</a>
        </nav>

        <div className="vy-header-actions">
          <a href="/workspace" className="vy-header-cta">
            Open workspace <ArrowUpRight size={16} />
          </a>
          <button
            className="vy-menu-button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </header>

      <main id="top">
        <section className="vy-hero">
          <div className="vy-hero-glow" />
          <div className="vy-hero-inner">
            <div className="vy-hero-content">
              <div className="vy-overline">
                <span className="vy-overline-dot" />
                HEALTHCARE FRAUD INTELLIGENCE
                <ArrowUpRight size={13} />
              </div>

              <h1>
                Beyond data.
                <br />
                <span>Into clarity.</span>
              </h1>

              <p>
                Detect potential healthcare provider fraud, understand the
                factors behind each prediction, and turn complex data into
                actionable risk intelligence.
              </p>

              <div className="vy-hero-buttons">
                <a href="/workspace" className="vy-button vy-button-primary">
                  Launch workspace <ArrowUpRight size={18} />
                </a>
                <button
                  className="vy-button vy-button-outline"
                  onClick={goToResults}
                >
                  Explore the research <ArrowDown size={17} />
                </button>
              </div>

              <div className="vy-hero-proof">
                <span><CheckCircle2 size={15} /> Explainable AI</span>
                <span><CheckCircle2 size={15} /> Provider-level analysis</span>
                <span><CheckCircle2 size={15} /> Research-backed</span>
              </div>
            </div>

            <ResearchVisual />
          </div>

          <div className="vy-hero-foot">
            <span>RESEARCH PROJECT / 2026</span>
            <span>BUILT FOR INTERPRETABLE RISK ANALYSIS</span>
            <a href="#research">SCROLL TO EXPLORE <ArrowDown size={14} /></a>
          </div>
        </section>

        <section className="vy-proof-strip">
          <div className="vy-container vy-proof-inner">
            <span className="vy-proof-intro">
              GROUNDED IN REAL EXPERIMENTAL RESULTS
            </span>
            <div><ShieldCheck size={16} /> Tuned CatBoost</div>
            <div><BrainCircuit size={16} /> SHAP explainability</div>
            <div><Database size={16} /> PostgreSQL</div>
            <div><Zap size={16} /> FastAPI</div>
          </div>
        </section>

        <section className="vy-section vy-research" id="research">
          <div className="vy-container">
            <div className="vy-section-header vy-reveal">
              <div>
                <span className="vy-section-kicker">
                  01 / THE RESEARCH
                </span>
                <h2>Built on evidence.<br /><em>Not assumptions.</em></h2>
              </div>
              <p>
                From dataset preparation to model selection, each stage
                was evaluated using measurable outcomes and explainable
                machine learning techniques.
              </p>
            </div>

            <div className="vy-research-grid">
              <div className="vy-research-primary vy-reveal">
                <div className="vy-card-top">
                  <span>RESEARCH DATASET</span>
                  <Database size={21} />
                </div>
                <div className="vy-big-number">
                  5,410<span className="vy-number-dot">.</span>
                </div>
                <h3>Healthcare providers</h3>
                <p>
                  Provider-level dataset constructed from beneficiary,
                  inpatient, outpatient and provider-label records.
                </p>

                <div className="vy-dataset-track">
                  <div className="vy-dataset-normal" />
                  <div className="vy-dataset-fraud" />
                </div>
                <div className="vy-dataset-legend">
                  <span><i className="vy-legend-normal" /> 4,904 non-fraud</span>
                  <span><i className="vy-legend-fraud" /> 506 labelled fraud</span>
                </div>
              </div>

              <div className="vy-research-small vy-reveal">
                <span className="vy-card-index">02 / FEATURES</span>
                <Layers size={29} />
                <strong>48</strong>
                <h3>Engineered model inputs</h3>
                <p>Provider behaviour summarized into machine-readable signals.</p>
              </div>

              <div className="vy-research-small vy-reveal">
                <span className="vy-card-index">03 / EXPERIMENTS</span>
                <GitCompareArrows size={29} />
                <strong>14</strong>
                <h3>Evaluated configurations</h3>
                <p>Baseline, imbalance-aware and tuned model comparisons.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="vy-section vy-performance">
          <div className="vy-container">
            <div className="vy-section-header vy-reveal">
              <div>
                <span className="vy-section-kicker">
                  02 / MODEL PERFORMANCE
                </span>
                <h2>The numbers<br /><em>behind the model.</em></h2>
              </div>
              <p>
                Held-out test results for the selected Tuned CatBoost
                using the original 64:16:20 train-validation-test protocol
                and a 0.22 classification threshold.
              </p>
            </div>

            <div className="vy-metric-grid">
              {finalMetrics.map((item, index) => (
                <div
                  className="vy-metric-card vy-reveal"
                  key={item.label}
                  style={{ transitionDelay: `${index * 50}ms` }}
                >
                  <span className="vy-metric-label">
                    <span className="vy-metric-index">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {item.label}
                  </span>
                  <strong>{item.value}</strong>
                  <div className="vy-metric-rule" />
                  <small>{item.description}</small>
                </div>
              ))}
            </div>

            <div className="vy-performance-note vy-reveal">
              <ShieldCheck size={19} />
              <p>
                These are evaluation metrics, not guarantees of performance
                on new healthcare data. A positive prediction identifies
                a provider for review and does not establish fraud.
              </p>
            </div>
          </div>
        </section>

        <section className="vy-section vy-models" id="models" ref={resultsRef}>
          <div className="vy-container">
            <div className="vy-section-header vy-reveal">
              <div>
                <span className="vy-section-kicker">
                  03 / MODEL LABORATORY
                </span>
                <h2>Every experiment.<br /><em>One clear view.</em></h2>
              </div>
              <p>
                Explore the results of the different model families,
                imbalance strategies and evaluation splits used during
                development.
              </p>
            </div>

            <div className="vy-lab-panel vy-reveal">
              <div className="vy-lab-top">
                <div>
                  <span className="vy-panel-kicker">INTERACTIVE RESULTS</span>
                  <h3>Model comparison</h3>
                </div>
                <div className="vy-lab-controls">
                  <label className="vy-select-wrap">
                    <span>Metric</span>
                    <select
                      value={metric}
                      onChange={(event) =>
                        setMetric(event.target.value as MetricKey)
                      }
                    >
                      <option value="f1">F1 score</option>
                      <option value="recall">Fraud recall</option>
                      <option value="prAuc">PR-AUC</option>
                    </select>
                    <ChevronDown size={16} />
                  </label>
                </div>
              </div>

              <div className="vy-split-tabs" role="group" aria-label="Dataset split">
                <button
                  className={split === "original" ? "vy-tab-active" : ""}
                  onClick={() => setSplit("original")}
                >
                  Original 64:16:20
                </button>
                <button
                  className={split === "alternative" ? "vy-tab-active" : ""}
                  onClick={() => setSplit("alternative")}
                >
                  Comparison 70:30
                </button>
              </div>

              <div className="vy-chart-heading">
                <span>MODEL CONFIGURATION</span>
                <span>{metricName.toUpperCase()}</span>
              </div>

              <div className="vy-chart-list">
                {displayedModels.map((item, index) => (
                  <div className="vy-chart-row" key={`${split}-${metric}-${item.name}`}>
                    <div className="vy-chart-row-label">
                      <span>{String(index + 1).padStart(2, "0")}</span>
                      <strong>{item.name}</strong>
                      {item.name === "Final Tuned CatBoost" && (
                        <i>SELECTED</i>
                      )}
                    </div>
                    <div className="vy-chart-row-track">
                      <div
                        className={
                          item.name === "Final Tuned CatBoost"
                            ? "vy-chart-bar vy-chart-bar-selected"
                            : "vy-chart-bar"
                        }
                        style={{ width: `${item[metric] * 100}%` }}
                      />
                    </div>
                    <strong className="vy-chart-value">
                      {(item[metric] * 100).toFixed(2)}%
                    </strong>
                  </div>
                ))}
              </div>

              <button
                className="vy-show-more"
                onClick={() => setShowAll(!showAll)}
              >
                {showAll ? "Show fewer models" : "Show more models"}
                <ArrowRight size={16} />
              </button>

              <div className="vy-lab-foot">
                <span>Results from saved model experiments</span>
                <span>
                  {split === "original"
                    ? "Original held-out test"
                    : "70:30 split comparison"}
                </span>
              </div>
            </div>

            <p className="vy-lab-disclaimer">
              Displayed values are from the recorded experiments. Different
              splits use different test samples, so performance differences
              do not prove that a particular split is universally better.
            </p>
          </div>
        </section>

        <section className="vy-section vy-method" id="approach">
          <div className="vy-container">
            <div className="vy-method-layout">
              <div className="vy-reveal">
                <span className="vy-section-kicker">
                  04 / THE METHODOLOGY
                </span>
                <h2>From raw claims<br />to <em>reasoned risk.</em></h2>
                <p>
                  The research pipeline combines structured healthcare
                  claims, engineered provider-level features, machine
                  learning and explainable predictions.
                </p>
                <a href="/workspace" className="vy-inline-link">
                  Explore the workspace <ArrowUpRight size={18} />
                </a>
              </div>

              <div className="vy-method-steps vy-reveal">
                {[
                  {
                    number: "01",
                    title: "Integrate",
                    detail: "Bring together beneficiary, inpatient and outpatient records."
                  },
                  {
                    number: "02",
                    title: "Engineer",
                    detail: "Construct behavioural features for each healthcare provider."
                  },
                  {
                    number: "03",
                    title: "Predict",
                    detail: "Estimate model-based fraud risk using Tuned CatBoost."
                  },
                  {
                    number: "04",
                    title: "Explain",
                    detail: "Use SHAP to examine factors influencing each prediction."
                  },
                ].map((step) => (
                  <div className="vy-method-step" key={step.number}>
                    <span>{step.number}</span>
                    <div>
                      <h3>{step.title}</h3>
                      <p>{step.detail}</p>
                    </div>
                    <ArrowUpRight size={18} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="vy-section vy-capabilities" id="capabilities">
          <div className="vy-container">
            <div className="vy-section-header vy-reveal">
              <div>
                <span className="vy-section-kicker">
                  05 / THE PLATFORM
                </span>
                <h2>Research intelligence.<br /><em>Built for use.</em></h2>
              </div>
              <p>
                A research-focused application connecting model
                predictions, explanations and saved assessment records.
              </p>
            </div>

            <div className="vy-capability-grid">
              {capabilities.map((capability) => {
                const Icon = capability.icon

                return (
                  <div
                    key={capability.number}
                    className={`vy-capability-card vy-reveal ${capability.className}`}
                  >
                    <div className="vy-capability-top">
                      <span>{capability.number} / CAPABILITY</span>
                      <Icon size={27} strokeWidth={1.6} />
                    </div>
                    <div>
                      <h3>{capability.name}</h3>
                      <p>{capability.detail}</p>
                    </div>
                    <ArrowUpRight className="vy-capability-arrow" size={20} />
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        <section className="vy-final-cta">
          <div className="vy-container vy-cta-content vy-reveal">
            <span className="vy-cta-eyebrow">
              <Sparkles size={17} /> YOUR ANALYSIS STARTS HERE
            </span>
            <h2>Ready to see<br /><em>what the data reveals?</em></h2>
            <p>
              Enter the intelligence workspace to explore provider
              assessments, risk categories and model explanations.
            </p>
            <a href="/workspace" className="vy-button vy-button-light">
              Enter workspace <ArrowUpRight size={18} />
            </a>
          </div>
          <div className="vy-cta-orbit" />
        </section>
      </main>

      <footer className="vy-footer">
        <div className="vy-container vy-footer-inner">
          <div>
            <a href="#top" className="vy-brand vy-brand-footer">
              <span className="vy-brand-symbol"><Shield size={21} /></span>
              <span>VYRA<span className="vy-brand-period">.</span></span>
            </a>
            <p>Healthcare Fraud Intelligence</p>
          </div>
          <div className="vy-footer-links">
            <a href="#research">Research</a>
            <a href="#models">Models</a>
            <a href="#capabilities">Capabilities</a>
            <a href="/workspace">Workspace <ArrowUpRight size={13} /></a>
          </div>
          <span className="vy-footer-note">
            AI Based Health Insurance Claim Fraud Detection and Risk
            Assessment System
          </span>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage
