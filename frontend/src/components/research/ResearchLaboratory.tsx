
import { useEffect, useMemo, useState } from "react"
import {
  Activity,
  ArrowDownUp,
  BarChart3,
  CheckCircle2,
  Database,
  FileWarning,
  GitCompareArrows,
  Layers3,
} from "lucide-react"

type MetricKey =
  | "accuracy"
  | "precision"
  | "recall"
  | "f1"
  | "rocAuc"
  | "prAuc"

type ModelRow = {
  name: string
  accuracy: number | null
  precision: number | null
  recall: number | null
  f1: number | null
  rocAuc: number | null
  prAuc: number | null
  split: string
}

const metrics: { key: MetricKey; label: string; short: string }[] = [
  { key: "accuracy", label: "Accuracy", short: "Accuracy" },
  { key: "precision", label: "Precision", short: "Precision" },
  { key: "recall", label: "Fraud recall", short: "Recall" },
  { key: "f1", label: "F1 score", short: "F1" },
  { key: "rocAuc", label: "ROC-AUC", short: "ROC-AUC" },
  { key: "prAuc", label: "PR-AUC", short: "PR-AUC" },
]

function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "")
}

function parseCsv(text: string): Record<string, string>[] {
  const records: string[][] = []
  let record: string[] = []
  let value = ""
  let quoted = false

  for (let index = 0; index < text.length; index++) {
    const character = text[index]

    if (character === '"') {
      if (quoted && text[index + 1] === '"') {
        value += '"'
        index++
      } else {
        quoted = !quoted
      }
    } else if (character === "," && !quoted) {
      record.push(value.trim())
      value = ""
    } else if (
      (character === "\n" || character === "\r") &&
      !quoted
    ) {
      if (character === "\r" && text[index + 1] === "\n") {
        index++
      }

      record.push(value.trim())
      value = ""

      if (record.some((cell) => cell !== "")) {
        records.push(record)
      }

      record = []
    } else {
      value += character
    }
  }

  if (quoted) {
    throw new Error("The CSV contains an unclosed quoted field.")
  }

  record.push(value.trim())

  if (record.some((cell) => cell !== "")) {
    records.push(record)
  }

  const headers = (records.shift() ?? []).map((header) =>
    header.replace(/^\uFEFF/, "")
  )

  return records.map((cells) =>
    Object.fromEntries(
      headers.map((header, index) => [header, cells[index] ?? ""])
    )
  )
}

function field(
  record: Record<string, string>,
  candidates: string[]
): string {
  const entries = Object.entries(record)
  const normalizedCandidates = candidates.map(normalize)

  for (const [key, value] of entries) {
    if (normalizedCandidates.includes(normalize(key))) {
      return value.trim()
    }
  }

  return ""
}

function numeric(value: string): number | null {
  if (!value || value.toLowerCase() === "nan") return null

  const percentage = value.includes("%")
  const parsed = Number(value.replace(/[%\s,]/g, ""))

  if (!Number.isFinite(parsed)) return null

  const result = percentage || parsed > 1 ? parsed / 100 : parsed

  return result >= 0 && result <= 1 ? result : null
}

function convert(
  record: Record<string, string>,
  defaultSplit: string
): ModelRow | null {
  const name = field(record, [
    "model",
    "model_name",
    "model_type",
    "configuration",
    "model_configuration",
    "experiment",
  ])

  if (!name) return null

  const value = (names: string[]) => numeric(field(record, names))

  return {
    name,
    split: field(record, [
      "split",
      "split_name",
      "split_strategy",
      "split_ratio",
      "data_split",
    ]) || defaultSplit,
    accuracy: value(["accuracy", "test_accuracy", "test_acc"]),
    precision: value(["precision", "test_precision"]),
    recall: value(["recall", "test_recall", "fraud_recall"]),
    f1: value(["f1", "f1_score", "test_f1", "test_f1_score"]),
    rocAuc: value([
      "roc_auc",
      "roc_auc_score",
      "test_roc_auc",
      "test_roc_auc_score",
      "rocauc",
    ]),
    prAuc: value([
      "pr_auc",
      "pr_auc_score",
      "test_pr_auc",
      "test_pr_auc_score",
      "prauc",
      "average_precision",
      "test_average_precision",
    ]),
  }
}

