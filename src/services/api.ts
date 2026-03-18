import axios from "axios";
import type { Category } from "../types";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || "";
const BASE_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 120000,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  if (API_KEY) {
    config.params = { ...config.params, key: API_KEY };
  }
  return config;
});

interface GeneratedQuestion {
  question: string;
  answer: string;
  points: number;
}

interface GeneratedCategory {
  category: string;
  questions: GeneratedQuestion[];
}

interface GenerateQuestionsResponse {
  categories: GeneratedCategory[];
}

export type ApiErrorType =
  | "timeout"
  | "network"
  | "rate_limit"
  | "parse"
  | "unknown";

export interface ApiError {
  type: ApiErrorType;
  message: string;
}

function buildPromptArabic(categories: Category[]): string {
  const categoryNames = categories.map((c) => c.name).join("، ");

  return `
أنت مساعد trivia. قم بتوليد 6 أسئلة لكل فئة من الفئات التالية: ${categoryNames}.

المطلوب:
- 6 فئات × 6 أسئلة = 36 سؤال total
- لكل فئة: سؤالان (200 نقطة)، سؤالان (400 نقطة)، سؤالان (600 نقطة)
- الإجابات تكون concise (جملة قصيرة أو كلمة)
- جميع الأسئلة والإجابات بالعربية فقط
- تنوع في صعوبة الأسئلة داخل كل فئة

أرجع النتيجة بتنسيق JSON فقط هكذا بدون أي نص إضافي:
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
`.trim();
}

function buildPromptEnglish(categories: Category[]): string {
  const categoryNames = categories.map((c) => c.name).join(", ");

  return `
You are a trivia assistant. Generate 6 questions for each of the following categories: ${categoryNames}.

Requirements:
- 6 categories × 6 questions = 36 questions total
- For each category: 2 questions (200 points), 2 questions (400 points), 2 questions (600 points)
- Answers must be concise (a short sentence or a single word/name)
- All questions and answers must be in English only
- Vary the difficulty within each category

Return the result as JSON only, with no additional text:
{
  "categories": [
    {
      "category": "Category Name",
      "questions": [
        {"question": "The question", "answer": "The answer", "points": 200},
        {"question": "The question", "answer": "The answer", "points": 200},
        {"question": "The question", "answer": "The answer", "points": 400},
        {"question": "The question", "answer": "The answer", "points": 400},
        {"question": "The question", "answer": "The answer", "points": 600},
        {"question": "The question", "answer": "The answer", "points": 600}
      ]
    }
  ]
}
`.trim();
}

function parseResponse(text: string): GenerateQuestionsResponse {
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Invalid JSON response");
  }
  return JSON.parse(jsonMatch[0]) as GenerateQuestionsResponse;
}

function mapToCategories(
  generated: GenerateQuestionsResponse,
  originalCategories: Category[]
): Category[] {
  return generated.categories.map((genCat) => {
    const original = originalCategories.find((c) => c.name === genCat.category);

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
        answered: false,
        selected: false,
      })),
    };
  });
}

export async function generateQuestions(
  categories: Category[],
  language: string = 'ar',
  onRetry?: () => void
): Promise<Category[]> {
  const prompt = language === 'en'
    ? buildPromptEnglish(categories)
    : buildPromptArabic(categories);

  const makeRequest = async (): Promise<Category[]> => {
    const response = await apiClient.post("", {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 8000,
      },
    });

    const text = response.data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      throw new Error("Empty response from API");
    }

    const parsed = parseResponse(text);

    if (!parsed.categories || parsed.categories.length !== 6) {
      throw new Error("Invalid response structure");
    }

    return mapToCategories(parsed, categories);
  };

  // First attempt
  try {
    return await makeRequest();
  } catch {
    if (onRetry) onRetry();
    await wait(120000);
    try {
      return await makeRequest();
    } catch (retryError) {
      const err = retryError as Error;

      if (axios.isAxiosError(retryError)) {
        if (retryError.code === "ECONNABORTED") {
          throw {
            type: "timeout" as ApiErrorType,
            message: language === 'en'
              ? "Request timed out. Please try again."
              : "انتهت مهلة الطلب. يرجى المحاولة مرة أخرى.",
          };
        }
        if (!retryError.response) {
          throw {
            type: "network" as ApiErrorType,
            message: language === 'en'
              ? "Connection error. Please check your internet connection."
              : "خطأ في الاتصال. يرجى التحقق من اتصالك.",
          };
        }
        if (retryError.response.status === 429) {
          throw {
            type: "rate_limit" as ApiErrorType,
            message: language === 'en'
              ? "Request limit exceeded. Please wait a moment and try again."
              : "تم تجاوز الحد المسموح من الطلبات. يرجى الانتظار قليلاً والمحاولة مرة أخرى.",
          };
        }
      }

      throw {
        type: "unknown" as ApiErrorType,
        message: err.message || (language === 'en' ? "An unexpected error occurred." : "حدث خطأ غير متوقع."),
      };
    }
  }
}
