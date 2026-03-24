import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { CategoryList } from './CategoryList'
import type { Category } from '../types'

interface SetupScreenProps {
  onStart: (config: {
    gameName: string
    player1Name: string
    player2Name: string
    categories: Category[]
  }) => void
  isRTL?: boolean
}

export function SetupScreen({ onStart, isRTL = true }: SetupScreenProps) {
  const { t } = useTranslation()
  const [gameName, setGameName] = useState('')
  const [player1Name, setPlayer1Name] = useState('')
  const [player2Name, setPlayer2Name] = useState('')
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([])
  const [showCustomInput, setShowCustomInput] = useState(false)
  const [customCategoryName, setCustomCategoryName] = useState('')
  const [customCategoryType, setCustomCategoryType] = useState<'football' | 'other'>('football')
  const [errors, setErrors] = useState<{
    gameName?: string
    player1Name?: string
    player2Name?: string
    categories?: string
  }>({})
  const [rulesOpen, setRulesOpen] = useState(false)

  useEffect(() => {
    const defaultCategories: Category[] = [
      { id: '1', name: t('englishPremierLeague'), isFootball: true, isCustom: false, questions: [] },
      { id: '2', name: t('spanishLaLiga'), isFootball: true, isCustom: false, questions: [] },
      { id: '3', name: t('italianSerieA'), isFootball: true, isCustom: false, questions: [] },
      { id: '4', name: t('germanBundesliga'), isFootball: true, isCustom: false, questions: [] },
      { id: '5', name: t('frenchLigue1'), isFootball: true, isCustom: false, questions: [] },
      { id: '6', name: t('worldCup'), isFootball: true, isCustom: false, questions: [] },
      { id: '7', name: t('uefaChampionsLeague'), isFootball: true, isCustom: false, questions: [] },
      { id: '8', name: t('arabNationalTeams'), isFootball: true, isCustom: false, questions: [] },
      { id: '9', name: t('history'), isFootball: false, isCustom: false, questions: [] },
      { id: '10', name: t('geography'), isFootball: false, isCustom: false, questions: [] },
      { id: '11', name: t('science'), isFootball: false, isCustom: false, questions: [] },
      { id: '12', name: t('cinema'), isFootball: false, isCustom: false, questions: [] },
      { id: '13', name: t('music'), isFootball: false, isCustom: false, questions: [] },
      { id: '14', name: t('generalSports'), isFootball: false, isCustom: false, questions: [] },
    ]
    setCategories(defaultCategories)
  }, [t])

  const handleCategoryToggle = (categoryId: string) => {
    if (selectedCategoryIds.includes(categoryId)) {
      setSelectedCategoryIds(prev => prev.filter(id => id !== categoryId))
    } else if (selectedCategoryIds.length < 6) {
      setSelectedCategoryIds(prev => [...prev, categoryId])
    }
  }

  const handleAddCustomCategory = () => {
    if (customCategoryName.trim()) {
      const newCategory: Category = {
        id: `custom-${Date.now()}`,
        name: customCategoryName.trim(),
        isFootball: customCategoryType === 'football',
        isCustom: true,
        questions: []
      }
      setCategories(prev => [...prev, newCategory])
      setCustomCategoryName('')
      setShowCustomInput(false)
    }
  }

  const validateForm = (): boolean => {
    const newErrors: typeof errors = {}
    if (!gameName.trim()) newErrors.gameName = t('pleaseEnterGameName')
    if (!player1Name.trim()) newErrors.player1Name = t('pleaseEnterPlayer1Name')
    if (!player2Name.trim()) newErrors.player2Name = t('pleaseEnterPlayer2Name')
    if (selectedCategoryIds.length !== 6) newErrors.categories = t('pleaseSelectSixCategories')
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleStart = () => {
    if (!validateForm()) return
    const selectedCategories = categories.filter(cat => selectedCategoryIds.includes(cat.id))
    onStart({
      gameName: gameName.trim(),
      player1Name: player1Name.trim(),
      player2Name: player2Name.trim(),
      categories: selectedCategories
    })
  }

  const isFormValid =
    gameName.trim() !== '' &&
    player1Name.trim() !== '' &&
    player2Name.trim() !== '' &&
    selectedCategoryIds.length === 6

  const textAlign = isRTL ? 'text-right' : 'text-left'

  const rules = [
    { icon: '🎯', key: 'rule1' },
    { icon: '🏆', key: 'rule2' },
    { icon: '⏱️', key: 'rule3' },
    { icon: '💡', key: 'rule4' },
    { icon: '🔄', key: 'rule5' },
    { icon: '🏁', key: 'rule6' },
  ]

  return (
    <div className="pt-20 min-h-screen bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 p-6">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">{t('appName')}</h1>
          <p className="text-emerald-200">{t('setupHeader')}</p>
        </div>

        {/* Game Rules Section */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl mb-6 overflow-hidden">
          <button
            onClick={() => setRulesOpen(prev => !prev)}
            className={`w-full px-6 py-4 flex items-center justify-between hover:bg-white/5 transition-colors ${isRTL ? 'flex-row' : 'flex-row-reverse'}`}
          >
            <div className={`flex items-center gap-3 ${isRTL ? '' : 'flex-row-reverse'}`}>
              <span className="text-2xl">📋</span>
              <h2 className="text-xl font-semibold text-white">{t('gameRules')}</h2>
            </div>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className={`h-5 w-5 text-emerald-300 transition-transform duration-300 ${rulesOpen ? 'rotate-180' : ''}`}
              fill="none" viewBox="0 0 24 24" stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {rulesOpen && (
            <div className="px-6 pb-6">
              <div className="h-px bg-white/10 mb-5" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {rules.map((rule) => (
                  <div
                    key={rule.key}
                    className={`flex items-start gap-3 bg-white/5 rounded-xl p-4 ${isRTL ? 'flex-row' : 'flex-row-reverse text-right'}`}
                  >
                    <span className="text-2xl flex-shrink-0 mt-0.5">{rule.icon}</span>
                    <p className={`text-white/85 text-sm leading-relaxed ${textAlign}`}>
                      {t(rule.key)}
                    </p>
                  </div>
                ))}
              </div>

              {/* Points table */}
              <div className="mt-5">
                <h3 className={`text-emerald-300 text-sm font-semibold mb-3 ${textAlign}`}>{t('pointsSystem')}</h3>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { points: 200, label: t('easyQuestion'), color: 'bg-emerald-600/40 border-emerald-500/50' },
                    { points: 400, label: t('mediumQuestion'), color: 'bg-yellow-600/40 border-yellow-500/50' },
                    { points: 600, label: t('hardQuestion'), color: 'bg-red-600/40 border-red-500/50' },
                  ].map(({ points, label, color }) => (
                    <div key={points} className={`${color} border rounded-xl p-3 text-center`}>
                      <p className="text-white font-bold text-lg">{points}</p>
                      <p className="text-white/70 text-xs mt-1">{label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Setup Form */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 mb-6">
          <h2 className={`text-xl font-semibold text-white mb-4 ${textAlign}`}>{t('gameInfo')}</h2>

          <div className="grid gap-4">
            {/* Game Name */}
            <div>
              <label className={`block text-white mb-2 font-medium ${textAlign}`}>{t('gameName')}</label>
              <input
                type="text"
                value={gameName}
                onChange={(e) => setGameName(e.target.value)}
                placeholder={t('enterGameName')}
                className={`w-full px-4 py-3 rounded-xl bg-white/20 text-white placeholder-white/50 border-2 transition-colors ${
                  errors.gameName ? 'border-red-400' : 'border-white/10 focus:border-emerald-400'
                } ${isRTL ? 'text-right' : 'text-left'}`}
              />
              {errors.gameName && (
                <p className={`text-red-300 text-sm mt-1 ${textAlign}`}>{errors.gameName}</p>
              )}
            </div>

            {/* Player Names */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={`block text-white mb-2 font-medium ${textAlign}`}>{t('player1Name')}</label>
                <input
                  type="text"
                  value={player1Name}
                  onChange={(e) => setPlayer1Name(e.target.value)}
                  placeholder={t('enterPlayer1Name')}
                  className={`w-full px-4 py-3 rounded-xl bg-white/20 text-white placeholder-white/50 border-2 transition-colors ${
                    errors.player1Name ? 'border-red-400' : 'border-white/10 focus:border-emerald-400'
                  } ${isRTL ? 'text-right' : 'text-left'}`}
                />
                {errors.player1Name && (
                  <p className={`text-red-300 text-sm mt-1 ${textAlign}`}>{errors.player1Name}</p>
                )}
              </div>
              <div>
                <label className={`block text-white mb-2 font-medium ${textAlign}`}>{t('player2Name')}</label>
                <input
                  type="text"
                  value={player2Name}
                  onChange={(e) => setPlayer2Name(e.target.value)}
                  placeholder={t('enterPlayer2Name')}
                  className={`w-full px-4 py-3 rounded-xl bg-white/20 text-white placeholder-white/50 border-2 transition-colors ${
                    errors.player2Name ? 'border-red-400' : 'border-white/10 focus:border-emerald-400'
                  } ${isRTL ? 'text-right' : 'text-left'}`}
                />
                {errors.player2Name && (
                  <p className={`text-red-300 text-sm mt-1 ${textAlign}`}>{errors.player2Name}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Category Selection */}
        <CategoryList
          categories={categories}
          selectedIds={selectedCategoryIds}
          onToggle={handleCategoryToggle}
          showCustomInput={showCustomInput}
          customCategoryName={customCategoryName}
          customCategoryType={customCategoryType}
          onToggleCustomInput={() => setShowCustomInput(!showCustomInput)}
          onCustomCategoryNameChange={setCustomCategoryName}
          onCustomCategoryTypeChange={setCustomCategoryType}
          onAddCustomCategory={handleAddCustomCategory}
          error={errors.categories}
          isRTL={isRTL}
        />

        {/* Start Button */}
        <div className="mt-8">
          <button
            onClick={handleStart}
            disabled={!isFormValid}
            className={`w-full py-4 rounded-xl text-xl font-bold transition-all transform ${
              isFormValid
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600 hover:scale-[1.02] shadow-lg shadow-emerald-500/30'
                : 'bg-white/20 text-white/50 cursor-not-allowed'
            }`}
          >
            {t('startGame')}
          </button>

          {!isFormValid && (
            <p className={`text-center text-white/70 mt-3 ${textAlign}`}>
              {!gameName.trim() && t('enterGameNamePrompt')}
              {!player1Name.trim() && t('enterPlayer1NamePrompt')}
              {!player2Name.trim() && t('enterPlayer2NamePrompt')}
              {selectedCategoryIds.length !== 6 && t('selectCategoriesPrompt').replace('{count}', (6 - selectedCategoryIds.length).toString())}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