async function readModels(path: string, split: string) {
  const response = await fetch(path)

  if (!response.ok) {
    throw new Error(`Unable to load ${path} (HTTP ${response.status})`)
  }

  const rows = parseCsv(await response.text())
    .map((record) => convert(record, split))
    .filter((row): row is ModelRow => row !== null)

  if (!rows.length) {
    throw new Error(
      `No model rows found in ${path}. Check the CSV column names.`
    )
  }

  return rows
}

function format(value: number | null) {
  return value === null ? "N/A" : `${(value * 100).toFixed(2)}%`
}

export default function ResearchLaboratory() {
  const [original, setOriginal] = useState<ModelRow[]>([])
  const [comparison, setComparison] = useState<ModelRow[]>([])
  const [errors, setErrors] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedSplit, setSelectedSplit] = useState("original")
  const [selectedMetric, setSelectedMetric] =
    useState<MetricKey>("f1")
  const [display, setDisplay] = useState<"all" | "chart">("all")
  const [showAll, setShowAll] = useState(true)

  useEffect(() => {
    let active = true

    async function load() {
      const results = await Promise.allSettled([
        readModels(
          "/research/model_comparison_results.csv",
          "original"
        ),
        readModels(
          "/research/split_comparison.csv",
          "comparison"
        ),
      ])

      if (!active) return

      const issues: string[] = []

      if (results[0].status === "fulfilled") {
        setOriginal(results[0].value)
      } else {
        issues.push(String(results[0].reason))
      }

      if (results[1].status === "fulfilled") {
        setComparison(results[1].value)
      } else {
        issues.push(String(results[1].reason))
      }

      setErrors(issues)
      setLoading(false)
    }

    void load()

    return () => {
      active = false
    }
  }, [])

  const splits = useMemo(() => {
    const groups = new Map<string, ModelRow[]>()

    if (original.length) {
      groups.set("original", original)
    }

    for (const row of comparison) {
      const label = row.split || "comparison"
      const key = `comparison:${label}`

      if (!groups.has(key)) {
        groups.set(key, [])
      }

      groups.get(key)?.push(row)
    }

    return [...groups.entries()]
  }, [original, comparison])

  const available = useMemo(
    () =>
      splits.find(
        ([key]) => key === selectedSplit
      )?.[1] ?? splits[0]?.[1] ?? [],
    [splits, selectedSplit]
  )

  const sorted = useMemo(
    () =>
      [...available].sort(
        (a, b) =>
          (b[selectedMetric] ?? -1) -
          (a[selectedMetric] ?? -1)
      ),
    [available, selectedMetric]
  )

  const visible = showAll ? sorted : sorted.slice(0, 8)

  const best = sorted.find(
    (row) => row[selectedMetric] !== null
  )

  return (
    <div className="rv-lab">
      <div className="rv-lab-heading">
        <div>
          <span className="rv-overline">
            LIVE RESEARCH DATA / CSV
          </span>
          <h3>Model experiment laboratory</h3>
          <p>
            Explore recorded results across all available model
            configurations and six evaluation metrics.
          </p>
        </div>
        <span className="rv-lab-records">
          <Database size={15} />
          {available.length} configurations
        </span>
      </div>

      {errors.length > 0 && (
        <div className="rv-lab-error" role="alert">
          <FileWarning size={18} />
          <div>
            {errors.map((message, index) => (
              <p key={index}>{message}</p>
            ))}
          </div>
        </div>
      )}

      {loading ? (
        <div className="rv-loading">
          <Activity size={21} />
          Loading recorded model experiments...
        </div>
      ) : splits.length === 0 ? (
        <div className="rv-loading">
          No research results could be loaded.
        </div>
      ) : (
        <>
          <div className="rv-lab-toolbar">
            <div className="rv-split-options">
              <GitCompareArrows size={16} />
              <select
                aria-label="Research experiment"
                value={
                  splits.some(([key]) => key === selectedSplit)
                    ? selectedSplit
                    : splits[0][0]
                }
                onChange={(event) => setSelectedSplit(event.target.value)}
              >
                {splits.map(([key]) => (
                  <option key={key} value={key}>
                    {key === "original"
                      ? "Original model experiments"
                      : key.replace("comparison:", "Split comparison: ")}
                  </option>
                ))}
              </select>
            </div>

            <div className="rv-view-options">
              <button
                type="button"
                className={display === "all" ? "rv-active" : ""}
                onClick={() => setDisplay("all")}
              >
                <Layers3 size={15} /> All metrics
              </button>
              <button
                type="button"
                className={display === "chart" ? "rv-active" : ""}
                onClick={() => setDisplay("chart")}
              >
                <BarChart3 size={15} /> Chart
              </button>
            </div>
          </div>

          <div className="rv-metric-options">
            {metrics.map((metric) => (
              <button
                key={metric.key}
                type="button"
                className={
                  selectedMetric === metric.key
                    ? "rv-metric-active"
                    : ""
                }
                onClick={() => {
                  setSelectedMetric(metric.key)
                  setDisplay("chart")
                }}
              >
                {metric.label}
              </button>
            ))}
          </div>

          <div className="rv-lab-highlight">
            <div>
              <span>HIGHEST RECORDED {selectedMetric.toUpperCase()}</span>
              <strong>{best ? format(best[selectedMetric]) : "N/A"}</strong>
              <p>{best?.name ?? "Not available"}</p>
            </div>
            <CheckCircle2 size={27} />
          </div>

          {display === "all" ? (
            <div className="rv-matrix-scroll">
              <table className="rv-matrix">
                <thead>
                  <tr>
                    <th>Model configuration</th>
                    {metrics.map((metric) => (
                      <th key={metric.key}>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedMetric(metric.key)
                            setDisplay("chart")
                          }}
                        >
                          {metric.short}
                          <ArrowDownUp size={12} />
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visible.map((row, index) => (
                    <tr key={`${row.name}-${index}`}>
                      <td>
                        <span className="rv-model-index">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        {row.name}
                      </td>
                      {metrics.map((metric) => {
                        const value = row[metric.key]

                        return (
                          <td key={metric.key}>
                            <span className="rv-cell-value">
                              {format(value)}
                            </span>
                            <span className="rv-cell-track">
                              <span
                                style={{
                                  width: `${(value ?? 0) * 100}%`,
                                }}
                              />
                            </span>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rv-chart">
              <div className="rv-chart-legend">
                <span>MODEL CONFIGURATION</span>
                <span>
                  {metrics.find((item) => item.key === selectedMetric)?.label}
                </span>
              </div>

              {visible.map((row, index) => (
                <div className="rv-chart-item" key={`${row.name}-${index}`}>
                  <div className="rv-chart-label">
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <strong>{row.name}</strong>
                  </div>
                  <div className="rv-chart-track">
                    <span
                      style={{
                        width: `${(row[selectedMetric] ?? 0) * 100}%`,
                      }}
                    />
                  </div>
                  <strong>{format(row[selectedMetric])}</strong>
                </div>
              ))}
            </div>
          )}

          {sorted.length > 8 && (
            <button
              type="button"
              className="rv-expand-button"
              onClick={() => setShowAll((previous) => !previous)}
            >
              {showAll ? "Show first eight models" : "Show all models"}
            </button>
          )}

          <div className="rv-lab-footer">
            <span>
              {visible.length} of {available.length} recorded configurations
            </span>
            <span>
              Missing values are displayed as N/A, never estimated.
            </span>
          </div>
        </>
      )}
    </div>
  )
}
