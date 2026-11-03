
import { useCallback, useEffect, useMemo, useState } from "react"
import {
  Activity,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChevronRight,
  Database,
  FileSearch,
  Fingerprint,
  LayoutDashboard,
  Menu,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from "lucide-react"
import "./index.css"

type View = "overview" | "assessments" | "model"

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
    top_features?: Array<{
      feature: string
      shap_value: number
    }>
  }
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
  { id: "overview" as View, label: "Overview", icon: LayoutDashboard },
  { id: "assessments" as View, label: "Assessments", icon: FileSearch },
  { id: "model" as View, label: "Model intelligence", icon: BarChart3 },
]

const modelMetrics = [
  { label: "Accuracy", value: "91.13%" },
  { label: "Precision", value: "51.59%" },
  { label: "Fraud recall", value: "80.20%" },
  { label: "F1 score", value: "62.79%" },
  { label: "ROC-AUC", value: "95.68%" },
  { label: "PR-AUC", value: "73.36%" },
]

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(path)

  if (!response.ok) {
    throw new Error(`API request failed (${response.status})`)
  }

  return response.json() as Promise<T>
}

function formatDate(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  })
}

function riskClass(category: string) {
  const value = category.toLowerCase()

  if (value === "high") return "risk-high"
  if (value === "medium") return "risk-medium"

  return "risk-low"
}

