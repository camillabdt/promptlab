import { useState } from 'react'
import { comparePrompts } from '../utils/api'
import Sinaleira from '../components/Sinaleira'
import './Compare.css'

const LEVEL_CFG = {
  green:  { label: 'Eficiente',    color: 'var(--green)',  emoji: '🟢' },
  yellow: { label: 'Pode melhorar', color: 'var(--yellow)', emoji: '🟡' },
  red:    { label: 'Ineficiente',  color: 'var(--red)',    emoji: '🔴' },
}

export default function Compare({ progress }) {
  const [original, setOriginal] = useState('')
  const [revised, setRevised]   = useState('')
  const [result, setResult]     = useState(null)
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState(null)

  const handleCompare = async () => {
    if (!original.trim() || !revised.trim()) return
    setLoading(true)
    setError(null)
    try {
      const res = await comparePrompts(original, revised)
      setResult(res)
      progress.recordCompare(res)
    } catch (e) {
      setError('Erro ao comparar prompts. Verifique se o backend está rodando.')
    } finally {
      setLoading(false)
    }
  }

  const ts = result?.token_summary

  return (
    <div className="compare-page">
      <header className="page-header">
        <h1 className="page-title">Comparar versões</h1>
        <p className="page-sub">Escreva a versão original e a revisada. Veja o quanto melhorou.</p>
      </header>

      <div className="compare-editors">
        <div className="editor-wrap">
          <div className="editor-toolbar">
            <span className="editor-label">Original</span>
            <span className="editor-meta">{original.trim().split(/\s+/).filter(Boolean).length} palavras</span>
          </div>
          <textarea
            className="editor"
            placeholder="Prompt original..."
            value={original}
            onChange={e => setOriginal(e.target.value)}
            rows={7}
          />
        </div>

        <div className="compare-arrow">→</div>

        <div className="editor-wrap">
          <div className="editor-toolbar">
            <span className="editor-label">Revisado</span>
            <span className="editor-meta">{revised.trim().split(/\s+/).filter(Boolean).length} palavras</span>
          </div>
          <textarea
            className="editor"
            placeholder="Prompt revisado..."
            value={revised}
            onChange={e => setRevised(e.target.value)}
            rows={7}
          />
        </div>
      </div>

      <div className="compare-action">
        <button
          className="btn-primary"
          onClick={handleCompare}
          disabled={loading || !original.trim() || !revised.trim()}
        >
          {loading ? <><span className="spinner" /> Comparando...</> : 'Comparar prompts'}
        </button>
        {result && (
          <button className="btn-ghost" onClick={() => { setResult(null); setOriginal(''); setRevised('') }}>
            Nova comparação
          </button>
        )}
      </div>

      {error && <div className="error-msg">{error}</div>}

      {result && (
        <div className="compare-results">

          {/* Score summary */}
          <div className="score-summary">
            <div className="score-card">
              <div className="score-card-label">Original</div>
              <div className="score-card-level" style={{ color: LEVEL_CFG[result.original_analysis.level]?.color }}>
                {LEVEL_CFG[result.original_analysis.level]?.emoji} {LEVEL_CFG[result.original_analysis.level]?.label}
              </div>
              <div className="score-card-number">{result.original_analysis.score}<span>/100</span></div>
              <div className="score-card-tokens">{result.original_analysis.token_count} tokens</div>
            </div>

            <div className="score-delta">
              <div className={`delta-score ${result.score_gain >= 0 ? 'pos' : 'neg'}`}>
                {result.score_gain >= 0 ? '+' : ''}{result.score_gain} pts
              </div>
              <div className={`delta-tokens ${ts?.saved_tokens >= 0 ? 'pos' : 'neg'}`}>
                {ts?.saved_tokens >= 0 ? '-' : '+'}{Math.abs(ts?.saved_tokens || 0)} tokens
              </div>
              {ts?.saved_percent > 0 && (
                <div className="delta-percent">{ts.saved_percent}% menor</div>
              )}
            </div>

            <div className="score-card">
              <div className="score-card-label">Revisado</div>
              <div className="score-card-level" style={{ color: LEVEL_CFG[result.revised_analysis.level]?.color }}>
                {LEVEL_CFG[result.revised_analysis.level]?.emoji} {LEVEL_CFG[result.revised_analysis.level]?.label}
              </div>
              <div className="score-card-number">{result.revised_analysis.score}<span>/100</span></div>
              <div className="score-card-tokens">{result.revised_analysis.token_count} tokens</div>
            </div>
          </div>

          {/* Diff viewer */}
          {result.diff_lines?.length > 0 && (
            <div className="diff-section">
              <div className="diff-title">Diff linha a linha</div>
              <pre className="diff-pre">
                {result.diff_lines.map((line, i) => {
                  let cls = 'diff-line'
                  if (line.startsWith('+') && !line.startsWith('+++')) cls += ' diff-add'
                  else if (line.startsWith('-') && !line.startsWith('---')) cls += ' diff-remove'
                  else if (line.startsWith('@@')) cls += ' diff-info'
                  return <div key={i} className={cls}>{line || ' '}</div>
                })}
              </pre>
            </div>
          )}

          {/* Feedback */}
          {result.revised_feedback?.length > 0 && (
            <div className="compare-feedback">
              <div className="diff-title">Feedback da versão revisada</div>
              <ul className="feedback-list">
                {result.revised_feedback.map((f, i) => (
                  <li key={i} className="feedback-item">{f}</li>
                ))}
              </ul>
              {result.revised_tip && (
                <div className="sinaleira-tip" style={{ marginTop: '1rem' }}>
                  <span>💡</span><span>{result.revised_tip}</span>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
