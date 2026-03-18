import type { Player } from '../types'
import { useTranslation } from 'react-i18next'

interface PlayerScoreProps {
  player: Player
  isActive: boolean
  isRTL?: boolean
}

export function PlayerScore({ player, isActive, isRTL = true }: PlayerScoreProps) {
  const { t } = useTranslation()
  return (
    <div className={`flex items-center gap-3 px-4 py-2 rounded-xl transition-all ${
      isActive
        ? 'bg-emerald-500/30 border-2 border-emerald-400'
        : 'bg-white/10 border-2 border-transparent'
    } ${isRTL ? 'flex-row' : 'flex-row-reverse'}`}>
      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0 ${
        isActive ? 'bg-emerald-400 text-emerald-900' : 'bg-white/20 text-white'
      }`}>
        {player.name.charAt(0).toUpperCase()}
      </div>
      <div className={`flex-1 ${isRTL ? 'text-right' : 'text-left'}`}>
        <p className={`text-sm font-medium ${isActive ? 'text-emerald-300' : 'text-white/70'}`}>
          {isActive ? t('yourTurn') : player.name}
        </p>
        <p className="text-lg font-bold text-white">{player.score} {t('points')}</p>
      </div>
      {isActive && (
        <div className="w-3 h-3 bg-emerald-400 rounded-full animate-pulse flex-shrink-0"></div>
      )}
    </div>
  )
}
