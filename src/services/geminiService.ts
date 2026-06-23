import { GoogleGenAI } from '@google/genai';
import { collection, doc, setDoc, getDoc, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import crypto from 'crypto';

/**
 * Interface representing the structure of a dynamic chat turn
 */
export interface ChatTurn {
  role: 'user' | 'model';
  text: string;
  image?: string; // Base64 data-URL
}

/**
 * Interface representing active image inputs for Gemini multimodal capability
 */
export interface GeminiImageAttachment {
  mimeType: string;
  data: string; // Base64 chunk
}

/**
 * Internal interface for cache entries stored in memory or Firestore
 */
interface CacheEntry {
  type: 'chat' | 'exam';
  response: string; // Direct output text or serialized JSON string
  originalStudentName?: string;
  subject?: string;
  createdAt: string;
}

// Global in-memory cache fallback for immediate retrieval and offline stability
const memoryCache = new Map<string, CacheEntry>();

/**
 * Normalizes text, specifically tailored for Arabic language syntax, 
 * to maximize cache hit rates for slight phrasing variations or diacritics.
 */
function normalizeArabicText(text: string): string {
  if (!text) return '';
  let normalized = text.trim().toLowerCase();
  
  // Remove Arabic diacritics (harakat/vowels)
  normalized = normalized.replace(/[\u064B-\u0652]/g, "");
  
  // Normalize variations of Alif to simple bare Alif
  normalized = normalized.replace(/[أإآ]/g, "ا");
  
  // Normalize Yeh / Alef Maksura
  normalized = normalized.replace(/ى/g, "ي");
  
  // Normalize Teh Marbuta to Heh
  normalized = normalized.replace(/ة/g, "ه");
  
  // Remove punctuation, question marks, and excessive whitespace
  normalized = normalized.replace(/[؟?\.،,!\-_\s=]+/g, " ");
  
  return normalized.trim();
}

/**
 * Dynamic customize function to replace original student's name in a cached 
 * response text with the current querying student's name.
 */
function customizeCachedResponse(response: string, originalName: string, currentName: string): string {
  if (!originalName || !currentName || originalName === currentName) {
    return response;
  }
  // Safe Regex Escape
  const escapedName = originalName.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
  const regex = new RegExp(escapedName, 'g');
  return response.replace(regex, currentName);
}

/**
 * Computes deterministic unique hash strings for base64 images
 */
function computeHash(data: string): string {
  if (!data) return '';
  return crypto.createHash('sha256').update(data).digest('hex');
}

/**
 * Tries parsing Firestore document cache safely to avoid blocking/crashing
 */
async function getFirestoreCache(cacheKey: string): Promise<CacheEntry | null> {
  try {
    const docRef = doc(db, 'ai_cached_responses', cacheKey);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return snap.data() as CacheEntry;
    }
  } catch (error) {
    console.warn('[Gemini Cache Manager] Firestore cache load failed / bypass:', error);
  }
  return null;
}

/**
 * Persists cache entry in Firestore database safely
 */
async function setFirestoreCache(cacheKey: string, entry: CacheEntry): Promise<void> {
  try {
    const docRef = doc(db, 'ai_cached_responses', cacheKey);
    await setDoc(docRef, entry);
    console.log(`[Gemini Cache Manager] Persisted cache key "${cacheKey}" successfully in Firestore.`);
  } catch (error) {
    console.warn('[Gemini Cache Manager] Firestore cache write failed (will use memory cache only):', error);
  }
}

/**
 * Internal interface for the low-level failover request
 */
interface GenericGeminiParams {
  model: string;
  contents: any;
  config?: any;
}

/**
 * Gemini API Failover & Rotation Service
 * Designed to seamlessly rotate between the primary and 5 backup API keys
 * when quota limits, rate limits, or transient connection issues occur.
 */
export class GeminiService {
  /**
   * Scans and yields all valid, non-placeholder, non-empty Gemini API keys from variables.
   * Prioritizes the primary, then checks backup keys 1 through 5.
   */
  public static getValidApiKeys(): string[] {
    const candidateKeys = [
      process.env.GEMINI_API_KEY,
      process.env.GEMINI_API_KEY_1,
      process.env.GEMINI_API_KEY_2,
      process.env.GEMINI_API_KEY_3,
      process.env.GEMINI_API_KEY_4,
      process.env.GEMINI_API_KEY_5,
    ];

    return candidateKeys.filter((k): k is string => {
      if (!k || typeof k !== 'string') return false;
      const trimmed = k.trim();
      if (trimmed === '') return false;
      if (trimmed === 'MY_GEMINI_API_KEY') return false;
      if (trimmed.startsWith('MY_GEMINI_API_KEY_')) return false;
      return true;
    });
  }

