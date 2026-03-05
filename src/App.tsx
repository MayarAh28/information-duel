import { useState, useRef } from 'react'
import { SetupScreen } from './components/SetupScreen'
import { LoadingScreen } from './components/LoadingScreen'
import { ErrorScreen } from './components/ErrorScreen'
import { generateQuestions } from './services/api'
import type { Category, GameState, Player } from './types'
import './App.css'

interface GameConfig {
  gameName: string
  player1Name: string
  player2Name: string
}

function App() {
  const [gameState, setGameState] = useState<GameState>('setup')
  const [error, setError] = useState<string | null>(null)
  const [retryCount, setRetryCount] = useState(0)
  const [gameConfig, setGameConfig] = useState<GameConfig | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [players, setPlayers] = useState<Player[]>([])
  const timeoutRef = useRef<number | null>(null)

  const handleStart = async (config: {
    gameName: string
    player1Name: string
    player2Name: string
    categories: Category[]
  }) => {
    setGameConfig({
      gameName: config.gameName,
      player1Name: config.player1Name,
      player2Name: config.player2Name
    })
    setCategories(config.categories)
    setRetryCount(0)
    setGameState('loading')

    // Set timeout for loading screen (15 seconds)
    timeoutRef.current = window.setTimeout(() => {
      setError('انتهت مهلة تحميل الأسئلة. يرجى المحاولة مرة أخرى.')
      setGameState('ended')
    }, 15000)

    try {
      const generatedCategories = await generateQuestions(
        config.categories,
        () => setRetryCount(prev => prev + 1)
      )
      
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
      
      setCategories(generatedCategories)
      setPlayers([
        { id: '1', name: config.player1Name, score: 0 },
        { id: '2', name: config.player2Name, score: 0 }
      ])
      setGameState('playing')
    } catch (err) {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
      
      const apiError = err as { message: string }
      setError(apiError.message || 'حدث خطأ غير متوقع')
      setGameState('ended')
    }
  }

  const handleRetry = async () => {
    if (!gameConfig || categories.length === 0) {
      setGameState('setup')
      return
    }

    // Reconstruct categories from original config (without questions)
    const originalCategories: Category[] = categories.map(c => ({
      id: c.id,
      name: c.name,
      isFootball: c.isFootball,
      isCustom: c.isCustom,
      questions: []
    }))

    setRetryCount(prev => prev + 1)
    setGameState('loading')
    setError(null)

    // Set timeout for loading screen (15 seconds)
    timeoutRef.current = window.setTimeout(() => {
      setError('انتهت مهلة تحميل الأسئلة. يرجى المحاولة مرة أخرى.')
      setGameState('ended')
    }, 15000)

    try {
      const generatedCategories = await generateQuestions(
        originalCategories,
        () => setRetryCount(prev => prev + 1)
      )
      
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
      
      setCategories(generatedCategories)
      setGameState('playing')
    } catch (err) {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
      
      const apiError = err as { message: string }
      setError(apiError.message || 'حدث خطأ غير متوقع')
      setGameState('ended')
    }
  }

  if (gameState === 'setup') {
    return <SetupScreen onStart={handleStart} />
  }

  if (gameState === 'loading') {
    return <LoadingScreen />
  }

  if (gameState === 'ended' && error) {
    return <ErrorScreen message={error} onRetry={handleRetry} retryCount={retryCount} />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-white text-center mb-8">
          {gameConfig?.gameName || 'مبارزة المعلومات'}
        </h1>
        
        {/* Game Board placeholder - will be implemented in Phase 4 */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 text-center">
          <p className="text-emerald-200 text-xl mb-4">
            اللعبة بدأت! الفئات: {categories.length}
          </p>
          <div className="space-y-2">
            {players.map((player) => (
              <p key={player.id} className="text-white text-lg">
                {player.name}: {player.score} نقطة
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
