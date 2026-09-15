import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import { useProgress } from './hooks/useProgress'
import Analyze from './pages/Analyze'
import Compare from './pages/Compare'
import Challenges from './pages/Challenges'
import Progress from './pages/Progress'
import './App.css'

function Nav({ xp, levelInfo }) {
  return (
    <nav className="nav">
      <div className="nav-brand">
        <span className="nav-logo">⌘</span>
        <span className="nav-title">PromptLab</span>
      </div>
      <div className="nav-links">
        <NavLink to="/" end className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>Analisar</NavLink>
        <NavLink to="/compare" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>Comparar</NavLink>
        <NavLink to="/challenges" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>Desafios</NavLink>
        <NavLink to="/progress" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>Progresso</NavLink>
      </div>
      <div className="nav-xp">
        <span className="nav-level" style={{ color: levelInfo.current_level.color }}>
          Nv.{levelInfo.current_level.level}
        </span>
        <div className="nav-xp-bar-wrap">
          <div className="nav-xp-bar" style={{ width: `${levelInfo.progress_percent}%`, background: levelInfo.current_level.color }} />
        </div>
        <span className="nav-xp-label">{xp} XP</span>
      </div>
    </nav>
  )
}

function LevelUpToast({ levelUp, levelInfo }) {
  if (!levelUp) return null
  return (
    <div className="levelup-toast">
      <span className="levelup-icon">🎉</span>
      <div>
        <div className="levelup-title">Nível Up!</div>
        <div className="levelup-sub">Você chegou ao nível {levelUp.to} — {levelInfo.current_level.name}</div>
      </div>
    </div>
  )
}

export default function App() {
  const progress = useProgress()

  return (
    <BrowserRouter>
      <Nav xp={progress.xp} levelInfo={progress.levelInfo} />
      <LevelUpToast levelUp={progress.levelUp} levelInfo={progress.levelInfo} />
      <main className="main">
        <Routes>
          <Route path="/" element={<Analyze progress={progress} />} />
          <Route path="/compare" element={<Compare progress={progress} />} />
          <Route path="/challenges" element={<Challenges progress={progress} />} />
          <Route path="/progress" element={<Progress progress={progress} />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}
