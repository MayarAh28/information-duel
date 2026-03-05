import { QuestionCell } from './QuestionCell'
import { PlayerScore } from './PlayerScore'
import type { Category, Question, Player } from '../types'

interface GameBoardProps {
  categories: Category[]
  players: Player[]
  currentPlayerIndex: number
  onSelectQuestion: (category: Category, question: Question) => void
}

// Point values for each row (2 easy, 2 medium, 2 hard)
const ROW_POINTS = [200, 200, 400, 400, 600, 600]

export function GameBoard({
  categories,
  players,
  currentPlayerIndex,
  onSelectQuestion
}: GameBoardProps) {
  const getQuestionForCell = (category: Category, rowIndex: number): Question | undefined => {
    const points = ROW_POINTS[rowIndex]
    return category.questions.find(q => q.points === points && !q.answered)
  }

  const getAnsweredQuestion = (category: Category, rowIndex: number): Question | undefined => {
    const points = ROW_POINTS[rowIndex]
    return category.questions.find(q => q.points === points && q.answered)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-white">مبارزة المعلومات</h1>
        </div>

        {/* Player Scores */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          {players.map((player, index) => (
            <PlayerScore
              key={player.id}
              player={player}
              isActive={index === currentPlayerIndex}
            />
          ))}
        </div>

        {/* Game Grid */}
        <div className="overflow-x-auto">
          <div className="min-w-[600px]">
            {/* Category Headers */}
            <div className="grid grid-cols-6 gap-2 mb-2">
              {categories.map(category => (
                <div
                  key={category.id}
                  className="text-center py-2 px-1 bg-white/10 rounded-lg"
                >
                  <h3 className="text-white text-sm font-bold truncate">{category.name}</h3>
                </div>
              ))}
            </div>

            {/* Question Rows */}
            {ROW_POINTS.map((points, rowIndex) => (
              <div key={rowIndex} className="grid grid-cols-6 gap-2 mb-2">
                {categories.map(category => {
                  // First try to get unanswered question
                  const unansweredQuestion = getQuestionForCell(category, rowIndex)
                  const answeredQuestion = getAnsweredQuestion(category, rowIndex)
                  const question = unansweredQuestion || answeredQuestion

                  if (!question) {
                    return (
                      <div
                        key={category.id}
                        className="w-full aspect-[4/3] rounded-lg bg-gray-800/30 flex items-center justify-center"
                      >
                        <span className="text-gray-500 text-xs">{points}</span>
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
            دور: <span className="font-bold text-white">{players[currentPlayerIndex].name}</span>
          </p>
        </div>
      </div>
    </div>
  )
}
