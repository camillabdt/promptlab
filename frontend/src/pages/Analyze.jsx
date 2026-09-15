import { useState } from 'react'
import { analyzePrompt } from '../utils/api'
import Sinaleira from '../components/Sinaleira'
import './Analyze.css'

export default function Analyze({ progress }) {
  const [prompt, setPrompt] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const wordCount = prompt.trim() ? prompt.trim().split(/\s+/).length : 0
  const charCount = prompt.length

  const handleAnalyze = async () => {
    if (!prompt.trim()) return
    setLoading(true)
    setError(null)
    try {
      const res = await analyzePrompt(prompt)
      setResult(res)
      progress.recordAnalysis(res)
    } catch (e) {
      setError('Erro ao conectar com o servidor. Verifique se o backend está rodando.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="analyze-page">
      <header className="page-header">
        <h1 className="page-title">Analisador de Prompt</h1>
        <p className="page-sub">Escreva seu prompt e receba uma avaliação de eficiência com feedback detalhado.</p>
      </header>

      <div className="editor-wrap">
        <div className="editor-toolbar">
          <span className="editor-label">Seu prompt</span>
          <span className="editor-meta">{wordCount} palavras · {charCount} chars</span>
        </div>
        <textarea
          className="editor"
          placeholder="Escreva seu prompt aqui..."
          value={prompt}
          onChange={e => setPrompt(e.target.value)}
          rows={8}
        />
        <div className="editor-footer">
          <button
            className="btn-primary"
            onClick={handleAnalyze}
            disabled={loading || !prompt.trim()}
          >
            {loading ? (
              <><span className="spinner" /> Analisando...</>
            ) : (
              'Analisar prompt'
            )}
          </button>
          {result && (
            <button className="btn-ghost" onClick={() => { setResult(null); setPrompt('') }}>
              Novo prompt
            </button>
          )}
        </div>
      </div>

      {error && <div className="error-msg">{error}</div>}

      {result && (
        <>
          <Sinaleira result={result} />
          <div className="xp-gained">
            <span>+{result.level === 'green' ? 30 : result.level === 'yellow' ? 20 : 10} XP ganhos</span>
          </div>
        </>
      )}

      <div className="tips-section">
        <h3 className="tips-title">O que um bom prompt tem?</h3>
        <div className="tips-grid">
          {TIPS.map(t => (
            <div key={t.title} className="tip-card">
              <span className="tip-card-icon">{t.icon}</span>
              <div>
                <div className="tip-card-title">{t.title}</div>
                <div className="tip-card-desc">{t.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

const TIPS = [
  { icon: '🎯', title: 'Objetivo claro',       desc: 'Diga exatamente o que você quer obter como resultado.' },
  { icon: '📄', title: 'Contexto relevante',   desc: 'Forneça apenas o contexto necessário para a tarefa.' },
  { icon: '📐', title: 'Formato da saída',      desc: 'Especifique se quer lista, tabela, parágrafo, código...' },
  { icon: '✂️', title: 'Sem redundâncias',      desc: 'Evite repetir informações ou adicionar palavras de relleno.' },
]
