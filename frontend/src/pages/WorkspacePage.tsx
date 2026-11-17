
import { useCallback, useEffect, useMemo, useState } from "react"
import {
  Activity,
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BrainCircuit,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Database,
  Fingerprint,
  FileSearch,
  Filter,
  LayoutDashboard,
  Menu,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  TrendingUp,
  X,
} from "lucide-react"
import "../styles/workspace-v2.css"

type View = "overview" | "assessments" | "model"

type FeatureContribution = {
  feature: string
  shap_value: number
}

type Assessment = {
  id: string
  provider_id: string
  model_score: number
  risk_score: number
  risk_category: string
  predicted_label: number
  created_at: string
  explanation?: {
    method?: string
    top_features?: FeatureContribution[]
  } | null
}

type HealthResponse = {
  status: string
  model_loaded: boolean
  model_type: string
  feature_count: number
  classification_threshold: number
}

type ModelInfo = {
  model_name: string
  input_level: string
  feature_count: number
  feature_columns: string[]
  classification_threshold: number
  requires_preprocessed_features: boolean
}

const navigation = [
  { id: "overview" as View, name: "Overview", icon: LayoutDashboard },
  { id: "assessments" as View, name: "Assessments", icon: FileSearch },
  { id: "model" as View, name: "Model intelligence", icon: BrainCircuit },
]

const metrics = [
  { name: "Accuracy", value: 91.13 },
  { name: "Precision", value: 51.59 },
  { name: "Fraud recall", value: 80.2 },
  { name: "F1 score", value: 62.79 },
  { name: "ROC-AUC", value: 95.68 },
  { name: "PR-AUC", value: 73.36 },
]

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url)

  if (!response.ok) {
    throw new Error(`${url} returned HTTP ${response.status}`)
  }

  return response.json() as Promise<T>
}

function formatDate(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  })
}

function formatFeature(value: string) {
  return value
    .replace(/_/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\s+/g, " ")
    .trim()
}

function riskClass(value: string) {
  const category = value.toLowerCase()

  if (category === "high") return "high"
  if (category === "medium") return "medium"
  return "low"
}

function RiskBadge({ category }: { category: string }) {
  return (
    <span className={`vw-risk-badge vw-risk-${riskClass(category)}`}>
      <i />
      {category} risk
    </span>
  )
}

