import { useState } from 'react'
import { SetupScreen } from './components/SetupScreen'
import type { Category, GameState } from './types'
import './App.css'

function App() {
  const [gameState, setGameState] = useState<GameState>('setup')

  const handleStart = (config: {
    gameName: string
    player1Name: string
    player2Name: string
    categories: Category[]
  }) => {
    console.log('Starting game with config:', config)
    setGameState('loading')
  }

  if (gameState === 'setup') {
    return <SetupScreen onStart={handleStart} />
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-white text-xl">Loading...</p>
    </div>
  )
}

export default App
