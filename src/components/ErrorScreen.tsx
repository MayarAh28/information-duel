import { useTranslation } from 'react-i18next'

interface ErrorScreenProps {
  message: string
  onRetry: () => void
  retryCount?: number
}

export function ErrorScreen({ 
  message, 
  onRetry, 
  retryCount = 0 
}: ErrorScreenProps) {
  const { t } = useTranslation()
  const canRetry = retryCount < 2
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-red-900 via-rose-900 to-orange-900 flex flex-col items-center justify-center p-6">
      <div className="text-center max-w-md">
        {/* Error Icon */}
        <div className="w-24 h-24 mx-auto mb-6 bg-white/10 rounded-full flex items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-red-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        
        <h2 className="text-2xl font-bold text-white mb-3">{t('unexpectedError')}</h2>
        <p className="text-red-200 text-lg mb-8">{message}</p>
        
        {canRetry ? (
          <button
            onClick={onRetry}
            className="px-8 py-3 bg-white text-red-900 rounded-xl font-bold hover:bg-red-50 transition-colors"
          >
            {t('retry')}
          </button>
        ) : (
          <p className="text-red-300 text-sm">
            {t('unexpectedError')}
          </p>
        )}
      </div>
    </div>
  )
}
