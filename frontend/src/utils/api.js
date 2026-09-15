import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

export const analyzePrompt = (prompt) =>
  api.post('/analyze', { prompt }).then(r => r.data)

export const comparePrompts = (original, revised) =>
  api.post('/compare', { original, revised }).then(r => r.data)

export const getChallenges = () =>
  api.get('/challenges').then(r => r.data.challenges)

export const getChallenge = (id) =>
  api.get(`/challenges/${id}`).then(r => r.data)

export const getLevels = () =>
  api.get('/progress/levels').then(r => r.data.levels)

export const getAchievements = () =>
  api.get('/progress/achievements').then(r => r.data.achievements)

export const calculateLevel = (xp) =>
  api.post('/progress/level', { xp }).then(r => r.data)
