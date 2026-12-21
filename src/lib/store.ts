import { useSyncExternalStore } from 'react'
import type { LawId } from '../data/laws'

export type CaseProgress = {
  maxStep?: number
  step: number // 0 scene, 1 evidence, 2 culprit, 3 fix, 4 test, 5 report
  hints: Record<number, number>
  evidenceSeen: string[]
  culpritWrong: number
  assisted: boolean
  fixes: string[]
  testRuns: number
  beforeMs?: number
  afterMs?: number
  beforeExtra?: number
  afterExtra?: number
  result?: { before: number; after: number }
  solved: boolean
  points?: number
  stars?: number
  rating?: number
  solvedAt?: string
}

export type State = {
  v: 1
  cases: Record<string, CaseProgress>
  xp: number
  days: string[]
  mastery: Partial<Record<LawId, number>>
  rounds: { played: number; best: number }
  reduceMotion: boolean
}

const KEY = 'uxsherlock:v1'
const fresh = (): State => ({ v: 1, cases: {}, xp: 0, days: [], mastery: {}, rounds: { played: 0, best: 0 }, reduceMotion: false })

let storageOk = true
function load(): State {
  try {
    // Progress is kept in this browser across visits. Reset lives in the Casebook.
    const raw = localStorage.getItem(KEY)
    const prev = raw ? (JSON.parse(raw) as Partial<State>) : {}
    const base = fresh()
    return {
      ...base,
      ...prev,
      v: 1,
      cases: prev.cases && typeof prev.cases === 'object' ? prev.cases : base.cases,
      mastery: prev.mastery && typeof prev.mastery === 'object' ? prev.mastery : base.mastery,
      rounds: prev.rounds && typeof prev.rounds === 'object' ? { ...base.rounds, ...prev.rounds } : base.rounds,
      days: Array.isArray(prev.days) ? prev.days : base.days,
      xp: typeof prev.xp === 'number' ? prev.xp : 0,
    }
  } catch {
    storageOk = false
    return fresh()
  }
}

let state: State = load()
const listeners = new Set<() => void>()

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    storageOk = false
  }
}

export function isStorageOk() {
  return storageOk
}

export function getState() {
  return state
}

export function setState(fn: (s: State) => State) {
  state = fn(state)
  save()
  listeners.forEach((l) => l())
}

export function useStore<T>(sel: (s: State) => T): T {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => sel(state),
    () => sel(state),
  )
}

export const blankCase = (): CaseProgress => ({ step: 0, hints: {}, evidenceSeen: [], culpritWrong: 0, assisted: false, fixes: [], testRuns: 0, solved: false })

export function updateCase(slug: string, patch: Partial<CaseProgress> | ((c: CaseProgress) => Partial<CaseProgress>)) {
  setState((s) => {
    const cur = s.cases[slug] ?? blankCase()
    const p = typeof patch === 'function' ? patch(cur) : patch
    return { ...s, cases: { ...s.cases, [slug]: { ...cur, ...p } } }
  })
}

const today = () => new Date().toISOString().slice(0, 10)

export function addXp(n: number) {
  setState((s) => ({ ...s, xp: Math.max(0, s.xp + n), days: s.days.includes(today()) ? s.days : [...s.days, today()].slice(-400) }))
}

export function markActive() {
  setState((s) => (s.days.includes(today()) ? s : { ...s, days: [...s.days, today()].slice(-400) }))
}

export function addMastery(law: LawId, n: number) {
  setState((s) => ({ ...s, mastery: { ...s.mastery, [law]: Math.min(3, (s.mastery[law] ?? 0) + n) } }))
}

export function streak(days: string[]): number {
  if (!days.length) return 0
  const set = new Set(days)
  let n = 0
  const d = new Date()
  if (!set.has(d.toISOString().slice(0, 10))) d.setDate(d.getDate() - 1)
  while (set.has(d.toISOString().slice(0, 10))) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}

export const RANKS = [
  { id: 'rookie', name: 'Rookie', min: 0 },
  // Thresholds fit the content that exists: 5 cases (up to 120 each),
  // quick rounds and law checks. Raise them as cases are added.
  { id: 'detective', name: 'Detective', min: 150 },
  { id: 'inspector', name: 'Inspector', min: 350 },
  { id: 'sherlock', name: 'Sherlock', min: 550 },
]

export function rankFor(xp: number) {
  let r = RANKS[0]
  for (const x of RANKS) if (xp >= x.min) r = x
  const next = RANKS[RANKS.indexOf(r) + 1]
  return { ...r, next, pct: next ? (xp - r.min) / (next.min - r.min) : 1 }
}

export function resetAll() {
  setState(() => fresh())
}

export function setReduceMotion(on: boolean) {
  setState((s) => ({ ...s, reduceMotion: on }))
}
