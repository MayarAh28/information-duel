import type { Category } from '../types'
import { useTranslation } from 'react-i18next'

interface CategoryListProps {
  categories: Category[]
  selectedIds: string[]
  onToggle: (categoryId: string) => void
  showCustomInput: boolean
  customCategoryName: string
  customCategoryType: 'football' | 'other'
  onToggleCustomInput: () => void
  onCustomCategoryNameChange: (name: string) => void
  onCustomCategoryTypeChange: (type: 'football' | 'other') => void
  onAddCustomCategory: () => void
  error?: string
  isRTL?: boolean
}

export function CategoryList({
  categories,
  selectedIds,
  onToggle,
  showCustomInput,
  customCategoryName,
  customCategoryType,
  onToggleCustomInput,
  onCustomCategoryNameChange,
  onCustomCategoryTypeChange,
  onAddCustomCategory,
  error,
  isRTL = true
}: CategoryListProps) {
  const { t } = useTranslation()
  const selectedCount = selectedIds.length
  const textAlign = isRTL ? 'text-right' : 'text-left'

  return (
    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6">
      <div className={`flex items-center justify-between mb-4 ${isRTL ? '' : 'flex-row-reverse'}`}>
        <h2 className="text-xl font-semibold text-white">{t('categorySelection')}</h2>
        <span className={`px-4 py-1 rounded-full text-sm font-medium ${
          selectedCount === 6
            ? 'bg-emerald-500 text-white'
            : 'bg-white/20 text-white'
        }`}>
          {selectedCount}/6
        </span>
      </div>

      {error && (
        <p className={`text-red-300 text-sm mb-4 ${textAlign}`}>{error}</p>
      )}

      {/* Football Categories */}
      <div className="mb-6">
        <h3 className={`text-emerald-300 text-sm font-medium mb-3 ${textAlign}`}>{t('footballCategories')}</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {categories.filter(c => c.isFootball).map(category => (
            <CategoryCard
              key={category.id}
              category={category}
              isSelected={selectedIds.includes(category.id)}
              onToggle={() => onToggle(category.id)}
              disabled={!selectedIds.includes(category.id) && selectedCount >= 6}
            />
          ))}
        </div>
      </div>

      {/* Other Categories */}
      <div className="mb-6">
        <h3 className={`text-emerald-300 text-sm font-medium mb-3 ${textAlign}`}>{t('otherCategories')}</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {categories.filter(c => !c.isFootball).map(category => (
            <CategoryCard
              key={category.id}
              category={category}
              isSelected={selectedIds.includes(category.id)}
              onToggle={() => onToggle(category.id)}
              disabled={!selectedIds.includes(category.id) && selectedCount >= 6}
            />
          ))}
        </div>
      </div>

      {/* Custom Category */}
      {!showCustomInput ? (
        <button
          onClick={onToggleCustomInput}
          className="w-full py-3 border-2 border-dashed border-white/30 rounded-xl text-white/80 hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
          </svg>
          {t('addCustomCategory')}
        </button>
      ) : (
        <div className="bg-white/10 rounded-xl p-4">
          <h4 className={`text-white font-medium mb-3 ${textAlign}`}>{t('customCategory')}</h4>
          <input
            type="text"
            value={customCategoryName}
            onChange={(e) => onCustomCategoryNameChange(e.target.value)}
            placeholder={t('customCategoryName')}
            className={`w-full px-4 py-2 rounded-lg bg-white/20 text-white placeholder-white/50 border border-white/20 mb-3 ${isRTL ? 'text-right' : 'text-left'}`}
          />
          <div className={`flex gap-4 mb-3 ${isRTL ? '' : 'flex-row-reverse justify-end'}`}>
            <label className="flex items-center gap-2 text-white cursor-pointer">
              <input
                type="radio"
                name="customType"
                checked={customCategoryType === 'football'}
                onChange={() => onCustomCategoryTypeChange('football')}
                className="w-4 h-4 accent-emerald-500"
              />
              {t('football')}
            </label>
            <label className="flex items-center gap-2 text-white cursor-pointer">
              <input
                type="radio"
                name="customType"
                checked={customCategoryType === 'other'}
                onChange={() => onCustomCategoryTypeChange('other')}
                className="w-4 h-4 accent-emerald-500"
              />
              {t('other')}
            </label>
          </div>
          <div className="flex gap-2">
            <button
              onClick={onAddCustomCategory}
              disabled={!customCategoryName.trim()}
              className="flex-1 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {t('addCustomCategory')}
            </button>
            <button
              onClick={onToggleCustomInput}
              className="flex-1 py-2 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-colors"
            >
              {t('cancel')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

interface CategoryCardProps {
  category: Category
  isSelected: boolean
  onToggle: () => void
  disabled: boolean
}

function CategoryCard({ category, isSelected, onToggle, disabled }: CategoryCardProps) {
  return (
    <button
      onClick={onToggle}
      disabled={disabled}
      className={`p-3 rounded-xl text-sm font-medium transition-all ${
        isSelected
          ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
          : disabled
          ? 'bg-white/10 text-white/40 cursor-not-allowed'
          : 'bg-white/20 text-white hover:bg-white/30'
      }`}
    >
      {category.name}
    </button>
  )
}
