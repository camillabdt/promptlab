import { useState, useEffect, useCallback } from 'react'

const STORAGE_KEY = 'promptlab_progress'

const LEVELS = [
  { level: 1, name: 'Iniciante',        min_xp: 0,    color: '#6B7280' },
  { level: 2, name: 'Aprendiz',         min_xp: 100,  color: '#3B82F6' },
  { level: 3, name: 'Praticante',       min_xp: 250,  color: '#8B5CF6' },
  { level: 4, name: 'Eficiente',        min_xp: 500,  color: '#F59E0B' },
  { level: 5, name: 'Especialista',     min_xp: 900,  color: '#10B981' },
  { level: 6, name: 'Mestre de Prompt', min_xp: 1500, color: '#EF4444' },
]

const ACHIEVEMENTS = [
  { id: 'first_green',    name: 'Primeiro Verde',       desc: 'Obtenha sua primeira sinaleira verde',      xp: 25  },
  { id: 'token_saver',   name: 'Economizador',          desc: 'Reduza 30%+ de tokens em uma comparação',   xp: 50  },
  { id: 'perfect_score', name: 'Prompt Perfeito',       desc: 'Obtenha score 90+ em uma análise',          xp: 100 },
  { id: 'challenger',    name: 'Desafiador',            desc: 'Complete 3 desafios',                       xp: 80  },
  { id: 'all_challenges',name: 'Mestre dos Desafios',  desc: 'Complete todos os desafios disponíveis',    xp: 200 },
  { id: 'streak_3',      name: 'Consistente',           desc: 'Use a plataforma por 3 dias seguidos',      xp: 75  },
]

function getLevelInfo(xp) {
  let current = LEVELS[0]
  for (const lvl of LEVELS) {
    if (xp >= lvl.min_xp) current = lvl
  }
  const next = LEVELS.find(l => l.min_xp > xp) || null
  const xp_to_next = next ? next.min_xp - xp : 0
  const progress_percent = next
    ? Math.round(((xp - current.min_xp) / (next.min_xp - current.min_xp)) * 100)
    : 100
  return { current_level: current, next_level: next, xp_to_next, progress_percent }
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return {
    xp: 0,
    analyses_done: 0,
    compares_done: 0,
    completed_challenges: [],
    unlocked_achievements: [],
    last_active: null,
    streak: 0,
  }
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export function useProgress() {
  const [state, setState] = useState(loadState)
  const [levelUp, setLevelUp] = useState(null) // { from, to } when leveling up

  useEffect(() => { saveState(state) }, [state])

  const addXP = useCallback((amount, reason = '') => {
    setState(prev => {
      const oldLevel = getLevelInfo(prev.xp).current_level.level
      const newXP = prev.xp + amount
      const newLevel = getLevelInfo(newXP).current_level.level
      if (newLevel > oldLevel) {
        setLevelUp({ from: oldLevel, to: newLevel })
        setTimeout(() => setLevelUp(null), 4000)
      }
      return { ...prev, xp: newXP }
    })
  }, [])

  const unlockAchievement = useCallback((id) => {
    setState(prev => {
      if (prev.unlocked_achievements.includes(id)) return prev
      const ach = ACHIEVEMENTS.find(a => a.id === id)
      if (!ach) return prev
      const newXP = prev.xp + ach.xp
      return {
        ...prev,
        xp: newXP,
        unlocked_achievements: [...prev.unlocked_achievements, id]
      }
    })
  }, [])

  const recordAnalysis = useCallback((result) => {
    setState(prev => {
      const newCount = prev.analyses_done + 1
      const updates = { analyses_done: newCount }
      let xpGain = 10
      if (result.level === 'green') xpGain += 20
      if (result.level === 'yellow') xpGain += 10
      if (result.score >= 90) {
        unlockAchievement('perfect_score')
        xpGain += 15
      }
      const newState = { ...prev, ...updates, xp: prev.xp + xpGain }

      // First green
      if (result.level === 'green' && !prev.unlocked_achievements.includes('first_green')) {
        newState.unlocked_achievements = [...(newState.unlocked_achievements || []), 'first_green']
        newState.xp += 25
      }
      return newState
    })
  }, [unlockAchievement])

  const recordCompare = useCallback((result) => {
    setState(prev => {
      let xpGain = 15
      if (result.score_gain > 0) xpGain += result.score_gain
      const newState = { ...prev, compares_done: prev.compares_done + 1, xp: prev.xp + xpGain }
      if (result.token_summary?.saved_percent >= 30 && !prev.unlocked_achievements.includes('token_saver')) {
        newState.unlocked_achievements = [...(newState.unlocked_achievements || []), 'token_saver']
        newState.xp += 50
      }
      return newState
    })
  }, [])

  const completeChallenge = useCallback((challengeId, xpReward) => {
    setState(prev => {
      if (prev.completed_challenges.includes(challengeId)) return prev
      const newCompleted = [...prev.completed_challenges, challengeId]
      let newXP = prev.xp + xpReward
      const newState = { ...prev, completed_challenges: newCompleted, xp: newXP }
      if (newCompleted.length >= 3 && !prev.unlocked_achievements.includes('challenger')) {
        newState.unlocked_achievements = [...(newState.unlocked_achievements || []), 'challenger']
        newState.xp += 80
      }
      return newState
    })
  }, [])

  const levelInfo = getLevelInfo(state.xp)

  return {
    xp: state.xp,
    analyses_done: state.analyses_done,
    compares_done: state.compares_done,
    completed_challenges: state.completed_challenges,
    unlocked_achievements: state.unlocked_achievements,
    levelInfo,
    levelUp,
    addXP,
    unlockAchievement,
    recordAnalysis,
    recordCompare,
    completeChallenge,
    allAchievements: ACHIEVEMENTS,
    allLevels: LEVELS,
  }
}
