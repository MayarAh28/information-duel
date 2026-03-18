import type { Player } from '../types'
import { useTranslation } from 'react-i18next'

interface EndScreenProps {
  players: Player[]
  onPlayAgain: () => void
  isRTL?: boolean
}

export function EndScreen({ players, onPlayAgain, isRTL = true }: EndScreenProps) {
  const { t } = useTranslation()
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score)
  const winner = sortedPlayers[0]
  const runnerUp = sortedPlayers[1]
  const isTie = winner.score === runnerUp.score

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 p-6 flex items-center justify-center">
      <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 max-w-md w-full text-center">
        {/* Trophy Icon */}
        <div className="mb-6">
          <div className="w-24 h-24 mx-auto bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center shadow-lg shadow-yellow-500/30">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-yellow-900" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M5 5a3 3 0 015-2.236A3 3 0 0114.83 6H16a2 2 0 110 4h-5V9a1 1 0 10-2 0v1H4a2 2 0 110-4h1.17C5.06 5.687 5 5.35 5 5zm4 1V5a1 1 0 10-1 1h1zm3 0a1 1 0 10-1-1v1h1z" clipRule="evenodd" />
              <path d="M9 11H3v5a2 2 0 002 2h4v-7zM11 18h4a2 2 0 002-2v-5h-6v7z" />
            </svg>
          </div>
        </div>

        {/* Title */}
        <h2 className="text-3xl font-bold text-white mb-8">{t('gameOver')}</h2>

        {/* Winner Announcement */}
        {isTie ? (
          <div className="mb-8">
            <p className="text-4xl font-bold text-yellow-400 mb-2">🤝 {t('tiedGame')}</p>
            <p className="text-white/70">{t('bothPlayers')} {t('sameScore')}</p>
          </div>
        ) : (
          <div className="mb-8">
            <p className="text-xl text-white/70 mb-2">{t('winner')}</p>
            <p className="text-4xl font-bold text-emerald-400 mb-2">🏆 {winner.name}</p>
            <p className="text-2xl text-white">{winner.score} {t('points')}</p>
          </div>
        )}

        {/* Scores */}
        <div className="space-y-3 mb-8">
          {sortedPlayers.map((player, index) => (
            <div
              key={player.id}
              className={`flex justify-between items-center p-4 rounded-xl ${
                isRTL ? '' : 'flex-row-reverse'
              } ${
                index === 0 && !isTie
                  ? 'bg-yellow-500/20 border-2 border-yellow-400'
                  : 'bg-white/10'
              }`}
            >
              <div className={`flex items-center gap-3 ${isRTL ? '' : 'flex-row-reverse'}`}>
                <span className="text-2xl">
                  {index === 0 && !isTie ? '🥇' : index === 1 ? '🥈' : '🥉'}
                </span>
                <span className="text-white text-lg">{player.name}</span>
              </div>
              <span className={`text-2xl font-bold ${
                index === 0 && !isTie ? 'text-yellow-400' : 'text-emerald-400'
              }`}>
                {player.score}
              </span>
            </div>
          ))}
        </div>

        {/* Play Again Button */}
        <button
          onClick={onPlayAgain}
          className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white rounded-xl font-bold text-lg transition-all transform hover:scale-[1.02] shadow-lg shadow-emerald-500/30"
        >
          {t('playAgain')}
        </button>
      </div>
    </div>
  )
}
