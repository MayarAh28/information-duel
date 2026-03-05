import { useState, useRef } from 'react'
import { SetupScreen } from './components/SetupScreen'
import { LoadingScreen } from './components/LoadingScreen'
import { ErrorScreen } from './components/ErrorScreen'
import { GameBoard } from './components/GameBoard'
import { QuestionScreen } from './components/QuestionScreen'
import { EndScreen } from './components/EndScreen'
import { generateQuestions } from './services/api'
import type { Category, GameState, Player, Question } from './types'
import './App.css'

interface GameConfig {
  gameName: string
  player1Name: string
  player2Name: string
}

interface SelectedQuestion {
  category: Category
  question: Question
}

function App() {
  const [gameState, setGameState] = useState<GameState>('setup')
  const [error, setError] = useState<string | null>(null)
  const [retryCount, setRetryCount] = useState(0)
  const [gameConfig, setGameConfig] = useState<GameConfig | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [players, setPlayers] = useState<Player[]>([])
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0)
  const [selectedQuestion, setSelectedQuestion] = useState<SelectedQuestion | null>(null)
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
      setCurrentPlayerIndex(0)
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

  const handleSelectQuestion = (category: Category, question: Question) => {
    setSelectedQuestion({ category, question })
    // Navigate to question screen - will be implemented in Phase 5
    console.log('Selected:', category.name, question.points)
  }

  const handleAnswerAward = (correctPlayerId: string | null, points: number) => {
    if (!selectedQuestion) return

    // Calculate updated categories
    const updatedCategories = categories.map(cat => {
      if (cat.id === selectedQuestion.category.id) {
        return {
          ...cat,
          questions: cat.questions.map(q => 
            q.id === selectedQuestion.question.id 
              ? { ...q, answered: true }
              : q
          )
        }
      }
      return cat
    })

    // Mark question as answered
    setCategories(updatedCategories)

    // Award points if correct
    if (correctPlayerId) {
      setPlayers(prev => prev.map(p => 
        p.id === correctPlayerId 
          ? { ...p, score: p.score + points }
          : p
      ))
    }

    // Switch to next player
    setCurrentPlayerIndex(prev => (prev + 1) % players.length)
    setSelectedQuestion(null)

    // Check if all questions are answered
    const allAnswered = updatedCategories.every(cat => 
      cat.questions.every(q => q.answered)
    )
    if (allAnswered) {
      setGameState('ended')
    }
  }

  // Render functions
  const renderSetup = () => <SetupScreen onStart={handleStart} />
  const renderLoading = () => <LoadingScreen />
  
  const renderGameBoard = () => (
    <GameBoard
      categories={categories}
      players={players}
      currentPlayerIndex={currentPlayerIndex}
      onSelectQuestion={handleSelectQuestion}
    />
  )

  // Question screen
  const renderQuestionScreen = () => {
    if (!selectedQuestion) return renderGameBoard()
    
    return (
      <QuestionScreen
        category={selectedQuestion.category}
        question={selectedQuestion.question}
        players={players}
        currentPlayerIndex={currentPlayerIndex}
        onAnswerAward={handleAnswerAward}
        onBack={() => {
          setSelectedQuestion(null)
        }}
      />
    )
  }

  // End screen
  const renderEndScreen = () => (
    <EndScreen
      players={players}
      onPlayAgain={() => {
        setGameState('setup')
        setCategories([])
        setPlayers([])
        setSelectedQuestion(null)
        setError(null)
      }}
    />
  )

  // Main render based on game state
  if (gameState === 'setup') return renderSetup()
  if (gameState === 'loading') return renderLoading()
  if (gameState === 'ended') {
    if (error) {
      return <ErrorScreen message={error} onRetry={handleRetry} retryCount={retryCount} />
    }
    return renderEndScreen()
  }
  
  // Playing state - show question screen if selected, otherwise game board
  return selectedQuestion ? renderQuestionScreen() : renderGameBoard()
}

export default App
