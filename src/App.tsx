import { useState, useRef } from 'react'
import { SetupScreen } from './components/SetupScreen'
import { LoadingScreen } from './components/LoadingScreen'
import { ErrorScreen } from './components/ErrorScreen'
import { GameBoard } from './components/GameBoard'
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
  const [showAnswer, setShowAnswer] = useState(false)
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
    setShowAnswer(false)
    // Navigate to question screen - will be implemented in Phase 5
    console.log('Selected:', category.name, question.points)
  }

  const handleAnswerAward = (correctPlayerId: string | null, points: number) => {
    if (!selectedQuestion) return

    // Mark question as answered
    setCategories(prev => prev.map(cat => {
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
    }))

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
    setShowAnswer(false)

    // Check if all questions are answered
    const allAnswered = categories.every(cat => 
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

  // Placeholder for question screen
  const renderQuestionScreen = () => {
    if (!selectedQuestion) return renderGameBoard()
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 p-6 flex items-center justify-center">
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 max-w-2xl w-full text-center">
          <p className="text-emerald-300 text-sm mb-2">{selectedQuestion.category.name}</p>
          <h2 className="text-2xl font-bold text-white mb-8">{selectedQuestion.question.question}</h2>
          
          {!showAnswer ? (
            <button
              onClick={() => setShowAnswer(true)}
              className="px-8 py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold text-lg transition-colors"
            >
              أظهر الإجابة
            </button>
          ) : (
            <>
              <p className="text-3xl font-bold text-emerald-400 mb-8">الإجابة: {selectedQuestion.question.answer}</p>
              
              <div className="grid grid-cols-3 gap-3">
                {players.map(player => (
                  <button
                    key={player.id}
                    onClick={() => handleAnswerAward(player.id, selectedQuestion.question.points)}
                    className="py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold transition-colors"
                  >
                    {player.name} أجاب بشكل صحيح
                  </button>
                ))}
                <button
                  onClick={() => handleAnswerAward(null, 0)}
                  className="py-3 bg-red-500/50 hover:bg-red-500 text-white rounded-xl font-bold transition-colors"
                >
                  لم يجب أحد
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    )
  }

  // Placeholder for end screen
  const renderEndScreen = () => {
    const winner = players[0].score > players[1].score 
      ? players[0] 
      : players[1].score > players[0].score 
        ? players[1] 
        : null
    const isTie = players[0].score === players[1].score

    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 p-6 flex items-center justify-center">
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 max-w-md w-full text-center">
          <h2 className="text-3xl font-bold text-white mb-6">انتهت اللعبة!</h2>
          
          <div className="space-y-4 mb-8">
            {players.map(player => (
              <div key={player.id} className="flex justify-between items-center p-4 bg-white/10 rounded-xl">
                <span className="text-white text-lg">{player.name}</span>
                <span className="text-emerald-400 text-2xl font-bold">{player.score} نقطة</span>
              </div>
            ))}
          </div>

          {isTie ? (
            <p className="text-2xl font-bold text-yellow-400 mb-6">تعادل!</p>
          ) : (
            <p className="text-2xl font-bold text-emerald-400 mb-6">
              الفائز: {winner?.name}
            </p>
          )}

          <button
            onClick={() => {
              setGameState('setup')
              setCategories([])
              setPlayers([])
              setSelectedQuestion(null)
              setError(null)
            }}
            className="px-8 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold transition-colors"
          >
            играть مرة أخرى
          </button>
        </div>
      </div>
    )
  }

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
