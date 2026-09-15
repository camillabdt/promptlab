import './Sinaleira.css'

const CONFIG = {
  green:  { emoji: '🟢', label: 'Eficiente',      bg: 'var(--green-dim)',  border: 'var(--green)',  text: 'var(--green)' },
  yellow: { emoji: '🟡', label: 'Pode melhorar',   bg: 'var(--yellow-dim)', border: 'var(--yellow)', text: 'var(--yellow)' },
  red:    { emoji: '🔴', label: 'Ineficiente',     bg: 'var(--red-dim)',    border: 'var(--red)',    text: 'var(--red)' },
}

export default function Sinaleira({ result }) {
  if (!result) return null
  const cfg = CONFIG[result.level]

  return (
    <div className="sinaleira" style={{ background: cfg.bg, borderColor: cfg.border }}>
      <div className="sinaleira-header">
        <span className="sinaleira-emoji">{cfg.emoji}</span>
        <div>
          <div className="sinaleira-label" style={{ color: cfg.text }}>{cfg.label}</div>
          <div className="sinaleira-score">Score: <strong>{result.score}/100</strong></div>
        </div>
        <div className="sinaleira-tokens">
          <span className="token-count">{result.token_count}</span>
          <span className="token-label">tokens</span>
        </div>
      </div>

      {/* Criteria bars */}
      <div className="criteria-grid">
        {Object.entries(result.criteria || {}).map(([key, val]) => (
          <div key={key} className="criterion">
            <div className="criterion-header">
              <span className="criterion-name">{CRITERIA_LABELS[key] || key}</span>
              <span className="criterion-val">{val}</span>
            </div>
            <div className="criterion-bar-bg">
              <div
                className="criterion-bar"
                style={{
                  width: `${val}%`,
                  background: val >= 70 ? 'var(--green)' : val >= 40 ? 'var(--yellow)' : 'var(--red)'
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Feedback list */}
      {result.feedback?.length > 0 && (
        <ul className="feedback-list">
          {result.feedback.map((f, i) => (
            <li key={i} className="feedback-item">{f}</li>
          ))}
        </ul>
      )}

      {/* Tip */}
      {result.tip && (
        <div className="sinaleira-tip">
          <span className="tip-icon">💡</span>
          <span>{result.tip}</span>
        </div>
      )}
    </div>
  )
}

const CRITERIA_LABELS = {
  clarity:     'Clareza do objetivo',
  context:     'Contexto relevante',
  format:      'Formato da saída',
  conciseness: 'Concisão',
  specificity: 'Especificidade',
}
