import axios from 'axios'
import type { Category } from '../types'

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || ''
const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent'

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
})

apiClient.interceptors.request.use((config) => {
  if (API_KEY) {
    config.params = { ...config.params, key: API_KEY }
  }
  return config
})

interface GeneratedQuestion {
  question: string
  answer: string
  points: number
}

interface GeneratedCategory {
  category: string
  questions: GeneratedQuestion[]
}

interface GenerateQuestionsResponse {
  categories: GeneratedCategory[]
}

export type ApiErrorType = 'timeout' | 'network' | 'parse' | 'unknown'

export interface ApiError {
  type: ApiErrorType
  message: string
}

function buildPrompt(categories: Category[]): string {
  const categoryNames = categories.map(c => c.name).join('، ')
  
  return `
أنت مساعد trivia. قم بتوليد 6 أسئلة لكل فئة من الفئات التالية: ${categoryNames}.

المطلوب:
- 6 فئات × 6 أسئلة = 36 سؤال total
- لكل فئة: سؤالان سهلان (200 نقطة)، متوسطان (400 نقطة)، صعبان (600 نقطة)
- الإجابات تكون concise (جملة قصيرة أو كلمة)
- الأسئلة بالعربية
- تنوع في صعوبة الأسئلة داخل كل فئة

أرجع النتيجة بتنسيق JSON فقط هكذا:
{
  "categories": [
    {
      "category": "اسم الفئة",
      "questions": [
        {"question": "السؤال", "answer": "الإجابة", "points": 200},
        {"question": "السؤال", "answer": "الإجابة", "points": 200},
        {"question": "السؤال", "answer": "الإجابة", "points": 400},
        {"question": "السؤال", "answer": "الإجابة", "points": 400},
        {"question": "السؤال", "answer": "الإجابة", "points": 600},
        {"question": "السؤال", "answer": "الإجابة", "points": 600}
      ]
    }
  ]
}
`.trim()
}

function parseResponse(text: string): GenerateQuestionsResponse {
  const jsonMatch = text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) {
    throw new Error('Invalid JSON response')
  }
  return JSON.parse(jsonMatch[0]) as GenerateQuestionsResponse
}

function mapToCategories(
  generated: GenerateQuestionsResponse,
  originalCategories: Category[]
): Category[] {
  return generated.categories.map((genCat) => {
    const original = originalCategories.find(
      (c) => c.name === genCat.category
    )
    
    return {
      id: original?.id || `gen-${genCat.category}`,
      name: genCat.category,
      isFootball: original?.isFootball ?? false,
      isCustom: original?.isCustom ?? false,
      questions: genCat.questions.map((q, idx) => ({
        id: `${genCat.category}-${idx}`,
        question: q.question,
        answer: q.answer,
        points: q.points,
        answered: false
      }))
    }
  })
}

export async function generateQuestions(
  categories: Category[],
  onRetry?: () => void
): Promise<Category[]> {
  const prompt = buildPrompt(categories)
  
  const makeRequest = async (): Promise<Category[]> => {
    const response = await apiClient.post('', {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 8000
      }
    })
    
    const text = response.data.candidates?.[0]?.content?.parts?.[0]?.text
    if (!text) {
      throw new Error('Empty response from API')
    }
    
    const parsed = parseResponse(text)
    
    if (!parsed.categories || parsed.categories.length !== 6) {
      throw new Error('Invalid response structure')
    }
    
    return mapToCategories(parsed, categories)
  }

  // First attempt
  try {
    return await makeRequest()
  } catch {
    // Retry once
    if (onRetry) {
      onRetry()
    }
    
    try {
      return await makeRequest()
    } catch (retryError) {
      const err = retryError as Error
      
      if (axios.isAxiosError(retryError)) {
        if (retryError.code === 'ECONNABORTED') {
          throw { type: 'timeout' as ApiErrorType, message: 'انتهت مهلة الطلب. يرجى المحاولة مرة أخرى.' }
        }
        if (!retryError.response) {
          throw { type: 'network' as ApiErrorType, message: 'خطأ في الاتصال. يرجى التحقق من اتصالك.' }
        }
      }
      
      throw { type: 'unknown' as ApiErrorType, message: err.message || 'حدث خطأ غير متوقع.' }
    }
  }
}
