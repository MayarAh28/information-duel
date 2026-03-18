import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useTimer } from '../hooks/useTimer'
import type { Category, Question, Player } from '../types'

interface QuestionScreenProps {
  category: Category
  question: Question
  players: Player[]
  currentPlayerIndex: number
  onAnswerAward: (correctPlayerId: string | null, points: number) => void
  onBack: () => void
  isRTL?: boolean
}

export function QuestionScreen({
  category,
  question,
  players,
  currentPlayerIndex,
  onAnswerAward,
  onBack,
  isRTL = true
}: QuestionScreenProps) {
  const { t } = useTranslation()
  const currentPlayer = players[currentPlayerIndex]

  const [showAnswer, setShowAnswer] = useState(false)
  const [timerExpired, setTimerExpired] = useState(false)

  const { timeLeft, stop: stopTimer } = useTimer({
    initialTime: 60,
    enabled: !showAnswer,
    onExpire: () => {
      setTimerExpired(true)
      setShowAnswer(true)
    }
  })

  const handleShowAnswer = () => {
    stopTimer()
    setShowAnswer(true)
  }

  const handlePlayerAnswered = (playerId: string) => {
    stopTimer()
    onAnswerAward(playerId, question.points)
  }

  const handleNobodyAnswered = () => {
    stopTimer()
    onAnswerAward(null, 0)
  }

  const timerColor = timerExpired
    ? 'text-red-400'
    : timeLeft <= 10
    ? 'text-red-500 animate-pulse'
    : 'text-white'

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 p-4 md:p-6 flex items-center justify-center">
      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 md:p-8 max-w-2xl w-full">

        {/* Header */}
        <div className={`flex items-center justify-between mb-6 ${isRTL ? 'flex-row' : 'flex-row-reverse'}`}>
          <button
            onClick={onBack}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d={isRTL ? "M9 5l7 7-7 7" : "M15 19l-7-7 7-7"}
              />
            </svg>
          </button>

          <div className={`text-center ${isRTL ? '' : ''}`}>
            <p className="text-emerald-300 text-sm font-medium">{category.name}</p>
            <p className="text-white/60 text-xs mt-0.5">
              {t('turn')}: <span className="text-emerald-300 font-semibold">{currentPlayer.name}</span>
            </p>
          </div>

          {/* Points badge */}
          <div className="px-3 py-1 bg-emerald-500/30 border border-emerald-400/50 rounded-full">
            <span className="text-emerald-300 font-bold text-sm">{question.points} {t('points')}</span>
          </div>
        </div>

        {/* Timer */}
        <div className="text-center mb-6">
          <div className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-black/30 ${timerColor}`}>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-3xl font-bold tabular-nums">{timeLeft}</span>
            <span className="text-sm opacity-80">{t('seconds')}</span>
          </div>

          {timerExpired && (
            <p className="text-red-400 text-sm mt-2 font-medium">{t('timeUp')}</p>
          )}
        </div>

        {/* Question */}
        <div className="bg-black/20 rounded-xl p-6 mb-8">
          <h2 className={`text-xl md:text-2xl font-bold text-white text-center break-words leading-relaxed ${isRTL ? 'text-right' : 'text-left'}`}>
            {question.question}
          </h2>
        </div>

        {/* Answer section */}
        {!showAnswer ? (
          <div className="text-center">
            <button
              onClick={handleShowAnswer}
              className="px-8 py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold text-lg transition-all hover:scale-[1.02] shadow-lg shadow-emerald-500/30"
            >
              {t('showAnswer')}
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Revealed answer */}
            <div className="bg-emerald-500/20 border-2 border-emerald-400/50 rounded-xl p-5 text-center">
              <p className="text-sm text-emerald-300 font-medium mb-2">{t('answer')}</p>
              <p className={`text-2xl md:text-3xl font-bold text-emerald-400 break-words ${isRTL ? 'text-right' : 'text-left'}`}>
                {question.answer}
              </p>
            </div>

            {/* Who answered correctly? */}
            <div>
              <p className={`text-white/70 text-sm font-medium mb-3 ${isRTL ? 'text-right' : 'text-left'}`}>
                {t('whoAnsweredCorrectly')}
              </p>
              <div className="grid gap-3">
                {players.map(player => (
                  <button
                    key={player.id}
                    onClick={() => handlePlayerAnswered(player.id)}
                    className={`w-full py-3 px-5 rounded-xl font-bold text-base transition-all hover:scale-[1.01] shadow-md ${
                      player.id === players[currentPlayerIndex].id
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-emerald-500/30'
                        : 'bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white shadow-blue-500/30'
                    } flex items-center ${isRTL ? 'flex-row-reverse justify-between' : 'justify-between'} gap-3`}
                  >
                    <span className={`flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                      <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-sm font-bold">
                        {player.name.charAt(0).toUpperCase()}
                      </span>
                      <span>{player.name}</span>
                    </span>
                    <span className="opacity-80 text-sm">+{question.points} {t('points')}</span>
                  </button>
                ))}

                {/* Nobody answered */}
                <button
                  onClick={handleNobodyAnswered}
                  className="w-full py-3 px-5 bg-red-500/30 hover:bg-red-500/50 border border-red-400/40 text-red-200 rounded-xl font-bold transition-all"
                >
                  {t('nobodyAnswered')}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
