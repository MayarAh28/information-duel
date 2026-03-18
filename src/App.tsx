import { useState, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { SetupScreen } from './components/SetupScreen'
import { LoadingScreen } from './components/LoadingScreen'
import { ErrorScreen } from './components/ErrorScreen'
import { GameBoard } from './components/GameBoard'
import { QuestionScreen } from './components/QuestionScreen'
import { EndScreen } from './components/EndScreen'
import { generateQuestions } from './services/api'
import type { Category, GameState, Player, Question } from './types'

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
  const { t, i18n } = useTranslation()
  const isRTL = i18n.language === 'ar'

  const [gameState, setGameState] = useState<GameState>('setup')
  const [error, setError] = useState<string | null>(null)
  const [retryCount, setRetryCount] = useState(0)
  const [gameConfig, setGameConfig] = useState<GameConfig | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [players, setPlayers] = useState<Player[]>([])
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0)
  const [selectedQuestion, setSelectedQuestion] = useState<SelectedQuestion | null>(null)
  const timeoutRef = useRef<number | null>(null)

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng)
    localStorage.setItem('language', lng)
    window.dispatchEvent(new CustomEvent('languageChanged', { detail: { lang: lng } }))
  }

  const handleStart = async (config: {
    gameName: string
    player1Name: string
    player2Name: string
    categories: Category[]
  }) => {
    setError(null)
    setGameConfig({
      gameName: config.gameName,
      player1Name: config.player1Name,
      player2Name: config.player2Name
    })
    setRetryCount(0)
    setGameState('loading')

    timeoutRef.current = window.setTimeout(() => {
      setError(t('timeoutError'))
      setGameState('ended')
    }, 120000)

    try {
      const generatedCategories = await generateQuestions(
        config.categories,
        i18n.language,
        () => setRetryCount(prev => prev + 1)
      )

      if (timeoutRef.current) clearTimeout(timeoutRef.current)

      setCategories(generatedCategories)
      setPlayers([
        { id: '1', name: config.player1Name, score: 0 },
        { id: '2', name: config.player2Name, score: 0 }
      ])
      setCurrentPlayerIndex(0)
      setGameState('playing')
    } catch (err) {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
      const apiError = err as { message: string }
      setError(apiError.message || t('unexpectedError'))
      setGameState('ended')
    }
  }

  const handleRetry = async () => {
    if (!gameConfig || categories.length === 0) {
      setGameState('setup')
      return
    }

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

    timeoutRef.current = window.setTimeout(() => {
      setError(t('timeoutError'))
      setGameState('ended')
    }, 120000)

    try {
      const generatedCategories = await generateQuestions(
        originalCategories,
        i18n.language,
        () => setRetryCount(prev => prev + 1)
      )

      if (timeoutRef.current) clearTimeout(timeoutRef.current)

      setCategories(generatedCategories)
      setGameState('playing')
    } catch (err) {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
      const apiError = err as { message: string }
      setError(apiError.message || t('unexpectedError'))
      setGameState('ended')
    }
  }

  const handleSelectQuestion = (category: Category, question: Question) => {
    if (question.selected || question.answered) return

    const updatedCategories = categories.map(cat => {
      if (cat.id === category.id) {
        return {
          ...cat,
          questions: cat.questions.map(q =>
            q.id === question.id ? { ...q, selected: true } : q
          )
        }
      }
      return cat
    })
    setCategories(updatedCategories)
    setSelectedQuestion({
      category: updatedCategories.find(c => c.id === category.id)!,
      question
    })
  }

  const handleAnswerAward = (correctPlayerId: string | null, points: number) => {
    if (!selectedQuestion) return

    const updatedCategories = categories.map(cat => {
      if (cat.id === selectedQuestion.category.id) {
        return {
          ...cat,
          questions: cat.questions.map(q =>
            q.id === selectedQuestion.question.id
              ? { ...q, answered: true, selected: false }
              : q
          )
        }
      }
      return cat
    })

    setCategories(updatedCategories)

    if (correctPlayerId) {
      setPlayers(prev => prev.map(p =>
        p.id === correctPlayerId ? { ...p, score: p.score + points } : p
      ))
    }

    setCurrentPlayerIndex(prev => (prev + 1) % players.length)
    setSelectedQuestion(null)

    const allAnswered = updatedCategories.every(cat =>
      cat.questions.every(q => q.answered)
    )
    if (allAnswered) {
      setError(null)
      setGameState('ended')
    }
  }

  // Language switcher
  const renderLanguageSwitcher = () => (
    <div className={`fixed top-4 ${isRTL ? 'left-4' : 'right-4'} flex gap-2 z-50`}>
      <button
        onClick={() => changeLanguage('ar')}
        className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
          i18n.language === 'ar'
            ? 'bg-emerald-600 text-white'
            : 'bg-white/20 text-white hover:bg-white/30'
        }`}
      >
        العربية
      </button>
      <button
        onClick={() => changeLanguage('en')}
        className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
          i18n.language === 'en'
            ? 'bg-emerald-600 text-white'
            : 'bg-white/20 text-white hover:bg-white/30'
        }`}
      >
        English
      </button>
    </div>
  )

  if (gameState === 'setup') return (
    <div dir={isRTL ? 'rtl' : 'ltr'}>
      {renderLanguageSwitcher()}
      <SetupScreen onStart={handleStart} isRTL={isRTL} />
    </div>
  )

  if (gameState === 'loading') return (
    <div dir={isRTL ? 'rtl' : 'ltr'}>
      {renderLanguageSwitcher()}
      <LoadingScreen />
    </div>
  )

  if (gameState === 'ended') {
    if (error) return (
      <div dir={isRTL ? 'rtl' : 'ltr'}>
        {renderLanguageSwitcher()}
        <ErrorScreen message={error} onRetry={handleRetry} retryCount={retryCount} />
      </div>
    )
    return (
      <div dir={isRTL ? 'rtl' : 'ltr'}>
        {renderLanguageSwitcher()}
        <EndScreen
          players={players}
          onPlayAgain={() => {
            setGameState('setup')
            setCategories([])
            setPlayers([])
            setSelectedQuestion(null)
            setError(null)
          }}
          isRTL={isRTL}
        />
      </div>
    )
  }

  // Playing state
  return (
    <div dir={isRTL ? 'rtl' : 'ltr'}>
      {renderLanguageSwitcher()}
      {selectedQuestion ? (
        <QuestionScreen
          category={selectedQuestion.category}
          question={selectedQuestion.question}
          players={players}
          currentPlayerIndex={currentPlayerIndex}
          onAnswerAward={handleAnswerAward}
          isRTL={isRTL}
          onBack={() => {
            if (selectedQuestion) {
              const updatedCategories = categories.map(cat => {
                if (cat.id === selectedQuestion.category.id) {
                  return {
                    ...cat,
                    questions: cat.questions.map(q =>
                      q.id === selectedQuestion.question.id
                        ? { ...q, answered: true, selected: false }
                        : q
                    )
                  }
                }
                return cat
              })
              setCategories(updatedCategories)
            }
            setSelectedQuestion(null)
          }}
        />
      ) : (
        <GameBoard
          categories={categories}
          players={players}
          currentPlayerIndex={currentPlayerIndex}
          onSelectQuestion={handleSelectQuestion}
          isRTL={isRTL}
        />
      )}
    </div>
  )
}

export default App
