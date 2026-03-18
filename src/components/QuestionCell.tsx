import type { Category, Question } from '../types'

interface QuestionCellProps {
  category: Category
  question: Question
  onSelect: (category: Category, question: Question) => void
}

export function QuestionCell({ category, question, onSelect }: QuestionCellProps) {
  const isAnswered = question.answered || question.selected

  const handleClick = () => {
    if (!isAnswered) {
      onSelect(category, question)
    }
  }

  return (
    <button
      onClick={handleClick}
      disabled={isAnswered}
      className={`w-full aspect-[4/3] rounded-lg flex flex-col items-center justify-center transition-all ${
        isAnswered
          ? 'bg-gray-800/50 text-gray-500 cursor-not-allowed'
          : 'bg-gradient-to-br from-emerald-600 to-teal-700 text-white hover:from-emerald-500 hover:to-teal-600 hover:scale-[1.02] shadow-lg shadow-emerald-900/30 cursor-pointer'
      }`}
      dir="rtl"
    >
      <span className="text-xs opacity-80 mb-1 line-clamp-1 px-1">
        {category.name}
      </span>
      <span className="text-xl font-bold">{question.points}</span>
    </button>
  )
}
