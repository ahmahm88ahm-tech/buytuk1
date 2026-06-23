/**
 * Local Caching Layer using localStorage and memory cache
 * Designed to dramatically reduce Gemini API usage & maximize retrieval speed
 */

// Helper to normalize Arabic text to maximize cache hitting of phrased differences
export function normalizeQueryArabic(text: string): string {
  if (!text) return '';
  let normalized = text.trim().toLowerCase();
  
  // Remove Arabic diacritics (Harakat)
  normalized = normalized.replace(/[\u064B-\u0652]/g, "");
  
  // Normalize variations of Alef (أ، إ، آ) to bare Alif (ا)
  normalized = normalized.replace(/[أإآ]/g, "ا");
  
  // Normalize Yeh / Alef Maksura (ى -> ي)
  normalized = normalized.replace(/ى/g, "ي");
  
  // Normalize Teh Marbuta to Heh (ة -> ه)
  normalized = normalized.replace(/ة/g, "ه");
  
  // Strip punctuation, Arabic question mark, and excessive spaces
  normalized = normalized.replace(/[؟?\.،,!\-_\s=]+/g, " ");
  
  return normalized.trim();
}

/**
 * Super fast, ultra-stable self-contained hashing function
 * Perfect fallback when window.crypto.subtle is unavailable in sandboxed frames
 */
export function fastHashString(str: string): string {
  let hash = 0;
  if (str.length === 0) return 'empty_hash';
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return 'h' + Math.abs(hash).toString(36);
}

/**
 * Computes SHA-256 hash or falls back securely
 */
export async function computeClientHash(data: string): Promise<string> {
  if (typeof window !== 'undefined' && window.crypto && window.crypto.subtle) {
    try {
      const msgBuffer = new TextEncoder().encode(data);
      const hashBuffer = await window.crypto.subtle.digest('SHA-256', msgBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    } catch (_) {
      return fastHashString(data);
    }
  }
  return fastHashString(data);
}

// Memory cache backup for instantaneous single-session speed
const clientMemoryCache = new Map<string, any>();

export const localCacheService = {
  /**
   * Generates a deterministic cache key for questions/messages
   */
  async generateChatCacheKey(subject: string, message: string, imageBase64?: string | null): Promise<string> {
    const normSubject = normalizeQueryArabic(subject);
    const normMessage = normalizeQueryArabic(message);
    
    if (imageBase64) {
      const imgHash = await computeClientHash(imageBase64);
      return `local_chat_img_${imgHash}_${fastHashString(normMessage)}`;
    }
    return `local_chat_txt_${fastHashString(normSubject)}_${fastHashString(normMessage)}`;
  },

  /**
   * Generates a deterministic cache key for exams
   */
  generateExamCacheKey(topic: string, gradeLevel: string, count: number): string {
    const normTopic = normalizeQueryArabic(topic);
    const normGrade = normalizeQueryArabic(gradeLevel);
    return `local_exam_${fastHashString(normTopic)}_${fastHashString(normGrade)}_${count}`;
  },

  /**
   * Saves a value to localStorage and memory cache safely
   */
  saveToLocalCache(key: string, value: any): void {
    if (typeof window === 'undefined') return;
    try {
      clientMemoryCache.set(key, value);
      const cacheData = {
        value,
        timestamp: Date.now()
      };
      localStorage.setItem(key, JSON.stringify(cacheData));
      console.log(`[Local Cache Layer] Stored cache successfully for key "${key}"`);
    } catch (e) {
      console.warn('[Local Cache Layer] Failed storing to localStorage (full or restricted):', e);
    }
  },

  /**
   * Loads a value from memory or localStorage safely
   */
  loadFromLocalCache(key: string): any | null {
    if (typeof window === 'undefined') return null;
    
    // Check memory first
    if (clientMemoryCache.has(key)) {
      console.log(`[Local Cache Layer] Instant memory cache hit for key "${key}"`);
      return clientMemoryCache.get(key);
    }

    try {
      const stored = localStorage.getItem(key);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && parsed.value) {
          // Store back in memory for next access
          clientMemoryCache.set(key, parsed.value);
          console.log(`[Local Cache Layer] localStorage cache hit for key "${key}"`);
          return parsed.value;
        }
      }
    } catch (e) {
      console.warn('[Local Cache Layer] Failed reading from localStorage:', e);
    }
    return null;
  },

  /**
   * Cleans all generated local applet caches
   */
  clearLocalCache(): void {
    if (typeof window === 'undefined') return;
    try {
      clientMemoryCache.clear();
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i);
        if (key && key.startsWith('local_')) {
          localStorage.removeItem(key);
        }
      }
      console.log('[Local Cache Layer] Cleared all local caching entries.');
    } catch (e) {}
  }
};
