
import { useMemo, useState } from "react"
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
} from "lucide-react"
import "../../styles/assessment-insights.css"

export type AssessmentResponse = {
  id?: string
  assessment_id?: string
  provider_id?: string
  risk_score?: number
  risk_category?: string
  predicted_label?: number
  model_score?: number
  explanation?: {
    method?: string
    top_features?: Array<{
      feature: string
      shap_value: number
    }>
  }
  [key: string]: unknown
}

type Props = {
  result: AssessmentResponse
}

function formatFeature(value: string) {
  return value
    .replace(/_/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\s+/g, " ")
    .trim()
}

function readableCategory(category?: string) {
  const value = category?.toLowerCase()

  if (value === "high") return "High risk"
  if (value === "medium") return "Medium risk"
  if (value === "low") return "Low risk"

  return category ?? "Not available"
}

export default function AssessmentInsights({ result }: Props) {
  const [showAll, setShowAll] = useState(false)

  const features = useMemo(() => {
    const incoming = result.explanation?.top_features

    if (!Array.isArray(incoming)) return []

    return incoming
      .filter(
        (item) =>
          typeof item.feature === "string" &&
          typeof item.shap_value === "number" &&
          Number.isFinite(item.shap_value)
      )
      .sort(
        (a, b) =>
          Math.abs(b.shap_value) - Math.abs(a.shap_value)
      )
  }, [result])

  const visible = showAll ? features : features.slice(0, 8)

  const maxContribution = Math.max(
    0,
    ...features.map((item) => Math.abs(item.shap_value))
  )

  const score =
    typeof result.risk_score === "number"
      ? result.risk_score
      : null

  const modelScore =
    typeof result.model_score === "number"
      ? result.model_score
      : null

  const assessmentId = result.id ?? result.assessment_id
  const riskCategory = result.risk_category?.toLowerCase()

  const outcome =
    result.predicted_label === 1
      ? "Potential fraud flagged"
      : result.predicted_label === 0
        ? "Not flagged by the model"
        : "Classification unavailable"

  return (
    <div className="vi-insights">
      <div className="vi-success-line">
        <CheckCircle2 size={19} />
        <span>Assessment completed</span>
      </div>

      <div className="vi-summary">
        <div className="vi-summary-top">
          <span>PROVIDER FRAUD RISK</span>
          <Activity size={19} />
        </div>

        <strong className="vi-score">
          {score !== null ? score.toFixed(1) : "—"}
          <small>/100</small>
        </strong>

        <div className="vi-score-track">
          <span
            style={{
              width: score !== null
                ? `${Math.max(0, Math.min(score, 100))}%`
                : "0%",
            }}
          />
        </div>

        <div className="vi-score-footer">
          <span
            className={`vi-risk-pill vi-risk-${riskCategory ?? "unknown"}`}
          >
            {readableCategory(result.risk_category)}
          </span>
          <strong>{outcome}</strong>
        </div>
      </div>

      <div className="vi-details">
        <div>
          <span>Provider</span>
          <strong>{result.provider_id ?? "—"}</strong>
        </div>
        <div>
          <span>Model score</span>
          <strong>
            {modelScore !== null ? modelScore.toFixed(6) : "—"}
          </strong>
        </div>
        {assessmentId && (
          <div>
            <span>Assessment ID</span>
            <strong className="vi-break">{assessmentId}</strong>
          </div>
        )}
      </div>

      <div className="vi-explanation">
        <div className="vi-explanation-heading">
          <div>
            <span>EXPLAINABLE AI</span>
            <h3>What influenced this result?</h3>
          </div>
          <span className="vi-explanation-count">
            {features.length} features
          </span>
        </div>

        <p className="vi-explanation-description">
          SHAP contributions describe how individual features
          influenced the model's raw fraud score.
        </p>

        {features.length > 0 ? (
          <>
            <div className="vi-chart-key">
              <span>
                <i className="vi-key-negative" />
                Decreases raw fraud score
              </span>
              <span>
                <i className="vi-key-positive" />
                Increases raw fraud score
              </span>
            </div>

            <div className="vi-feature-list">
              {visible.map((item) => {
                const positive = item.shap_value > 0
                const magnitude =
                  maxContribution > 0
                    ? (Math.abs(item.shap_value) /
                        maxContribution) *
                      100
                    : 0

                return (
                  <div className="vi-feature" key={item.feature}>
                    <div className="vi-feature-heading">
                      <span title={item.feature}>
                        {formatFeature(item.feature)}
                      </span>

                      <strong
                        className={
                          positive ? "vi-positive" : "vi-negative"
                        }
                      >
                        {positive ? (
                          <TrendingUp size={13} />
                        ) : (
                          <TrendingDown size={13} />
                        )}
                        {item.shap_value > 0 ? "+" : ""}
                        {item.shap_value.toFixed(4)}
                      </strong>
                    </div>

                    <div className="vi-bipolar-track">
                      <div className="vi-half vi-left-half">
                        {!positive && item.shap_value !== 0 && (
                          <div
                            className="vi-contribution vi-contribution-negative"
                            style={{ width: `${magnitude}%` }}
                          />
                        )}
                      </div>

                      <div className="vi-half vi-right-half">
                        {positive && (
                          <div
                            className="vi-contribution vi-contribution-positive"
                            style={{ width: `${magnitude}%` }}
                          />
                        )}
                      </div>

                      <div className="vi-chart-center" />
                    </div>
                  </div>
                )
              })}
            </div>

            {features.length > 8 && (
              <button
                type="button"
                className="vi-show-more"
                onClick={() => setShowAll((previous) => !previous)}
              >
                {showAll ? (
                  <>
                    Show fewer features <ChevronUp size={16} />
                  </>
                ) : (
                  <>
                    Show all contributions <ChevronDown size={16} />
                  </>
                )}
              </button>
            )}
          </>
        ) : (
          <div className="vi-no-features">
            <ShieldAlert size={20} />
            <p>
              No SHAP feature contributions were included in this
              assessment response.
            </p>
          </div>
        )}
      </div>

      <div className="vi-disclaimer">
        <ShieldAlert size={19} />
        <p>
          A flagged result is a recommendation for investigation,
          not proof of fraud. The risk score is a model-derived
          indicator, not a calibrated probability.
        </p>
      </div>

      <a href="/workspace" className="vi-return">
        View assessment history
        <ArrowRight size={17} />
      </a>
    </div>
  )
}
