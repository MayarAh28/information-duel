import { useState } from 'react'
import { CategoryList } from './CategoryList'
import type { Category } from '../types'

interface SetupScreenProps {
  onStart: (config: {
    gameName: string
    player1Name: string
    player2Name: string
    categories: Category[]
  }) => void
}

const DEFAULT_CATEGORIES: Category[] = [
  // Football categories (8)
  { id: '1', name: 'الدوري الإنجليزي', isFootball: true, isCustom: false, questions: [] },
  { id: '2', name: 'الدوري الإسباني', isFootball: true, isCustom: false, questions: [] },
  { id: '3', name: 'الدوري الإيطالي', isFootball: true, isCustom: false, questions: [] },
  { id: '4', name: 'الدوري الألماني', isFootball: true, isCustom: false, questions: [] },
  { id: '5', name: 'الدوري الفرنسي', isFootball: true, isCustom: false, questions: [] },
  { id: '6', name: 'كأس العالم', isFootball: true, isCustom: false, questions: [] },
  { id: '7', name: 'دوري أبطال أوروبا', isFootball: true, isCustom: false, questions: [] },
  { id: '8', name: 'المنتخبات العربية', isFootball: true, isCustom: false, questions: [] },
  // Non-football categories (6)
  { id: '9', name: 'التاريخ', isFootball: false, isCustom: false, questions: [] },
  { id: '10', name: 'الجغرافيا', isFootball: false, isCustom: false, questions: [] },
  { id: '11', name: 'العلوم', isFootball: false, isCustom: false, questions: [] },
  { id: '12', name: 'السينما', isFootball: false, isCustom: false, questions: [] },
  { id: '13', name: 'الموسيقى', isFootball: false, isCustom: false, questions: [] },
  { id: '14', name: 'الرياضة العامة', isFootball: false, isCustom: false, questions: [] },
]

export function SetupScreen({ onStart }: SetupScreenProps) {
  const [gameName, setGameName] = useState('')
  const [player1Name, setPlayer1Name] = useState('')
  const [player2Name, setPlayer2Name] = useState('')
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES)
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

    if (!gameName.trim()) {
      newErrors.gameName = 'يرجى إدخال اسم اللعبة'
    }
    if (!player1Name.trim()) {
      newErrors.player1Name = 'يرجى إدخال اسم اللاعب الأول'
    }
    if (!player2Name.trim()) {
      newErrors.player2Name = 'يرجى إدخال اسم اللاعب الثاني'
    }
    if (selectedCategoryIds.length !== 6) {
      newErrors.categories = 'يرجى اختيار 6 فئات بالضبط'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleStart = () => {
    if (!validateForm()) return

    const selectedCategories = categories.filter(cat =>
      selectedCategoryIds.includes(cat.id)
    )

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">مبارزة المعلومات</h1>
          <p className="text-emerald-200">حدد إعدادات اللعبة للبدء</p>
        </div>

        {/* Setup Form */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 mb-6">
          <h2 className="text-xl font-semibold text-white mb-4">معلومات اللعبة</h2>
          
          <div className="grid gap-4">
            {/* Game Name */}
            <div>
              <label className="block text-white mb-2 font-medium">اسم اللعبة</label>
              <input
                type="text"
                value={gameName}
                onChange={(e) => setGameName(e.target.value)}
                placeholder="أدخل اسم اللعبة"
                className={`w-full px-4 py-3 rounded-xl bg-white/20 text-white placeholder-white/50 border-2 transition-colors ${
                  errors.gameName ? 'border-red-400' : 'border-white/10 focus:border-emerald-400'
                }`}
                dir="rtl"
              />
              {errors.gameName && (
                <p className="text-red-300 text-sm mt-1">{errors.gameName}</p>
              )}
            </div>

            {/* Player Names */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-white mb-2 font-medium">اسم اللاعب الأول</label>
                <input
                  type="text"
                  value={player1Name}
                  onChange={(e) => setPlayer1Name(e.target.value)}
                  placeholder="أدخل اسم اللاعب الأول"
                  className={`w-full px-4 py-3 rounded-xl bg-white/20 text-white placeholder-white/50 border-2 transition-colors ${
                    errors.player1Name ? 'border-red-400' : 'border-white/10 focus:border-emerald-400'
                  }`}
                  dir="rtl"
                />
                {errors.player1Name && (
                  <p className="text-red-300 text-sm mt-1">{errors.player1Name}</p>
                )}
              </div>
              <div>
                <label className="block text-white mb-2 font-medium">اسم اللاعب الثاني</label>
                <input
                  type="text"
                  value={player2Name}
                  onChange={(e) => setPlayer2Name(e.target.value)}
                  placeholder="أدخل اسم اللاعب الثاني"
                  className={`w-full px-4 py-3 rounded-xl bg-white/20 text-white placeholder-white/50 border-2 transition-colors ${
                    errors.player2Name ? 'border-red-400' : 'border-white/10 focus:border-emerald-400'
                  }`}
                  dir="rtl"
                />
                {errors.player2Name && (
                  <p className="text-red-300 text-sm mt-1">{errors.player2Name}</p>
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
            ابدأ اللعبة
          </button>
          
          {!isFormValid && (
            <p className="text-center text-white/70 mt-3">
              {!gameName.trim() && 'أدخل اسم اللعبة، '}
              {!player1Name.trim() && 'أدخل اسم اللاعب الأول، '}
              {!player2Name.trim() && 'أدخل اسم اللاعب الثاني، '}
              {selectedCategoryIds.length !== 6 && `اختر ${6 - selectedCategoryIds.length} فئات أخرى`}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
