
import { useEffect, useMemo, useState } from "react"
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  FileSpreadsheet,
  LoaderCircle,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react"
import AssessmentInsights, {
  type AssessmentResponse,
} from "../components/assessment/AssessmentInsights"
import "../styles/assessment.css"

type ModelInfo = {
  model_name?: string
  feature_columns: string[]
  feature_count: number
  classification_threshold: number
}

type FeatureValues = Record<string, string>

type ImportState = {
  filename: string
  loaded: number
} | null

function formatFeature(name: string) {
  return name
    .replace(/_/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\s+/g, " ")
    .trim()
}

function parseCsv(content: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ""
  let quoted = false

  for (let index = 0; index < content.length; index++) {
    const character = content[index]

    if (character === '"') {
      if (quoted && content[index + 1] === '"') {
        field += '"'
        index++
      } else {
        quoted = !quoted
      }
    } else if (character === "," && !quoted) {
      row.push(field.trim())
      field = ""
    } else if (
      (character === "\n" || character === "\r") &&
      !quoted
    ) {
      if (
        character === "\r" &&
        content[index + 1] === "\n"
      ) {
        index++
      }

      row.push(field.trim())

      if (row.some((value) => value !== "")) {
        rows.push(row)
      }

      row = []
      field = ""
    } else {
      field += character
    }
  }

  if (quoted) {
    throw new Error("The CSV has an unclosed quoted value.")
  }

  row.push(field.trim())

  if (row.some((value) => value !== "")) {
    rows.push(row)
  }

  return rows
}