function App() {
  const [view, setView] = useState<View>("overview")
  const [menuOpen, setMenuOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [riskFilter, setRiskFilter] = useState("All")
  const [health, setHealth] = useState<HealthResponse | null>(null)
  const [modelInfo, setModelInfo] = useState<ModelInfo | null>(null)
  const [assessments, setAssessments] = useState<Assessment[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selected, setSelected] = useState<Assessment | null>(null)

  const loadData = useCallback(async () => {
    try {
      setError(null)

      const [healthData, modelData, historyData] = await Promise.all([
        getJson<HealthResponse>("/api/health"),
        getJson<ModelInfo>("/api/model-info"),
        getJson<{ assessments: Assessment[] }>(
          "/api/assessments?limit=100"
        ),
      ])

      setHealth(healthData)
      setModelInfo(modelData)
      setAssessments(historyData.assessments)
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to connect to the backend"
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    void loadData()
  }, [loadData])

  const counts = useMemo(() => {
    return assessments.reduce(
      (result, assessment) => {
        const category = assessment.risk_category.toLowerCase()

        if (category === "high") result.high += 1
        if (category === "medium") result.medium += 1
        if (category === "low") result.low += 1

        return result
      },
      { high: 0, medium: 0, low: 0 }
    )
  }, [assessments])

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()

    return assessments.filter((assessment) => {
      const matchesSearch =
        assessment.provider_id.toLowerCase().includes(query) ||
        assessment.id.toLowerCase().includes(query)

      const matchesRisk =
        riskFilter === "All" ||
        assessment.risk_category.toLowerCase() ===
          riskFilter.toLowerCase()

      return matchesSearch && matchesRisk
    })
  }, [assessments, search, riskFilter])

  const averageRisk = assessments.length
    ? assessments.reduce((sum, item) => sum + item.risk_score, 0) /
      assessments.length
    : 0

  const changeView = (next: View) => {
    setView(next)
    setMenuOpen(false)
    setSelected(null)
  }

  const refresh = () => {
    setRefreshing(true)
    void loadData()
  }

  const renderTable = (items: Assessment[]) => (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr>
            <th>Provider</th>
            <th>Risk score</th>
            <th>Classification</th>
            <th>Assessment date</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>
                <div className="provider-cell">
                  <span className="provider-avatar">
                    <Fingerprint size={18} />
                  </span>
                  <span>
                    <strong>{item.provider_id}</strong>
                    <small>{item.id.slice(0, 8)}</small>
                  </span>
                </div>
              </td>
              <td>
                <strong className="score-value">
                  {item.risk_score.toFixed(1)}
                </strong>
                <span className="score-total"> / 100</span>
              </td>
              <td>
                <span className={`risk-pill ${riskClass(item.risk_category)}`}>
                  <span className="risk-dot" />
                  {item.risk_category} risk
                </span>
              </td>
              <td className="date-cell">{formatDate(item.created_at)}</td>
              <td>
                <button
                  className="table-action"
                  onClick={() => setSelected(item)}
                  aria-label={`View assessment for ${item.provider_id}`}
                >
                  <ArrowRight size={17} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {items.length === 0 && (
        <div className="empty-state">
          <FileSearch size={28} />
          <strong>No assessments found</strong>
          <p>
            {search || riskFilter !== "All"
              ? "Try changing your search or risk filter."
              : "Provider assessments will appear here once submitted."}
          </p>
        </div>
      )}
    </div>
  )

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <ShieldCheck size={25} strokeWidth={2.2} />
          </div>
          <div>
            <strong>CLAIR</strong>
            <span>Fraud Intelligence</span>
          </div>
          <button
            className="mobile-close"
            onClick={() => setMenuOpen(false)}
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <nav className="navigation">
          {navigation.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`nav-item ${view === id ? "nav-active" : ""}`}
              onClick={() => changeView(id)}
            >
              <Icon size={19} strokeWidth={1.8} />
              <span>{label}</span>
              {view === id && <span className="nav-indicator" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="system-card">
            <span className="system-icon">
              <Activity size={18} />
            </span>
            <strong>System status</strong>
            <p>
              {health?.model_loaded
                ? "Prediction engine is operational."
                : "Awaiting backend connection."}
            </p>
            <div className="system-status">
              <span className={health ? "status-light" : "status-light offline"} />
              {health ? "Model online" : "Not connected"}
            </div>
          </div>
          <div className="sidebar-footer">
            Provider-level fraud detection
            <span>Research application · v1.0</span>
          </div>
        </div>
      </aside>

      {menuOpen && (
        <button
          className="mobile-overlay"
          onClick={() => setMenuOpen(false)}
          aria-label="Close menu"
        />
      )}

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="menu-trigger"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>
            <span className="breadcrumb">Workspace</span>
            <ChevronRight size={15} className="breadcrumb-arrow" />
            <strong>
              {navigation.find((item) => item.id === view)?.label}
            </strong>
          </div>

          <div className="topbar-right">
            <span className="environment-label">
              <span className={health ? "status-light" : "status-light offline"} />
              {health ? "Connected" : "Disconnected"}
            </span>
            <button
              className="icon-button"
              onClick={refresh}
              disabled={refreshing}
              aria-label="Refresh dashboard"
              title="Refresh data"
            >
              <RefreshCw
                size={18}
                className={refreshing ? "spin" : ""}
              />
            </button>
            <span className="user-avatar">HF</span>
          </div>
        </header>

        <div className="page-container">
          {error && (
            <div className="error-banner">
              <ShieldAlert size={20} />
              <span>
                Unable to load live data: {error}. Check that FastAPI is
                running on port 8000.
              </span>
              <button onClick={refresh}>Retry</button>
            </div>
          )}

          {view === "overview" && (
            <>
              <div className="page-heading">
                <div>
                  <span className="eyebrow">INTELLIGENCE OVERVIEW</span>
                  <h1>Fraud risk, made clearer.</h1>
                  <p>
                    Monitor provider assessments and surface potential
                    fraud signals in one place.
                  </p>
                </div>
                <button
                  className="primary-button"
                  onClick={() => changeView("assessments")}
                >
                  Explore assessments
                  <ArrowRight size={17} />
                </button>
              </div>

              <section className="hero-panel">
                <div className="hero-copy">
                  <span className="hero-tag">
                    <span className="hero-tag-dot" />
                    INTELLIGENT RISK ASSESSMENT
                  </span>
                  <h2>See beyond the claim.</h2>
                  <p>
                    Machine learning identifies provider-level fraud
                    patterns. Explainable AI helps you understand what
                    influenced each result.
                  </p>
                  <button
                    onClick={() => changeView("model")}
                    className="hero-link"
                  >
                    Explore the model <ArrowRight size={17} />
                  </button>
                </div>
                <div className="hero-art" aria-hidden="true">
                  <div className="orbit orbit-one" />
                  <div className="orbit orbit-two" />
                  <div className="orbit orbit-three" />
                  <div className="orb-center">
                    <ShieldCheck size={48} strokeWidth={1.35} />
                  </div>
                  <div className="orbit-glow" />
                </div>
              </section>

              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-heading">
                    <span>Total assessments</span>
                    <Database size={19} />
                  </div>
                  <strong>{assessments.length}</strong>
                  <small>Most recent 100 records</small>
                </div>
                <div className="stat-card">
                  <div className="stat-heading">
                    <span>High-risk flagged</span>
                    <ShieldAlert size={19} />
                  </div>
                  <strong>{counts.high}</strong>
                  <small>Prioritized for review</small>
                </div>
                <div className="stat-card">
                  <div className="stat-heading">
                    <span>Average risk score</span>
                    <Activity size={19} />
                  </div>
                  <strong>
                    {averageRisk.toFixed(1)}
                    <span className="stat-suffix">/100</span>
                  </strong>
                  <small>Across loaded assessments</small>
                </div>
                <div className="stat-card">
                  <div className="stat-heading">
                    <span>Model features</span>
                    <SlidersHorizontal size={19} />
                  </div>
                  <strong>{modelInfo?.feature_count ?? "—"}</strong>
                  <small>Engineered provider signals</small>
                </div>
              </section>

              <section className="content-grid">
                <div className="panel distribution-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Risk distribution</h3>
                      <p>Breakdown of stored assessments</p>
                    </div>
                    <BarChart3 size={19} />
                  </div>

                  <div className="distribution-list">
                    {[
                      { label: "High risk", count: counts.high, kind: "high" },
                      { label: "Medium risk", count: counts.medium, kind: "medium" },
                      { label: "Low risk", count: counts.low, kind: "low" },
                    ].map((item) => (
                      <div className="distribution-item" key={item.kind}>
                        <div className="distribution-meta">
                          <span>{item.label}</span>
                          <strong>{item.count}</strong>
                        </div>
                        <div className="bar-track">
                          <div
                            className={`bar-fill bar-${item.kind}`}
                            style={{
                              width: assessments.length
                                ? `${(item.count / assessments.length) * 100}%`
                                : "0%",
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="panel-footnote">
                    Categories are based on the model's risk score,
                    not confirmed fraud findings.
                  </p>
                </div>

                <div className="panel performance-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Model performance</h3>
                      <p>Held-out test evaluation</p>
                    </div>
                    <CheckCircle2 size={19} />
                  </div>

                  <div className="performance-highlight">
                    <span>ROC-AUC</span>
                    <strong>95.68%</strong>
                    <small>Tuned CatBoost · 64:16:20 split</small>
                  </div>

                  <div className="performance-bottom">
                    <div>
                      <span>Fraud recall</span>
                      <strong>80.20%</strong>
                    </div>
                    <div>
                      <span>PR-AUC</span>
                      <strong>73.36%</strong>
                    </div>
                  </div>
                </div>
              </section>

              <section className="panel history-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Recent assessments</h3>
                    <p>Latest provider evaluations from PostgreSQL</p>
                  </div>
                  <button
                    className="text-button"
                    onClick={() => changeView("assessments")}
                  >
                    View all <ArrowRight size={16} />
                  </button>
                </div>
                {renderTable(assessments.slice(0, 5))}
              </section>
            </>
          )}

          {view === "assessments" && (
            <>
              <div className="page-heading">
                <div>
                  <span className="eyebrow">PROVIDER MONITORING</span>
                  <h1>Assessment history</h1>
                  <p>
                    Review previous predictions and inspect
                    explainability results.
                  </p>
                </div>
                <button className="secondary-button" onClick={refresh}>
                  <RefreshCw size={17} />
                  Refresh history
                </button>
              </div>

              <section className="panel history-panel">
                <div className="list-toolbar">
                  <div className="search-field">
                    <Search size={19} />
                    <input
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search provider ID or assessment ID"
                      aria-label="Search assessments"
                    />
                  </div>

                  <div className="filter-field">
                    <SlidersHorizontal size={17} />
                    <select
                      value={riskFilter}
                      onChange={(event) => setRiskFilter(event.target.value)}
                      aria-label="Filter by risk"
                    >
                      <option>All</option>
                      <option>High</option>
                      <option>Medium</option>
                      <option>Low</option>
                    </select>
                  </div>
                </div>

                <div className="results-count">
                  Showing {filtered.length} of {assessments.length} loaded assessments
                </div>

                {renderTable(filtered)}
              </section>
            </>
          )}

          {view === "model" && (
            <>
              <div className="page-heading">
                <div>
                  <span className="eyebrow">MODEL INTELLIGENCE</span>
                  <h1>Inside the prediction engine.</h1>
                  <p>
                    Understand the selected model, its performance
                    and the signals used for assessment.
                  </p>
                </div>
              </div>

              <section className="model-banner">
                <span className="model-banner-icon">
                  <ShieldCheck size={30} />
                </span>
                <div>
                  <span className="eyebrow">SELECTED MODEL</span>
                  <h2>{modelInfo?.model_name ?? "Tuned CatBoost"}</h2>
                  <p>
                    Provider-level binary fraud classification with
                    SHAP-based explainability.
                  </p>
                </div>
                <span className="model-ready">
                  {health?.model_loaded ? "Operational" : "Offline"}
                </span>
              </section>

              <section className="metric-grid">
                {modelMetrics.map((metric) => (
                  <div className="metric-card" key={metric.label}>
                    <span>{metric.label}</span>
                    <strong>{metric.value}</strong>
                    <small>Original held-out test set</small>
                  </div>
                ))}
              </section>

              <section className="content-grid">
                <div className="panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Model configuration</h3>
                      <p>Live metadata from FastAPI</p>
                    </div>
                    <Activity size={19} />
                  </div>
                  <div className="detail-row">
                    <span>Input granularity</span>
                    <strong>Healthcare provider</strong>
                  </div>
                  <div className="detail-row">
                    <span>Engineered features</span>
                    <strong>{modelInfo?.feature_count ?? "—"}</strong>
                  </div>
                  <div className="detail-row">
                    <span>Decision threshold</span>
                    <strong>
                      {modelInfo?.classification_threshold ?? "—"}
                    </strong>
                  </div>
                  <div className="detail-row">
                    <span>Explainability</span>
                    <strong>SHAP TreeExplainer</strong>
                  </div>
                </div>

                <div className="panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Feature schema</h3>
                      <p>Model inputs available through the API</p>
                    </div>
                    <SlidersHorizontal size={19} />
                  </div>
                  <div className="feature-list">
                    {(modelInfo?.feature_columns ?? []).slice(0, 12).map(
                      (feature) => (
                        <span key={feature}>{feature}</span>
                      )
                    )}
                  </div>
                  {modelInfo && modelInfo.feature_columns.length > 12 && (
                    <p className="panel-footnote">
                      And {modelInfo.feature_columns.length - 12} more features.
                    </p>
                  )}
                </div>
              </section>
            </>
          )}

          <footer className="app-footer">
            <span>CLAIR · Healthcare Fraud Intelligence</span>
            <span>Research decision-support system</span>
          </footer>
        </div>
      </main>

      {selected && (
        <div className="drawer-overlay" onClick={() => setSelected(null)}>
          <aside
            className="detail-drawer"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="drawer-header">
              <span>ASSESSMENT DETAILS</span>
              <button
                className="icon-button"
                onClick={() => setSelected(null)}
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="drawer-body">
              <div className="drawer-provider-icon">
                <Fingerprint size={26} />
              </div>
              <h2>{selected.provider_id}</h2>
              <p className="drawer-subtitle">{selected.id}</p>

              <div className="drawer-risk-card">
                <span>Provider risk score</span>
                <strong>{selected.risk_score.toFixed(1)} / 100</strong>
                <span className={`risk-pill ${riskClass(selected.risk_category)}`}>
                  {selected.risk_category} risk
                </span>
              </div>

              <div className="detail-row">
                <span>Assessment date</span>
                <strong>{formatDate(selected.created_at)}</strong>
              </div>
              <div className="detail-row">
                <span>Model score</span>
                <strong>{selected.model_score.toFixed(6)}</strong>
              </div>
              <div className="detail-row">
                <span>Prediction</span>
                <strong>
                  {selected.predicted_label === 1
                    ? "Potential fraud"
                    : "Non-fraud"}
                </strong>
              </div>

              <h3 className="drawer-section-title">
                Key feature contributions
              </h3>
              <p className="drawer-section-note">
                Positive SHAP values increase the model's raw fraud score;
                negative values decrease it.
              </p>

              {selected.explanation?.top_features?.length ? (
                <div className="shap-list">
                  {selected.explanation.top_features.map((feature) => (
                    <div className="shap-row" key={feature.feature}>
                      <span>{feature.feature}</span>
                      <strong
                        className={
                          feature.shap_value > 0
                            ? "shap-positive"
                            : "shap-negative"
                        }
                      >
                        {feature.shap_value > 0 ? "+" : ""}
                        {feature.shap_value.toFixed(4)}
                      </strong>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="drawer-section-note">
                  No explanation data available.
                </p>
              )}

              <div className="drawer-disclaimer">
                <ShieldAlert size={18} />
                <span>
                  A high-risk prediction is a recommendation for review,
                  not proof of fraudulent activity.
                </span>
              </div>
            </div>
          </aside>
        </div>
      )}

      {loading && (
        <div className="loading-indicator" role="status">
          <RefreshCw size={15} className="spin" />
          Connecting to intelligence engine
        </div>
      )}
    </div>
  )
}

export default App
