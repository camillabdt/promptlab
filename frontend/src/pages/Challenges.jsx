import { useState, useEffect } from 'react'
import { getChallenges } from '../utils/api'
import { analyzePrompt } from '../utils/api'
import Sinaleira from '../components/Sinaleira'
import './Challenges.css'

const LEVEL_COLOR = {
  'iniciante':     'var(--green)',
  'intermediário': 'var(--yellow)',
  'avançado':      'var(--red)',
}

export default function Challenges({ progress }) {
  const [challenges, setChallenges] = useState([])
  const [active, setActive]         = useState(null)
  const [prompt, setPrompt]         = useState('')
  const [result, setResult]         = useState(null)
  const [loading, setLoading]       = useState(false)
  const [error, setError]           = useState(null)
  const [success, setSuccess]       = useState(false)

  useEffect(() => {
    getChallenges().then(setChallenges).catch(() => {})
  }, [])

  const openChallenge = (ch) => {
    setActive(ch)
    setPrompt(ch.starter_prompt)
    setResult(null)
    setError(null)
    setSuccess(false)
  }

  const handleAnalyze = async () => {
    if (!prompt.trim() || !active) return
    setLoading(true)
    setError(null)
    try {
      const res = await analyzePrompt(prompt)
      setResult(res)

      // Check if challenge completed
      const scoreOk = res.score >= (active.id >= 7 ? 88 : active.id >= 4 ? 78 : 65)
      const tokenOk = active.token_target
        ? res.token_count <= active.token_target
        : true

      if (scoreOk && tokenOk && !progress.completed_challenges.includes(active.id)) {
        progress.completeChallenge(active.id, active.xp_reward)
        setSuccess(true)
      }
    } catch (e) {
      setError('Erro ao analisar. Verifique se o backend está rodando.')
    } finally {
      setLoading(false)
    }
  }

  const isCompleted = (id) => progress.completed_challenges.includes(id)

  if (active) {
    return (
      <div className="challenge-page">
        <button className="btn-back" onClick={() => setActive(null)}>← Voltar aos desafios</button>

        <div className="challenge-header">
          <span className="challenge-badge" style={{ color: LEVEL_COLOR[active.level] }}>
            {active.level}
          </span>
          <h1 className="page-title">{active.title}</h1>
          <p className="page-sub">{active.description}</p>
        </div>

        <div className="challenge-goal">
          <span className="goal-icon">🎯</span>
          <span>{active.goal}</span>
          <span className="goal-xp">+{active.xp_reward} XP</span>
          {active.token_target && (
            <span className="goal-token">Meta: ≤{active.token_target} tokens</span>
          )}
        </div>

        <div className="editor-wrap">
          <div className="editor-toolbar">
            <span className="editor-label">Seu prompt</span>
            {result && (
              <span className="editor-meta" style={{ fontFamily: 'var(--mono)' }}>
                {result.token_count} tokens
                {active.token_target && (
                  <span style={{ color: result.token_count <= active.token_target ? 'var(--green)' : 'var(--red)' }}>
                    {' '}(meta: ≤{active.token_target})
                  </span>
                )}
              </span>
            )}
          </div>
          <textarea
            className="editor"
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            rows={7}
          />
          <div className="editor-footer">
            <button className="btn-primary" onClick={handleAnalyze} disabled={loading || !prompt.trim()}>
              {loading ? <><span className="spinner" /> Analisando...</> : 'Verificar prompt'}
            </button>
          </div>
        </div>

        {error && <div className="error-msg">{error}</div>}

        {success && (
          <div className="success-banner">
            🎉 Desafio concluído! +{active.xp_reward} XP
          </div>
        )}

        {isCompleted(active.id) && !success && (
          <div className="already-done">✓ Você já concluiu este desafio</div>
        )}

        {result && <Sinaleira result={result} />}
      </div>
    )
  }

  const grouped = {
    'iniciante':     challenges.filter(c => c.level === 'iniciante'),
    'intermediário': challenges.filter(c => c.level === 'intermediário'),
    'avançado':      challenges.filter(c => c.level === 'avançado'),
  }

  return (
    <div className="challenges-list-page">
      <header className="page-header">
        <h1 className="page-title">Desafios</h1>
        <p className="page-sub">
          Pratique Engenharia de Prompt com desafios progressivos.
          {' '}<strong style={{ color: 'var(--accent)' }}>{progress.completed_challenges.length}/{challenges.length}</strong> concluídos.
        </p>
      </header>

      {Object.entries(grouped).map(([lvl, chs]) => (
        <div key={lvl} className="challenge-group">
          <div className="group-label" style={{ color: LEVEL_COLOR[lvl] }}>
            {lvl}
          </div>
          <div className="challenge-cards">
            {chs.map(ch => (
              <button key={ch.id} className={`challenge-card ${isCompleted(ch.id) ? 'done' : ''}`} onClick={() => openChallenge(ch)}>
                <div className="cc-top">
                  <span className="cc-title">{ch.title}</span>
                  {isCompleted(ch.id) && <span className="cc-check">✓</span>}
                </div>
                <p className="cc-desc">{ch.description}</p>
                <div className="cc-footer">
                  <span className="cc-xp">+{ch.xp_reward} XP</span>
                  {ch.token_target && <span className="cc-token">≤{ch.token_target} tokens</span>}
                </div>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
