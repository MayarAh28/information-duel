import { useState } from 'react'
import { useTimer } from '../hooks/useTimer'
import type { Category, Question, Player } from '../types'

interface QuestionScreenProps {
  category: Category
  question: Question
  players: Player[]
  currentPlayerIndex: number
  onAnswerAward: (correctPlayerId: string | null, points: number) => void
  onBack: () => void
}

type TimerState = 'idle' | 'running' | 'expired' | 'steal' | 'stealExpired'

export function QuestionScreen({
  category,
  question,
  players,
  currentPlayerIndex,
  onAnswerAward,
  onBack
}: QuestionScreenProps) {
  const currentPlayer = players[currentPlayerIndex]
  const opponentIndex = (currentPlayerIndex + 1) % players.length
  const opponent = players[opponentIndex]

  const [timerState, setTimerState] = useState<TimerState>('running')
  const [showAnswer, setShowAnswer] = useState(false)
  const [stealChoice, setStealChoice] = useState<'steal' | 'pass' | null>(null)

  const {
    timeLeft: mainTime,
    pause: pauseMain,
    stop: stopMain
  } = useTimer({
    initialTime: 60,
    enabled: timerState === 'running',
    onExpire: () => {
      setTimerState('expired')
      pauseMain()
    }
  })

  const {
    timeLeft: stealTime,
    start: startSteal,
    pause: pauseSteal,
    stop: stopSteal
  } = useTimer({
    initialTime: 10,
    enabled: timerState === 'steal',
    onExpire: () => {
      setTimerState('stealExpired')
      pauseSteal()
    }
  })

  // Handle show answer - stops main timer
  const handleShowAnswer = () => {
    pauseMain()
    setShowAnswer(true)
  }

  // Handle opponent choice during steal
  const handleStealChoice = (choice: 'steal' | 'pass') => {
    setStealChoice(choice)
    stopSteal()
    
    if (choice === 'steal') {
      // Opponent steals - they get the points
      onAnswerAward(opponent.id, question.points)
    } else {
      // Opponent passes - nobody gets points
      onAnswerAward(null, 0)
    }
  }

  // Handle expired main timer - go to steal mode
  const handleGoToSteal = () => {
    setTimerState('steal')
    setShowAnswer(true)
    startSteal()
  }

  // Handle nobody answered - end without points
  const handleNobodyAnswered = () => {
    onAnswerAward(null, 0)
  }

  // Determine timer color
  const getTimerColor = () => {
    if (timerState === 'steal' || timerState === 'stealExpired') {
      return stealTime <= 3 ? 'text-red-500' : 'text-yellow-400'
    }
    if (mainTime <= 10) {
      return 'text-red-500 animate-pulse'
    }
    return 'text-white'
  }

  const isStealPhase = timerState === 'steal' || timerState === 'stealExpired'

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 p-4 md:p-6 flex items-center justify-center">
      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 md:p-8 max-w-2xl w-full">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={onBack}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          
          <p className="text-emerald-300 text-sm">{category.name}</p>
        </div>

        {/* Timer */}
        <div className="text-center mb-6">
          <div className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-black/30 ${getTimerColor()}`}>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-3xl font-bold">
              {isStealPhase ? stealTime : mainTime}
            </span>
            <span className="text-sm">ثانية</span>
          </div>
          
          {timerState === 'running' && (
            <p className="text-white/60 text-sm mt-2">دور: {currentPlayer.name}</p>
          )}
          
          {timerState === 'expired' && (
            <p className="text-yellow-400 text-sm mt-2">انتهى الوقت! هل تريد المحاولة؟</p>
          )}
          
          {isStealPhase && (
            <p className="text-yellow-400 text-sm mt-2">فرصة للسرقة! دور: {opponent.name}</p>
          )}
        </div>

        {/* Question */}
        <h2 className="text-xl md:text-2xl font-bold text-white text-center mb-8 break-words">
          {question.question}
        </h2>

        {/* Answer Section */}
        {!showAnswer && timerState === 'running' && (
          <div className="text-center">
            <button
              onClick={handleShowAnswer}
              className="px-8 py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold text-lg transition-colors"
            >
              أظهر الإجابة
            </button>
          </div>
        )}

        {showAnswer && (
          <div className="space-y-6">
            {/* Answer */}
            <div className="text-center">
              <p className="text-2xl md:text-3xl font-bold text-emerald-400 break-words">الإجابة: {question.answer}</p>
            </div>

            {/* Timer expired - Show steal option */}
            {timerState === 'expired' && (
              <div className="text-center space-y-4">
                <p className="text-yellow-400 font-bold">انتهى الوقت!</p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <button
                    onClick={handleGoToSteal}
                    className="px-6 py-3 bg-yellow-500 hover:bg-yellow-600 text-black rounded-xl font-bold transition-colors"
                  >
                    محاولة سرقة ({opponent.name})
                  </button>
                  <button
                    onClick={handleNobodyAnswered}
                    className="px-6 py-3 bg-red-500/50 hover:bg-red-500 text-white rounded-xl font-bold transition-colors"
                  >
                    لم يجب أحد
                  </button>
                </div>
              </div>
            )}

            {/* Steal phase */}
            {isStealPhase && !stealChoice && (
              <div className="text-center space-y-4">
                <p className="text-yellow-400 font-bold">فرصة سرقة!</p>
                <p className="text-white/80">{opponent.name} - هل تعرف الإجابة؟</p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <button
                    onClick={() => handleStealChoice('steal')}
                    className="px-6 py-3 bg-yellow-500 hover:bg-yellow-600 text-black rounded-xl font-bold transition-colors"
                  >
                    سرقتها!
                  </button>
                  <button
                    onClick={() => handleStealChoice('pass')}
                    className="px-6 py-3 bg-gray-500 hover:bg-gray-600 text-white rounded-xl font-bold transition-colors"
                  >
                    تمر
                  </button>
                </div>
              </div>
            )}

            {/* Answer buttons (when timer running and answer shown) */}
            {timerState === 'running' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {players.map(player => (
                  <button
                    key={player.id}
                    onClick={() => {
                      stopMain()
                      onAnswerAward(player.id, question.points)
                    }}
                    className="py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold transition-colors"
                  >
                    {player.name} أجاب بشكل صحيح
                  </button>
                ))}
                <button
                  onClick={() => {
                    stopMain()
                    onAnswerAward(null, 0)
                  }}
                  className="py-3 bg-red-500/50 hover:bg-red-500 text-white rounded-xl font-bold transition-colors"
                >
                  لم يجب أحد
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