function AssessmentTable({
  assessments,
  onSelect,
}: {
  assessments: Assessment[]
  onSelect: (assessment: Assessment) => void
}) {
  if (assessments.length === 0) {
    return (
      <div className="vw-empty">
        <FileSearch size={29} />
        <strong>No assessments to display</strong>
        <p>
          Submit a provider assessment or adjust your current filters.
        </p>
        <a href="/workspace/new-assessment">
          New assessment <ArrowUpRight size={15} />
        </a>
      </div>
    )
  }

  return (
    <div className="vw-table-wrap">
      <table className="vw-table">
        <thead>
          <tr>
            <th>PROVIDER</th>
            <th>RISK SCORE</th>
            <th>CLASSIFICATION</th>
            <th>ASSESSED ON</th>
            <th>DETAILS</th>
          </tr>
        </thead>
        <tbody>
          {assessments.map((assessment) => (
            <tr key={assessment.id}>
              <td>
                <div className="vw-provider-cell">
                  <span className="vw-provider-icon">
                    <Fingerprint size={19} />
                  </span>
                  <span>
                    <strong>{assessment.provider_id}</strong>
                    <small>{assessment.id.slice(0, 8)}</small>
                  </span>
                </div>
              </td>
              <td>
                <div className="vw-score-cell">
                  <strong>{assessment.risk_score.toFixed(1)}</strong>
                  <small>/ 100</small>
                </div>
              </td>
              <td>
                <RiskBadge category={assessment.risk_category} />
              </td>
              <td className="vw-table-date">
                {formatDate(assessment.created_at)}
              </td>
              <td>
                <button
                  type="button"
                  className="vw-table-open"
                  aria-label={`View assessment for ${assessment.provider_id}`}
                  onClick={() => onSelect(assessment)}
                >
                  <ArrowUpRight size={17} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function ExplanationChart({
  contributions,
}: {
  contributions: FeatureContribution[]
}) {
  const [showAll, setShowAll] = useState(false)

  const sorted = useMemo(
    () =>
      [...contributions]
        .filter(
          (item) =>
            typeof item.feature === "string" &&
            Number.isFinite(item.shap_value)
        )
        .sort(
          (a, b) =>
            Math.abs(b.shap_value) - Math.abs(a.shap_value)
        ),
    [contributions]
  )

  const maximum = Math.max(
    0,
    ...sorted.map((item) => Math.abs(item.shap_value))
  )

  if (sorted.length === 0) {
    return (
      <p className="vw-explanation-empty">
        No saved SHAP contributions are available for this assessment.
      </p>
    )
  }

  return (
    <div className="vw-shap">
      <div className="vw-shap-legend">
        <span>
          <i className="vw-legend-down" /> Decreases fraud score
        </span>
        <span>
          <i className="vw-legend-up" /> Increases fraud score
        </span>
      </div>

      {(showAll ? sorted : sorted.slice(0, 8)).map((item) => {
        const positive = item.shap_value > 0
        const percent =
          maximum > 0
            ? (Math.abs(item.shap_value) / maximum) * 100
            : 0

        return (
          <div className="vw-shap-item" key={item.feature}>
            <div className="vw-shap-label">
              <span title={item.feature}>
                {formatFeature(item.feature)}
              </span>
              <strong
                className={positive ? "vw-shap-up" : "vw-shap-down"}
              >
                {item.shap_value > 0 ? "+" : ""}
                {item.shap_value.toFixed(4)}
              </strong>
            </div>

            <div className="vw-shap-track">
              <div className="vw-shap-half vw-shap-left">
                {!positive && item.shap_value !== 0 && (
                  <span style={{ width: `${percent}%` }} />
                )}
              </div>
              <div className="vw-shap-half vw-shap-right">
                {positive && (
                  <span style={{ width: `${percent}%` }} />
                )}
              </div>
            </div>
          </div>
        )
      })}

      {sorted.length > 8 && (
        <button
          type="button"
          className="vw-shap-toggle"
          onClick={() => setShowAll((previous) => !previous)}
        >
          {showAll
            ? "Show fewer features"
            : "Show all feature contributions"}
          <ChevronRight size={15} />
        </button>
      )}
    </div>
  )
}

export default function WorkspacePage() {
  const [view, setView] = useState<View>("overview")
  const [mobileMenu, setMobileMenu] = useState(false)
  const [health, setHealth] = useState<HealthResponse | null>(null)
  const [modelInfo, setModelInfo] = useState<ModelInfo | null>(null)
  const [assessments, setAssessments] = useState<Assessment[]>([])
  const [selected, setSelected] = useState<Assessment | null>(null)
  const [search, setSearch] = useState("")
  const [riskFilter, setRiskFilter] = useState("all")
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadData = useCallback(() => {
    return Promise.all([
      fetchJson<HealthResponse>("/api/health"),
      fetchJson<ModelInfo>("/api/model-info"),
      fetchJson<{ assessments: Assessment[] }>(
        "/api/assessments?limit=100"
      ),
    ])
      .then(([healthData, modelData, historyData]) => {
        setError(null)
        setHealth(healthData)
        setModelInfo(modelData)
        setAssessments(historyData.assessments)
      })
      .catch((cause: unknown) => {
        setError(
          cause instanceof Error
            ? cause.message
            : "Unable to retrieve live assessment data."
        )
      })
      .finally(() => {
        setLoading(false)
        setRefreshing(false)
      })
  }, [])

  useEffect(() => {
    void loadData()
  }, [loadData])

  useEffect(() => {
    document.body.style.overflow =
      selected || mobileMenu ? "hidden" : ""

    return () => {
      document.body.style.overflow = ""
    }
  }, [selected, mobileMenu])

  const counts = useMemo(() => {
    return assessments.reduce(
      (result, item) => {
        const category = item.risk_category.toLowerCase()
        if (category === "high") result.high++
        if (category === "medium") result.medium++
        if (category === "low") result.low++
        return result
      },
      { high: 0, medium: 0, low: 0 }
    )
  }, [assessments])

  const averageRisk = assessments.length
    ? assessments.reduce(
        (total, item) => total + item.risk_score,
        0
      ) / assessments.length
    : 0

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()

    return assessments.filter((assessment) => {
      const matchesSearch =
        assessment.provider_id.toLowerCase().includes(query) ||
        assessment.id.toLowerCase().includes(query)

      const matchesRisk =
        riskFilter === "all" ||
        assessment.risk_category.toLowerCase() === riskFilter

      return matchesSearch && matchesRisk
    })
  }, [assessments, search, riskFilter])

  const connected = health?.model_loaded === true

  function changeView(next: View) {
    setView(next)
    setMobileMenu(false)
    setSelected(null)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  function refresh() {
    if (refreshing) return

    setRefreshing(true)
    void loadData()
  }

  const pageName =
    navigation.find((item) => item.id === view)?.name ?? "Overview"

  return (
    <div className="vw-app">
      <aside
        className={`vw-sidebar ${
          mobileMenu ? "vw-sidebar-open" : ""
        }`}
      >
        <a className="vw-sidebar-brand" href="/">
          <span className="vw-brand-mark">
            <ShieldCheck size={24} strokeWidth={1.8} />
          </span>
          <span className="vw-brand-copy">
            <strong>VYRA</strong>
            <small>HEALTHCARE INTELLIGENCE</small>
          </span>
        </a>

        <div className="vw-sidebar-divider" />

        <div className="vw-navigation-label">
          <span>YOUR WORKSPACE</span>
          <span>01</span>
        </div>

        <nav
          className="vw-navigation"
          aria-label="Workspace navigation"
        >
          {navigation.map(({ id, name, icon: Icon }) => (
            <button
              type="button"
              key={id}
              className={`vw-nav-item ${
                view === id ? "vw-nav-active" : ""
              }`}
              onClick={() => changeView(id)}
            >
              <Icon size={19} strokeWidth={1.8} />
              <span>{name}</span>
              {view === id && (
                <span className="vw-nav-marker" />
              )}
            </button>
          ))}
        </nav>

        <div className="vw-sidebar-section-label">
          ACTIONS
        </div>

        <a
          href="/workspace/new-assessment"
          className="vw-sidebar-new"
        >
          <Plus size={18} />
          New assessment
          <ArrowUpRight size={16} />
        </a>

        <div className="vw-sidebar-spacer" />

        <div className="vw-system-panel">
          <div className="vw-system-head">
            <span className="vw-system-icon">
              <Activity size={17} />
            </span>
            <span
              className={`vw-connection-dot ${
                connected ? "vw-online" : ""
              }`}
            />
          </div>

          <strong>Intelligence engine</strong>
          <p>
            {connected
              ? "The fraud detection model is available."
              : "Start FastAPI and PostgreSQL to connect."}
          </p>

          <div className="vw-system-foot">
            <span
              className={`vw-connection-dot ${
                connected ? "vw-online" : ""
              }`}
            />
            {connected
              ? "System operational"
              : "Connection required"}
          </div>
        </div>

        <a href="/" className="vw-sidebar-home">
          <ArrowLeft size={17} />
          Back to website
          <ArrowUpRight size={14} />
        </a>

        <div className="vw-sidebar-version">
          VYRA / RESEARCH PLATFORM <span>V2.0</span>
        </div>
      </aside>

      {mobileMenu && (
        <button
          className="vw-mobile-backdrop"
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <div className="vw-main-area">
        <header className="vw-topbar">
          <div className="vw-breadcrumb">
            <button
              type="button"
              className="vw-mobile-toggle"
              onClick={() => setMobileMenu(true)}
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>
            <span>Workspace</span>
            <ChevronRight size={15} />
            <strong>{pageName}</strong>
          </div>

          <div className="vw-topbar-actions">
            <span className="vw-topbar-status">
              <i className={connected ? "vw-online" : ""} />
              {connected ? "Engine online" : "Offline"}
            </span>

            <button
              className="vw-refresh-button"
              type="button"
              onClick={refresh}
              disabled={refreshing}
              title="Refresh data"
              aria-label="Refresh data"
            >
              <RefreshCw
                size={17}
                className={refreshing ? "vw-spin" : ""}
              />
            </button>

            <span className="vw-profile">V</span>
          </div>
        </header>

        <main className="vw-content">
          {error && (
            <div className="vw-error-banner" role="alert">
              <ShieldAlert size={19} />
              <p>
                Backend connection failed: {error}. Verify
                FastAPI on port 8000 and PostgreSQL on port 5433.
              </p>
              <button type="button" onClick={refresh}>
                Retry
              </button>
            </div>
          )}

          {view === "overview" && (
            <>
              <div className="vw-page-heading">
                <div>
                  <span className="vw-eyebrow">
                    WORKSPACE / INTELLIGENCE OVERVIEW
                  </span>
                  <h1>Clarity in every assessment.</h1>
                  <p>
                    Explore provider risk signals, assessment
                    trends and model intelligence from one
                    workspace.
                  </p>
                </div>

                <a
                  href="/workspace/new-assessment"
                  className="vw-primary-action"
                >
                  <Plus size={18} />
                  Assess provider
                  <ArrowUpRight size={17} />
                </a>
              </div>

              <section className="vw-feature-banner">
                <div className="vw-banner-copy">
                  <span className="vw-banner-label">
                    <i />
                    HEALTHCARE FRAUD INTELLIGENCE
                  </span>

                  <h2>
                    Make sense of
                    <br />
                    <em>complex signals.</em>
                  </h2>

                  <p>
                    Assess provider-level fraud risk using Tuned
                    CatBoost, then examine the feature
                    contributions behind the model's decision.
                  </p>

                  <button
                    type="button"
                    onClick={() => changeView("model")}
                    className="vw-banner-link"
                  >
                    Explore model intelligence
                    <ArrowUpRight size={17} />
                  </button>
                </div>

                <div
                  className="vw-banner-art"
                  aria-hidden="true"
                >
                  <div className="vw-orbit vw-orbit-one" />
                  <div className="vw-orbit vw-orbit-two" />
                  <div className="vw-orbit vw-orbit-three" />
                  <div className="vw-banner-core">
                    <Fingerprint
                      size={75}
                      strokeWidth={1.1}
                    />
                  </div>
                  <span className="vw-orbit-point vw-orbit-point-one" />
                  <span className="vw-orbit-point vw-orbit-point-two" />
                </div>
              </section>

              <section className="vw-stats">
                <article className="vw-stat-card">
                  <span>
                    Total assessments
                    <Database size={19} />
                  </span>
                  <strong>{assessments.length}</strong>
                  <p>Most recent 100 stored records</p>
                  <div className="vw-stat-bottom">
                    <ArrowUpRight size={15} /> LIVE DATA
                  </div>
                </article>

                <article className="vw-stat-card">
                  <span>
                    High-risk providers
                    <ShieldAlert size={19} />
                  </span>
                  <strong>{counts.high}</strong>
                  <p>Flagged for additional review</p>
                  <div className="vw-stat-bottom">
                    <TrendingUp size={15} />
                    PRIORITY REVIEW
                  </div>
                </article>

                <article className="vw-stat-card">
                  <span>
                    Average risk score
                    <Activity size={19} />
                  </span>
                  <strong>
                    {averageRisk.toFixed(1)}
                    <small>/100</small>
                  </strong>
                  <p>Across loaded assessments</p>
                  <div className="vw-stat-bottom">
                    <BarChart3 size={15} /> MODEL-DERIVED
                  </div>
                </article>

                <article className="vw-stat-card vw-stat-dark">
                  <span>
                    Model features
                    <SlidersHorizontal size={19} />
                  </span>
                  <strong>
                    {modelInfo?.feature_count ?? "—"}
                  </strong>
                  <p>Engineered provider signals</p>
                  <div className="vw-stat-bottom">
                    <CheckCircle2 size={15} />
                    {connected
                      ? "MODEL READY"
                      : "MODEL OFFLINE"}
                  </div>
                </article>
              </section>

              <section className="vw-overview-grid">
                <article className="vw-panel">
                  <div className="vw-panel-heading">
                    <div>
                      <span className="vw-panel-kicker">
                        LIVE ASSESSMENTS
                      </span>
                      <h3>Risk distribution</h3>
                      <p>
                        Breakdown of stored provider assessments
                      </p>
                    </div>
                    <BarChart3 size={19} />
                  </div>

                  <div className="vw-distribution">
                    {[
                      {
                        label: "High risk",
                        count: counts.high,
                        kind: "high",
                      },
                      {
                        label: "Medium risk",
                        count: counts.medium,
                        kind: "medium",
                      },
                      {
                        label: "Low risk",
                        count: counts.low,
                        kind: "low",
                      },
                    ].map((item) => (
                      <div
                        key={item.kind}
                        className="vw-distribution-row"
                      >
                        <div>
                          <span>{item.label}</span>
                          <strong>{item.count}</strong>
                        </div>

                        <div className="vw-distribution-track">
                          <span
                            className={`vw-distribution-${item.kind}`}
                            style={{
                              width: assessments.length
                                ? `${
                                    (item.count /
                                      assessments.length) *
                                    100
                                  }%`
                                : "0%",
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <p className="vw-panel-note">
                    Risk categories indicate model-based
                    assessment priorities, not confirmed
                    fraudulent activity.
                  </p>
                </article>

                <article className="vw-panel vw-performance-panel">
                  <div className="vw-panel-heading">
                    <div>
                      <span className="vw-panel-kicker">
                        RESEARCH RESULTS
                      </span>
                      <h3>Selected model</h3>
                      <p>Original held-out test evaluation</p>
                    </div>
                    <BrainCircuit size={20} />
                  </div>

                  <div className="vw-feature-metric">
                    <span>ROC-AUC</span>
                    <strong>95.68%</strong>
                    <small>
                      Tuned CatBoost · 64:16:20 split
                    </small>
                  </div>

                  <div className="vw-performance-bottom">
                    <div>
                      <span>Fraud recall</span>
                      <strong>80.20%</strong>
                    </div>
                    <div>
                      <span>PR-AUC</span>
                      <strong>73.36%</strong>
                    </div>
                  </div>
                </article>
              </section>

              <section className="vw-panel vw-history-panel">
                <div className="vw-panel-heading">
                  <div>
                    <span className="vw-panel-kicker">
                      RECENT ACTIVITY
                    </span>
                    <h3>Latest provider assessments</h3>
                    <p>Records retrieved from PostgreSQL</p>
                  </div>
                  <button
                    type="button"
                    className="vw-text-action"
                    onClick={() => changeView("assessments")}
                  >
                    View all <ArrowRight size={16} />
                  </button>
                </div>

                <AssessmentTable
                  assessments={assessments.slice(0, 5)}
                  onSelect={setSelected}
                />
              </section>
            </>
          )}

          {view === "assessments" && (
            <>
              <div className="vw-page-heading">
                <div>
                  <span className="vw-eyebrow">
                    WORKSPACE / PROVIDER INTELLIGENCE
                  </span>
                  <h1>Assessment history.</h1>
                  <p>
                    Search stored assessments, review
                    classifications and inspect explainable
                    predictions.
                  </p>
                </div>
                <a
                  href="/workspace/new-assessment"
                  className="vw-primary-action"
                >
                  <Plus size={18} />
                  New assessment
                  <ArrowUpRight size={17} />
                </a>
              </div>

              <section className="vw-panel vw-assessments-panel">
                <div className="vw-panel-heading">
                  <div>
                    <span className="vw-panel-kicker">
                      PROVIDER RECORDS
                    </span>
                    <h3>All loaded assessments</h3>
                    <p>
                      Showing up to 100 recent database records
                    </p>
                  </div>
                  <span className="vw-count-pill">
                    {filtered.length} results
                  </span>
                </div>

                <div className="vw-list-toolbar">
                  <div className="vw-search">
                    <Search size={18} />
                    <input
                      value={search}
                      onChange={(event) =>
                        setSearch(event.target.value)
                      }
                      placeholder="Search by provider or assessment ID"
                      aria-label="Search assessments"
                    />
                  </div>

                  <div className="vw-filter">
                    <Filter size={16} />
                    <select
                      value={riskFilter}
                      onChange={(event) =>
                        setRiskFilter(event.target.value)
                      }
                      aria-label="Filter by risk category"
                    >
                      <option value="all">
                        All risk levels
                      </option>
                      <option value="high">High risk</option>
                      <option value="medium">
                        Medium risk
                      </option>
                      <option value="low">Low risk</option>
                    </select>
                  </div>

                  <button
                    type="button"
                    className="vw-list-refresh"
                    onClick={refresh}
                    disabled={refreshing}
                  >
                    <RefreshCw
                      size={16}
                      className={
                        refreshing ? "vw-spin" : ""
                      }
                    />
                    Refresh
                  </button>
                </div>

                <AssessmentTable
                  assessments={filtered}
                  onSelect={setSelected}
                />
              </section>
            </>
          )}

          {view === "model" && (
            <>
              <div className="vw-page-heading">
                <div>
                  <span className="vw-eyebrow">
                    WORKSPACE / MODEL INTELLIGENCE
                  </span>
                  <h1>Inside the prediction engine.</h1>
                  <p>
                    Examine our selected model, research
                    performance and the engineered features
                    used for inference.
                  </p>
                </div>
                <a
                  href="/"
                  className="vw-secondary-action"
                >
                  View research site
                  <ArrowUpRight size={17} />
                </a>
              </div>

              <section className="vw-model-banner">
                <div className="vw-model-symbol">
                  <BrainCircuit size={32} />
                </div>
                <div>
                  <span className="vw-model-eyebrow">
                    SELECTED MODEL
                  </span>
                  <h2>
                    {modelInfo?.model_name ??
                      "Tuned CatBoost"}
                  </h2>
                  <p>
                    Provider-level binary classification
                    with SHAP-based explainability.
                  </p>
                </div>
                <span
                  className={`vw-model-status ${
                    connected ? "vw-model-live" : ""
                  }`}
                >
                  <i />
                  {connected
                    ? "Operational"
                    : "Offline"}
                </span>
              </section>

              <section className="vw-model-metrics">
                {metrics.map((metric, index) => (
                  <article key={metric.name}>
                    <span>
                      {String(index + 1).padStart(2, "0")}
                      <Activity size={17} />
                    </span>
                    <h3>{metric.name}</h3>
                    <strong>
                      {metric.value.toFixed(2)}%
                    </strong>
                    <div className="vw-mini-track">
                      <span
                        style={{
                          width: `${metric.value}%`,
                        }}
                      />
                    </div>
                    <p>Held-out test set</p>
                  </article>
                ))}
              </section>

              <section className="vw-model-details">
                <article className="vw-panel">
                  <div className="vw-panel-heading">
                    <div>
                      <span className="vw-panel-kicker">
                        MODEL METADATA
                      </span>
                      <h3>Configuration</h3>
                      <p>Live values from FastAPI</p>
                    </div>
                    <SlidersHorizontal size={19} />
                  </div>

                  {[
                    [
                      "Input granularity",
                      modelInfo?.input_level ?? "—",
                    ],
                    [
                      "Model features",
                      modelInfo?.feature_count ?? "—",
                    ],
                    [
                      "Decision threshold",
                      modelInfo?.classification_threshold ??
                        "—",
                    ],
                    [
                      "Explainability",
                      "SHAP TreeExplainer",
                    ],
                    [
                      "Test-set providers",
                      "1,082",
                    ],
                  ].map(([label, value]) => (
                    <div
                      className="vw-detail-row"
                      key={label}
                    >
                      <span>{label}</span>
                      <strong>{value}</strong>
                    </div>
                  ))}
                </article>

                <article className="vw-panel">
                  <div className="vw-panel-heading">
                    <div>
                      <span className="vw-panel-kicker">
                        FEATURE SCHEMA
                      </span>
                      <h3>Engineered inputs</h3>
                      <p>
                        {modelInfo?.feature_columns.length ??
                          0}{" "}
                        model features available through
                        the API
                      </p>
                    </div>
                    <Database size={19} />
                  </div>

                  <div className="vw-feature-tags">
                    {(
                      modelInfo?.feature_columns ?? []
                    ).map((feature) => (
                      <span
                        key={feature}
                        title={feature}
                      >
                        {formatFeature(feature)}
                      </span>
                    ))}
                  </div>
                </article>
              </section>

              <section className="vw-model-note">
                <ShieldAlert size={20} />
                <p>
                  Model performance reflects the recorded
                  research evaluation. Risk scores are not
                  calibrated fraud probabilities, and a
                  positive prediction is not proof of
                  fraudulent activity.
                </p>
              </section>
            </>
          )}

          <footer className="vw-content-footer">
            <span>
              VYRA / HEALTHCARE FRAUD INTELLIGENCE
            </span>
            <span>
              Research decision-support system · 2026
            </span>
          </footer>
        </main>
      </div>

      {selected && (
        <div
          className="vw-drawer-overlay"
          onClick={() => setSelected(null)}
        >
          <aside
            className="vw-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Provider assessment details"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <div className="vw-drawer-head">
              <div>
                <span className="vw-panel-kicker">
                  PROVIDER INTELLIGENCE
                </span>
                <h2>Assessment details</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close assessment details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="vw-drawer-body">
              <div className="vw-drawer-provider">
                <span>
                  <Fingerprint size={27} />
                </span>
                <div>
                  <small>PROVIDER ID</small>
                  <h3>{selected.provider_id}</h3>
                  <p>{selected.id}</p>
                </div>
              </div>

              <div className="vw-drawer-risk">
                <span>
                  MODEL-DERIVED RISK SCORE
                </span>
                <strong>
                  {selected.risk_score.toFixed(1)}
                  <small>/100</small>
                </strong>
                <RiskBadge
                  category={selected.risk_category}
                />
              </div>

              <div className="vw-drawer-details">
                <div>
                  <Clock3 size={16} />
                  <span>Assessment date</span>
                  <strong>
                    {formatDate(selected.created_at)}
                  </strong>
                </div>
                <div>
                  <Activity size={16} />
                  <span>Model score</span>
                  <strong>
                    {selected.model_score.toFixed(6)}
                  </strong>
                </div>
                <div>
                  {selected.predicted_label === 1 ? (
                    <ArrowUpRight size={16} />
                  ) : (
                    <ArrowDownRight size={16} />
                  )}
                  <span>Classification</span>
                  <strong>
                    {selected.predicted_label === 1
                      ? "Potential fraud"
                      : "Not flagged"}
                  </strong>
                </div>
              </div>

              <div className="vw-drawer-explanation">
                <span className="vw-panel-kicker">
                  EXPLAINABLE AI
                </span>
                <h3>Feature contributions</h3>
                <p>
                  Positive SHAP values increase the
                  model's raw fraud score; negative
                  values decrease it.
                </p>

                <ExplanationChart
                  key={selected.id}
                  contributions={
                    selected.explanation?.top_features ??
                    []
                  }
                />
              </div>

              <div className="vw-drawer-warning">
                <ShieldAlert size={19} />
                <p>
                  This result supports further
                  investigation and does not establish
                  fraudulent activity.
                </p>
              </div>
            </div>
          </aside>
        </div>
      )}

      {loading && (
        <div
          className="vw-loading"
          role="status"
        >
          <RefreshCw
            size={16}
            className="vw-spin"
          />
          Connecting to the intelligence engine...
        </div>
      )}
    </div>
  )
}
