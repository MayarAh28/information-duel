import type { Player } from '../types'

interface PlayerScoreProps {
  player: Player
  isActive: boolean
}

export function PlayerScore({ player, isActive }: PlayerScoreProps) {
  return (
    <div className={`flex items-center gap-3 px-4 py-2 rounded-xl transition-all ${
      isActive
        ? 'bg-emerald-500/30 border-2 border-emerald-400'
        : 'bg-white/10 border-2 border-transparent'
    }`}>
      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg ${
        isActive ? 'bg-emerald-400 text-emerald-900' : 'bg-white/20 text-white'
      }`}>
        {player.name.charAt(0)}
      </div>
      <div className="flex-1">
        <p className={`text-sm font-medium ${isActive ? 'text-emerald-300' : 'text-white/70'}`}>
          {isActive ? 'دورك' : player.name}
        </p>
        <p className="text-lg font-bold text-white">{player.score} نقطة</p>
      </div>
      {isActive && (
        <div className="w-3 h-3 bg-emerald-400 rounded-full animate-pulse"></div>
      )}
    </div>
  )
}