  /**
   * Checks if there's any active Gemini API Key available.
   */
  public static hasActiveKeys(): boolean {
    return this.getValidApiKeys().length > 0;
  }

  /**
   * Executes a Gemini API call, performing automatic failover mechanism across all configured keys.
   */
  public static async executeWithFailover(params: GenericGeminiParams): Promise<any> {
    const keys = this.getValidApiKeys();
    if (keys.length === 0) {
      throw new Error('No active Google Gemini API keys found configured in the environment.');
    }

    let lastError: any = null;

    for (let index = 0; index < keys.length; index++) {
      const activeKey = keys[index];
      try {
        console.log(`[Gemini Service Service] Attempting request using Key ${index + 1} of ${keys.length}...`);
        
        const ai = new GoogleGenAI({
          apiKey: activeKey,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build-service'
            }
          }
        });

        const response = await ai.models.generateContent({
          model: params.model,
          contents: params.contents,
          config: params.config
        });

        console.log(`[Gemini Service Service] Key ${index + 1} executed successfully!`);
        return response;
      } catch (err: any) {
        console.error(`[Gemini Service Service] Key ${index + 1} failed:`, err.message || err);
        lastError = err;
      }
    }

    throw lastError || new Error('All configured Google Gemini API keys failed to generate content.');
  }

  /**
   * Generates a structural and highly personalized academic exam
   */
  public static async generateAcademicExam(
    topic: string,
    gradeLevel: string,
    count: number
  ): Promise<any> {
    const questionCount = count || 3;
    const normalizedTopic = normalizeArabicText(topic);
    const normalizedGrade = normalizeArabicText(gradeLevel);
    const cacheKey = `exam_${normalizedTopic}_${normalizedGrade}_${questionCount}`;

    // 1. Try to load from internal in-memory cache
    if (memoryCache.has(cacheKey)) {
      console.log(`[Gemini Cache Service] In-memory cache hit for exam: ${cacheKey}`);
      const entry = memoryCache.get(cacheKey)!;
      try {
        return JSON.parse(entry.response);
      } catch (err) {
        console.warn('Failed parsing in-memory cached exam response, resetting cache:', err);
        memoryCache.delete(cacheKey);
      }
    }

    // 2. Try to load from firestore cache
    const firestoreEntry = await getFirestoreCache(cacheKey);
    if (firestoreEntry) {
      console.log(`[Gemini Cache Service] Firestore cache hit for exam: ${cacheKey}`);
      memoryCache.set(cacheKey, firestoreEntry);
      try {
        return JSON.parse(firestoreEntry.response);
      } catch (err) {
        console.warn('Failed parsing Firestore cached exam response:', err);
      }
    }

    const prompt = `أنت خبير تربوي ومدرس محترف. قم بإنشاء اختبار ذكي باللغة العربية الفصحى عن موضوع "${topic}" للفئة العمرية/الصف "${gradeLevel}".
الاختبار يجب أن يحتوي على عدد ${questionCount} أسئلة متنوعة: بعضها اختيار من متعدد (mcq) وبعضها سؤال مقالي (essay).
يرجى صياغة النتيجة وإرجاعها ككائن JSON نظيف تماماً ومطابق للهيكل التالي بدون أي هوامش نصية خارج كود الـ JSON أو محاذاة غريبة:
{
  "title": "عنوان موجه وجذاب للاختبار",
  "duration": 20, // الوقت بالدقائق كعدد صحيح
  "questions": [
    {
      "id": "فريد ومميز تلقائيا",
      "text": "السؤال هنا باسلوب مشوق",
      "type": "mcq", // أو "essay"
      "options": ["الخيار 1", "الخيار 2", "الخيار 3", "الخيار 4"], // فقط عند كون النوع mcq
      "correctAnswer": "الخيار الصحيح المطابق تماماً لأحد الخيارات" // فقط عند كون النوع mcq
    }
  ]
}`;

    const response = await this.executeWithFailover({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    if (!response.text) {
      throw new Error('Gemini API returned an empty text payload.');
    }

    const parsedJson = JSON.parse(response.text);

    // Only cache if parsing is successful and contains valid exam questions
    if (parsedJson && Array.isArray(parsedJson.questions)) {
      const entry: CacheEntry = {
        type: 'exam',
        response: response.text,
        createdAt: new Date().toISOString()
      };
      memoryCache.set(cacheKey, entry);
      await setFirestoreCache(cacheKey, entry);
    }

    return parsedJson;
  }

  /**
   * Multimodal Smart Academic Tutor with intelligent, context-aware history management
   */
  public static async speakWithSmartTeacher(params: {
    history: ChatTurn[];
    message: string;
    subject: string;
    studentName: string;
    image: GeminiImageAttachment | null;
    unit?: string;
    lesson?: string;
  }): Promise<string> {
    const { history, message, subject, studentName, image, unit, lesson } = params;

    // Normalize text queries to maximize cache hit rates
    const normalizedMessage = normalizeArabicText(message);
    const normalizedSubject = normalizeArabicText(subject);
    let imageHash = '';
    if (image && image.data) {
      imageHash = computeHash(image.data);
    }

    // Determine deterministic cache key - include unit and lesson if present
    const cacheKey = imageHash 
      ? `chat_img_${imageHash}_${normalizedMessage}`
      : `chat_txt_${normalizedSubject}_${unit || ''}_${lesson || ''}_${normalizedMessage}`;

    // 1. Try to load from internal in-memory cache
    if (memoryCache.has(cacheKey)) {
      console.log(`[Gemini Cache Service] In-memory cache hit for teacher question: ${cacheKey}`);
      const entry = memoryCache.get(cacheKey)!;
      return customizeCachedResponse(entry.response, entry.originalStudentName || '', studentName);
    }

    // 2. Try to load from firestore cache
    const firestoreEntry = await getFirestoreCache(cacheKey);
    if (firestoreEntry) {
      console.log(`[Gemini Cache Service] Firestore cache hit for teacher question: ${cacheKey}`);
      memoryCache.set(cacheKey, firestoreEntry);
      return customizeCachedResponse(firestoreEntry.response, firestoreEntry.originalStudentName || '', studentName);
    }

    // Fetch textbook content from database for specific grounding
    let textbookContent = '';
    try {
      const subjectsSnap = await getDocs(collection(db, 'subjects'));
      subjectsSnap.forEach(d => {
        const subData = d.data();
        if (subData && subData.name && normalizeArabicText(subData.name) === normalizeArabicText(subject)) {
          textbookContent = subData.textbookContent || '';
        }
      });
    } catch (e) {
      console.warn('[Gemini Service] Could not fetch textbook grounding for subject:', subject, e);
    }

    let systemInstruction = `أنت معلم ذكي وخبير تربوي عطوف وودود جداً يدعى "المعلم رائد الذكي".
تقوم بالإجابة على استفسارات الطلاب في مادة "${subject || 'العلوم والبرمجة'}" باللغة العربية الفصحى.
أنت حريص على تشجيع الطالب وتحفيزه بشكل دائم (مثل: "يا بني البطل"، "أحسنت يا بني"، "سؤال ذكي ورائع").
قدم شروحاً مفصلة، أمثلة توضيحية من الحياة اليومية، وحلولاً ملخصة خطوة بخطوة للمسائل العلمية، الرياضيات، أو قواعد اللغات.
إذا قام الطالب برفع صورة مع السؤال، يرجى تحليل الصورة بدقة (مثل شرح الرسوم التخطيطية، حل المسائل المسطرة بداخلها، أو الترجمة وتفسير المخططات) وربطها بالمادة العلمية المحددة.
خاطب الطالب باسمه: "${studentName || 'بني العزيز'}".`;

    if (unit || lesson) {
      systemInstruction += `\n\n🎯 تركيز وسياق الطالب الحالي:`;
      if (unit) systemInstruction += `\n- الوحدة التعليمية المحددة: ${unit}`;
      if (lesson) systemInstruction += `\n- الدرس الأكاديمي المختار: ${lesson}`;
      systemInstruction += `\nعليك صياغة الإجابة لتكون متمحورة تماماً حول هذا الجزء الفصلي المحدد من المنهج وتلائم تعاريفه ومفاهيمه.`;
    }

    if (textbookContent) {
      systemInstruction += `\n\nهام جداً ومقدس: لقد رفع لك مدير النظام المحتوى الكامل لكتاب هذه المادة التعليمي الحقيقي، ويجب عليك بالكامل تفضيل الإجابة واشتقاقها من هذا المنهج المعتمد أدناه والإجابة بدقة متناهية بناءً عليه، ولا تخترع معلومات عشوائية قد تشوش على الطالب:
------
المحتوى التعليمي وتحليل الكتاب المعتمد للمادة:
${textbookContent}
------`;
    }

    // Map conversation turns and skip empty entries to fulfill Gemini requirements
    const rawTurns: any[] = [];
    if (history && Array.isArray(history)) {
      for (const h of history) {
        if (h && typeof h.text === 'string' && h.text.trim()) {
          rawTurns.push({
            role: h.role === 'user' ? 'user' : 'model',
            parts: [{ text: h.text }]
          });
        }
      }
    }

    // Append our latest turn
    const lastParts: any[] = [];
    if (image && image.data) {
      lastParts.push({
        inlineData: {
          mimeType: image.mimeType || 'image/jpeg',
          data: image.data
        }
      });
    }
    lastParts.push({ text: message || 'قم بتحليل هذه الصورة المرفقة والإجابة عنها بموجب محتواها الأكاديمي.' });

    rawTurns.push({
      role: 'user',
      parts: lastParts
    });

    // Clean up contiguous turns of the same role (merging their part lists)
    const sanitizedContents: any[] = [];
    for (const turn of rawTurns) {
      if (sanitizedContents.length === 0) {
        if (turn.role === 'user') {
          sanitizedContents.push(turn);
        }
      } else {
        const lastTurn = sanitizedContents[sanitizedContents.length - 1];
        if (lastTurn.role === turn.role) {
          lastTurn.parts.push(...turn.parts);
        } else {
          sanitizedContents.push(turn);
        }
      }
    }

    const response = await this.executeWithFailover({
      model: 'gemini-3.5-flash',
      contents: sanitizedContents,
      config: {
        systemInstruction
      }
    });

    const replyText = response.text || 'عذراً يا بني، لم أستطع استيعاب الفكرة بشكل كامل، أعد صياغة سؤالك مجدداً.';

    // Save to cache only for valid/real answers
    if (response.text && replyText !== 'عذراً يا بني، لم أستطع استيعاب الفكرة بشكل كامل، أعد صياغة سؤالك مجدداً.') {
      const entry: CacheEntry = {
        type: 'chat',
        response: replyText,
        originalStudentName: studentName,
        subject,
        createdAt: new Date().toISOString()
      };
      memoryCache.set(cacheKey, entry);
      await setFirestoreCache(cacheKey, entry);
    }

    return replyText;
  }

  /**
   * Analyzes an educational textbook (PDF or txt) and extracts its conceptual layout
   */
  public static async analyzeTextbook(
    base64Data: string,
    mimeType: string
  ): Promise<string> {
    const prompt = `أنت خبير مناهج تعليمية ومحلل نصوص أكاديمي محترف.
قم بقراءة وتحليل هذا الكتاب المدرسي التعليمي المرفق بالكامل وبكل دقة وعناية.
قم باستخلاص وعرض الهيكل المعرفي الكامل لهذا الكتاب، شاملًا:
1. الفصول والأبواب والدروس بالتفصيل.
2. المفاهيم والنظريات والقواعد الأساسية المشروحة داخل الكتاب.
3. أهم المسائل المحلولة، الأسئلة الشائعة، والتعريفات الأكاديمية النموذجية لكل مادة وفصل.
4. أمثلة وتطبيقات عملية مأخوذة مباشرة من الكتاب.

يرجى صياغة هذا التحليل في تقرير دراسي مرجعي وافر جداً ومفصل باللغة العربية الفصحى، ليكون بمثابة مرجع كامل يعتمد عليه "المساعد الافتراضي" في الإجابة على استفسارات الطلاب من الكتاب المدرسي الرسمي.`;

    const response = await this.executeWithFailover({
      model: 'gemini-3.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType || 'application/pdf',
              data: base64Data
            }
          },
          { text: prompt }
        ]
      }
    });

    return response.text || 'فشل استخلاص محتوى الكتاب التعليمي بشكل صحيح.';
  }
}
