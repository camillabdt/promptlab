import './Progress.css'

const LEVELS = [
  { level: 1, name: 'Iniciante',        min_xp: 0,    color: '#6B7280' },
  { level: 2, name: 'Aprendiz',         min_xp: 100,  color: '#3B82F6' },
  { level: 3, name: 'Praticante',       min_xp: 250,  color: '#8B5CF6' },
  { level: 4, name: 'Eficiente',        min_xp: 500,  color: '#F59E0B' },
  { level: 5, name: 'Especialista',     min_xp: 900,  color: '#10B981' },
  { level: 6, name: 'Mestre de Prompt', min_xp: 1500, color: '#EF4444' },
]

export default function Progress({ progress }) {
  const { xp, levelInfo, analyses_done, compares_done, completed_challenges, unlocked_achievements, allAchievements } = progress
  const { current_level, next_level, xp_to_next, progress_percent } = levelInfo

  return (
    <div className="progress-page">
      <header className="page-header">
        <h1 className="page-title">Seu progresso</h1>
        <p className="page-sub">Acompanhe sua evolução em Engenharia de Prompt.</p>
      </header>

      {/* Level card */}
      <div className="level-card">
        <div className="level-indicator" style={{ borderColor: current_level.color }}>
          <span className="level-number" style={{ color: current_level.color }}>
            {current_level.level}
          </span>
        </div>
        <div className="level-info">
          <div className="level-name" style={{ color: current_level.color }}>{current_level.name}</div>
          <div className="level-xp-row">
            <span className="level-xp-val">{xp} XP</span>
            {next_level && <span className="level-xp-next">→ {next_level.name} em {xp_to_next} XP</span>}
          </div>
          <div className="level-bar-bg">
            <div className="level-bar" style={{ width: `${progress_percent}%`, background: current_level.color }} />
          </div>
          <div className="level-bar-label">{progress_percent}% para o próximo nível</div>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-val">{analyses_done}</div>
          <div className="stat-label">Análises feitas</div>
        </div>
        <div className="stat-card">
          <div className="stat-val">{compares_done}</div>
          <div className="stat-label">Comparações</div>
        </div>
        <div className="stat-card">
          <div className="stat-val">{completed_challenges.length}</div>
          <div className="stat-label">Desafios completos</div>
        </div>
        <div className="stat-card">
          <div className="stat-val">{unlocked_achievements.length}</div>
          <div className="stat-label">Conquistas</div>
        </div>
      </div>

      {/* Levels roadmap */}
      <div className="roadmap-section">
        <h3 className="section-title">Caminho de níveis</h3>
        <div className="roadmap">
          {LEVELS.map((lvl, i) => {
            const done = xp >= lvl.min_xp
            const isCurrent = lvl.level === current_level.level
            return (
              <div key={lvl.level} className={`roadmap-item ${done ? 'done' : ''} ${isCurrent ? 'current' : ''}`}>
                <div className="roadmap-dot" style={{ background: done ? lvl.color : 'var(--border)', borderColor: lvl.color }} />
                {i < LEVELS.length - 1 && <div className={`roadmap-line ${done ? 'done' : ''}`} />}
                <div className="roadmap-label">
                  <span style={{ color: done ? lvl.color : 'var(--text-muted)' }}>{lvl.name}</span>
                  <span className="roadmap-xp">{lvl.min_xp} XP</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Achievements */}
      <div className="achievements-section">
        <h3 className="section-title">Conquistas</h3>
        <div className="achievements-grid">
          {allAchievements.map(ach => {
            const unlocked = unlocked_achievements.includes(ach.id)
            return (
              <div key={ach.id} className={`achievement-card ${unlocked ? 'unlocked' : 'locked'}`}>
                <div className="ach-icon">{unlocked ? '🏆' : '🔒'}</div>
                <div className="ach-info">
                  <div className="ach-name">{ach.name}</div>
                  <div className="ach-desc">{ach.desc}</div>
                  <div className="ach-xp">+{ach.xp} XP</div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
