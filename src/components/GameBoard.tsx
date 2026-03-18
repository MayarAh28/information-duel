import { QuestionCell } from './QuestionCell'
import { PlayerScore } from './PlayerScore'
import type { Category, Question, Player } from '../types'
import { useTranslation } from 'react-i18next'

interface GameBoardProps {
  categories: Category[]
  players: Player[]
  currentPlayerIndex: number
  onSelectQuestion: (category: Category, question: Question) => void
  isRTL?: boolean
}

const ROW_INDICES = [0, 1, 2, 3, 4, 5]

export function GameBoard({
  categories,
  players,
  currentPlayerIndex,
  onSelectQuestion,
  isRTL = true
}: GameBoardProps) {
  const { t } = useTranslation()

  const getQuestionByIndex = (category: Category, rowIndex: number): Question | undefined => {
    return category.questions[rowIndex]
  }

  const getAnsweredQuestionByIndex = (category: Category, rowIndex: number): Question | undefined => {
    const question = category.questions[rowIndex]
    if (question && (question.answered || question.selected)) return question
    return undefined
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 p-4 md:p-6">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-white">{t('appName')}</h1>
        </div>

        {/* Player Scores */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          {players.map((player, index) => (
            <PlayerScore
              key={player.id}
              player={player}
              isActive={index === currentPlayerIndex}
              isRTL={isRTL}
            />
          ))}
        </div>

        {/* Game Grid */}
        <div className="overflow-x-auto">
          <div className="min-w-[600px]">
            {/* Category Headers */}
            <div className={`grid grid-cols-6 gap-2 mb-2 ${isRTL ? '' : 'direction-ltr'}`}>
              {(isRTL ? categories : [...categories].reverse()).map(category => (
                <div
                  key={category.id}
                  className="text-center py-2 px-1 bg-white/10 rounded-lg"
                >
                  <h3 className="text-white text-sm font-bold truncate">{category.name}</h3>
                </div>
              ))}
            </div>

            {/* Question Rows */}
            {ROW_INDICES.map((rowIndex) => (
              <div key={rowIndex} className={`grid grid-cols-6 gap-2 mb-2`}>
                {(isRTL ? categories : [...categories].reverse()).map(category => {
                  const unansweredQuestion = getQuestionByIndex(category, rowIndex)
                  const answeredQuestion = getAnsweredQuestionByIndex(category, rowIndex)
                  const question = unansweredQuestion || answeredQuestion

                  if (!question) {
                    return (
                      <div
                        key={category.id}
                        className="w-full aspect-[4/3] rounded-lg bg-gray-800/30 flex items-center justify-center"
                      >
                        <span className="text-gray-500 text-xs">-</span>
                      </div>
                    )
                  }

                  return (
                    <QuestionCell
                      key={category.id}
                      category={category}
                      question={question}
                      onSelect={onSelectQuestion}
                    />
                  )
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Turn Indicator */}
        <div className="text-center mt-6">
          <p className="text-emerald-200">
            {t('turn')}: <span className="font-bold text-white">{players[currentPlayerIndex].name}</span>
          </p>
        </div>
      </div>
    </div>
  )
}
