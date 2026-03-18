import { useTranslation } from 'react-i18next'

interface LoadingScreenProps {
  message?: string
}

export function LoadingScreen({ 
  message = 'loading' 
}: LoadingScreenProps) {
  const { t } = useTranslation()
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 flex flex-col items-center justify-center p-6">
      <div className="text-center">
        {/* Spinner */}
        <div className="relative w-24 h-24 mx-auto mb-8">
          <div className="absolute inset-0 border-4 border-white/20 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-transparent border-t-emerald-400 rounded-full animate-spin"></div>
          <div className="absolute inset-2 border-4 border-transparent border-t-teal-300 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '0.8s' }}></div>
        </div>
        
         <h2 className="text-2xl font-bold text-white mb-2">{t('appName')}</h2>
         <p className="text-emerald-200 text-lg animate-pulse">{t(message)}</p>
        
        <div className="mt-8 flex justify-center gap-2">
          <span className="w-3 h-3 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></span>
          <span className="w-3 h-3 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }}></span>
          <span className="w-3 h-3 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></span>
        </div>
      </div>
    </div>
  )
}
