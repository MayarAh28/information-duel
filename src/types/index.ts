// Game types for Trivia Clash

export interface Player {
  id: string
  name: string
  score: number
}

export interface Question {
  id: string
  question: string
  answer: string
  points: number
  answered: boolean
  selected: boolean
}

export interface Category {
  id: string
  name: string
  isFootball: boolean
  isCustom: boolean
  questions: Question[]
}

export type GameState = 'setup' | 'loading' | 'playing' | 'ended'

export interface GameConfig {
  gameName: string
  player1Name: string
  player2Name: string
  categories: Category[]
}

export interface GameData {
  players: Player[]
  currentPlayerIndex: number
  categories: Category[]
  turnNumber: number
}