export default function NewAssessmentPage() {
  const [model, setModel] = useState<ModelInfo | null>(null)
  const [providerId, setProviderId] = useState("")
  const [values, setValues] = useState<FeatureValues>({})
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [result, setResult] = useState<AssessmentResponse | null>(null)
  const [importState, setImportState] = useState<ImportState>(null)
  const [featureSearch, setFeatureSearch] = useState("")
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    let active = true

    async function load() {
      try {
        const response = await fetch("/api/model-info")

        if (!response.ok) {
          throw new Error("Unable to load the model schema.")
        }

        const data = (await response.json()) as ModelInfo

        if (
          !Array.isArray(data.feature_columns) ||
          data.feature_columns.length === 0
        ) {
          throw new Error(
            "The backend did not return the model features."
          )
        }

        if (!active) return

        setModel(data)
        setValues(
          Object.fromEntries(
            data.feature_columns.map((feature) => [feature, ""])
          )
        )
      } catch (cause) {
        if (active) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Unable to connect to FastAPI."
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    void load()

    return () => {
      active = false
    }
  }, [])

  const completed = useMemo(() => {
    if (!model) return 0

    return model.feature_columns.filter((feature) => {
      const value = values[feature]

      return (
        value !== undefined &&
        value.trim() !== "" &&
        Number.isFinite(Number(value))
      )
    }).length
  }, [model, values])

  const filteredFeatures = useMemo(() => {
    if (!model) return []

    const search = featureSearch.toLowerCase()

    return model.feature_columns.filter(
      (feature) =>
        feature.toLowerCase().includes(search) ||
        formatFeature(feature).toLowerCase().includes(search)
    )
  }, [model, featureSearch])

  const visibleFeatures =
    expanded || featureSearch
      ? filteredFeatures
      : filteredFeatures.slice(0, 12)

  const progress = model
    ? (completed / model.feature_columns.length) * 100
    : 0

  async function importCsv(file: File) {
    if (!model) return

    setError("")
    setResult(null)
    setImportState(null)

    try {
      const rows = parseCsv(await file.text())

      if (rows.length < 2) {
        throw new Error(
          "The CSV must contain a header and at least one data row."
        )
      }

      const headers = rows[0].map((header) =>
        header.replace(/^\uFEFF/, "")
      )

      const firstRow = rows[1]

      const missing = model.feature_columns.filter(
        (feature) => !headers.includes(feature)
      )

      if (missing.length) {
        throw new Error(
          `Missing ${missing.length} required features. Example: ${missing
            .slice(0, 3)
            .join(", ")}`
        )
      }

      const imported: FeatureValues = {}

      for (const feature of model.feature_columns) {
        const index = headers.indexOf(feature)
        const value = firstRow[index]?.trim() ?? ""

        if (
          value === "" ||
          !Number.isFinite(Number(value))
        ) {
          throw new Error(
            `Invalid numeric value for ${feature}.`
          )
        }

        imported[feature] = value
      }

      const providerColumn = headers.findIndex(
        (header) =>
          header.toLowerCase() === "provider_id" ||
          header.toLowerCase() === "provider"
      )

      if (
        providerColumn >= 0 &&
        firstRow[providerColumn]
      ) {
        setProviderId(firstRow[providerColumn].trim())
      }

      setValues(imported)
      setImportState({
        filename: file.name,
        loaded: model.feature_columns.length,
      })
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to import the CSV."
      )
    }
  }

  function reset() {
    setProviderId("")
    setValues(
      Object.fromEntries(
        (model?.feature_columns ?? []).map(
          (feature) => [feature, ""]
        )
      )
    )
    setResult(null)
    setError("")
    setImportState(null)
    setExpanded(false)
    setFeatureSearch("")
  }

  async function submit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault()

    if (!model || submitting) return

    const id = providerId.trim()

    if (!id) {
      setError("Enter a provider ID.")
      return
    }

    const features: Record<string, number> = {}

    for (const feature of model.feature_columns) {
      const input = values[feature]

      if (
        input === undefined ||
        input.trim() === "" ||
        !Number.isFinite(Number(input))
      ) {
        setError(
          `Enter a valid numeric value for ${feature}.`
        )
        setExpanded(true)
        setFeatureSearch("")
        return
      }

      features[feature] = Number(input)
    }

    setSubmitting(true)
    setError("")
    setResult(null)

    try {
      const response = await fetch("/api/assessments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          provider_id: id,
          features,
        }),
      })

      const data = (await response.json()) as AssessmentResponse

      if (!response.ok) {
        const detail = data.detail

        const message =
          typeof detail === "string"
            ? detail
            : detail !== undefined
              ? JSON.stringify(detail)
              : `Assessment failed (${response.status}).`

        throw new Error(message)
      }

      setResult(data)

      window.setTimeout(() => {
        document
          .getElementById("assessment-result")
          ?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          })
      }, 100)
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to complete the assessment."
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="va-page">
      <header className="va-navbar">
        <a className="va-logo" href="/">
          <span>
            <ShieldCheck size={21} />
          </span>
          VYRA.
        </a>

        <div className="va-nav-actions">
          <a href="/workspace">Dashboard</a>
          <a href="/" className="va-home-link">
            Home
          </a>
        </div>
      </header>

      <main className="va-container">
        <a href="/workspace" className="va-back">
          <ArrowLeft size={16} />
          Back to workspace
        </a>

        <div className="va-heading">
          <div>
            <span className="va-eyebrow">
              VYRA / RISK INTELLIGENCE
            </span>
            <h1>New provider assessment</h1>
            <p>
              Submit engineered healthcare-provider features
              for a model-based fraud-risk evaluation.
            </p>
          </div>

          <div className="va-model-label">
            <ShieldCheck size={18} />
            {model?.model_name ?? "Tuned CatBoost"}
          </div>
        </div>

        {error && (
          <div className="va-error" role="alert">
            <ShieldAlert size={18} />
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Dismiss error"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {loading ? (
          <div className="va-loading">
            <LoaderCircle
              className="va-spin"
              size={22}
            />
            Loading model schema...
          </div>
        ) : model ? (
          <div className="va-layout">
            <div>
              <form
                onSubmit={(event) => void submit(event)}
              >
                <section className="va-panel">
                  <div className="va-panel-header">
                    <span className="va-step">01</span>
                    <div>
                      <h2>Provider information</h2>
                      <p>
                        Identify the healthcare provider
                        being assessed.
                      </p>
                    </div>
                  </div>

                  <label
                    className="va-field-label"
                    htmlFor="provider-id"
                  >
                    Provider ID
                  </label>

                  <input
                    id="provider-id"
                    className="va-input"
                    value={providerId}
                    onChange={(event) => {
                      setProviderId(event.target.value)
                      setResult(null)
                    }}
                    placeholder="Enter provider identifier"
                    maxLength={120}
                    required
                  />
                </section>

                <section className="va-panel">
                  <div className="va-panel-header">
                    <span className="va-step">02</span>
                    <div>
                      <h2>Model input features</h2>
                      <p>
                        Import a processed provider row
                        or enter the required numeric
                        features manually.
                      </p>
                    </div>
                  </div>

                  <label className="va-upload">
                    <Upload size={23} />
                    <strong>
                      Import processed provider CSV
                    </strong>
                    <span>
                      Reads the first data row using
                      exact feature-column names.
                    </span>
                    <input
                      type="file"
                      accept=".csv,text/csv"
                      onChange={(event) => {
                        const file =
                          event.target.files?.[0]

                        if (file) {
                          void importCsv(file)
                        }

                        event.target.value = ""
                      }}
                    />
                  </label>

                  {importState && (
                    <div className="va-import-success">
                      <FileSpreadsheet size={18} />
                      <span>
                        {importState.filename} ·{" "}
                        {importState.loaded} features
                        imported
                      </span>
                      <CheckCircle2 size={17} />
                    </div>
                  )}

                  <div className="va-progress-top">
                    <strong>
                      Feature completion
                    </strong>
                    <span>
                      {completed} /{" "}
                      {model.feature_columns.length}
                    </span>
                  </div>

                  <div className="va-progress">
                    <div
                      style={{
                        width: `${progress}%`,
                      }}
                    />
                  </div>

                  <div className="va-search-row">
                    <input
                      className="va-input"
                      value={featureSearch}
                      onChange={(event) =>
                        setFeatureSearch(event.target.value)
                      }
                      placeholder="Search model features"
                      aria-label="Search model features"
                    />
                    <span>
                      {filteredFeatures.length} features
                    </span>
                  </div>

                  <div className="va-feature-grid">
                    {visibleFeatures.map((feature) => (
                      <label
                        className="va-feature"
                        key={feature}
                      >
                        <span title={feature}>
                          {formatFeature(feature)}
                        </span>

                        <input
                          type="number"
                          step="any"
                          value={values[feature] ?? ""}
                          onChange={(event) => {
                            setValues((previous) => ({
                              ...previous,
                              [feature]:
                                event.target.value,
                            }))
                            setResult(null)
                          }}
                          placeholder="0.00"
                        />
                      </label>
                    ))}
                  </div>

                  {!expanded &&
                    !featureSearch &&
                    model.feature_columns.length >
                      12 && (
                      <button
                        type="button"
                        className="va-expand"
                        onClick={() =>
                          setExpanded(true)
                        }
                      >
                        Show all{" "}
                        {
                          model.feature_columns
                            .length
                        }{" "}
                        features
                        <ChevronDown size={17} />
                      </button>
                    )}
                </section>

                <div className="va-form-footer">
                  <button
                    type="button"
                    className="va-reset"
                    onClick={reset}
                    disabled={submitting}
                  >
                    <RotateCcw size={16} />
                    Reset form
                  </button>

                  <button
                    type="submit"
                    className="va-submit"
                    disabled={
                      submitting ||
                      completed !==
                        model.feature_columns.length ||
                      !providerId.trim()
                    }
                  >
                    {submitting ? (
                      <>
                        <LoaderCircle
                          size={17}
                          className="va-spin"
                        />
                        Assessing provider
                      </>
                    ) : (
                      <>
                        Run fraud assessment
                        <ArrowRight size={17} />
                      </>
                    )}
                  </button>
                </div>
              </form>

              {result && (
                <section
                  className="va-panel"
                  id="assessment-result"
                  style={{ marginTop: 25 }}
                >
                  <AssessmentInsights result={result} />
                </section>
              )}
            </div>

            <aside className="va-side">
              <div className="va-info-card">
                <span className="va-eyebrow">
                  ASSESSMENT ENGINE
                </span>

                <div className="va-engine-icon">
                  <ShieldCheck size={32} />
                </div>

                <h3>Provider-level analysis</h3>
                <p>
                  This model analyzes aggregated
                  healthcare-provider behaviour
                  using engineered inputs.
                </p>

                <div className="va-info-row">
                  <span>Model</span>
                  <strong>
                    {model.model_name ?? "CatBoost"}
                  </strong>
                </div>

                <div className="va-info-row">
                  <span>Inputs</span>
                  <strong>
                    {model.feature_count}
                  </strong>
                </div>

                <div className="va-info-row">
                  <span>Decision threshold</span>
                  <strong>
                    {
                      model.classification_threshold
                    }
                  </strong>
                </div>
              </div>

              <div className="va-notice">
                <ShieldAlert size={19} />
                <p>
                  Predictions indicate potential risk
                  for further investigation. They are
                  not confirmation of insurance fraud.
                  Risk scores are not calibrated
                  probabilities.
                </p>
              </div>
            </aside>
          </div>
        ) : (
          <div className="va-loading">
            Model metadata unavailable. Start
            FastAPI and reload this page.
          </div>
        )}
      </main>
    </div>
  )
}
