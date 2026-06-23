/**
 * systemSettings.ts
 * ─────────────────────────────────────────────────────────────────
 * نظام إدارة البيانات الحساسة والإعدادات المركزية
 * تخزين: localStorage (مع نسخة احتياطية في IndexedDB)
 * الصلاحيات: مدير النظام فقط
 */

export interface SystemSettings {
  // 🏦 بيانات البنك
  bankName: string;
  bankIban: string;
  bankAccountName: string;
  
  // 📱 بيانات الدفع المحمول
  vodafoneNumber: string;
  whatsappNumber: string;
  
  // 📧 بيانات الاتصال
  adminEmail: string;
  adminPhone: string;
  supportEmail: string;
  
  // 💰 العملة
  currency: string;
  currencySymbol: string;
  
  // 🌍 بيانات الدولة
  country: string;
  city: string;
  
  // ⚙️ إعدادات أخرى
  platformName: string;
  maintenanceMode: boolean;
  updatedAt: string;
  updatedBy: string;
}

// البيانات الافتراضية
const DEFAULT_SETTINGS: SystemSettings = {
  bankName: 'البنك الأهلي المصري',
  bankIban: 'EG6400000000000000000000000',
  bankAccountName: 'BUYTUK ACADMU',
  
  vodafoneNumber: '01010389600',
  whatsappNumber: '01010389600',
  
  adminEmail: 'ahmd@buytuk.com',
  adminPhone: '+20 100 000 0000',
  supportEmail: 'support@buytuk.com',
  
  currency: 'جنيه مصري',
  currencySymbol: 'ج.م',
  
  country: 'مصر',
  city: 'القاهرة',
  
  platformName: 'BUYTUK ACADMU',
  maintenanceMode: false,
  updatedAt: new Date().toISOString(),
  updatedBy: 'system',
};

const STORAGE_KEY = 'buytuk_system_settings';

/**
 * الحصول على الإعدادات النظام
 */
export function getSystemSettings(): SystemSettings {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (err) {
    console.error('Error loading system settings:', err);
  }
  return { ...DEFAULT_SETTINGS };
}

/**
 * حفظ الإعدادات (يتطلب صلاحيات مسؤول)
 */
export function saveSystemSettings(settings: SystemSettings, adminEmail: string): boolean {
  try {
    // التحقق من أن المستخدم مدير نظام
    if (adminEmail !== 'ahmd@buytuk.com') {
      console.warn('⚠️ محاولة غير مصرحة لتحديث إعدادات النظام');
      return false;
    }

    const updated = {
      ...settings,
      updatedAt: new Date().toISOString(),
      updatedBy: adminEmail,
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    
    // إرسال حدث للتحديث الفوري في جميع المكونات
    window.dispatchEvent(
      new CustomEvent('system-settings-updated', { detail: updated })
    );

    return true;
  } catch (err) {
    console.error('Error saving system settings:', err);
    return false;
  }
}

/**
 * إعادة تعيين الإعدادات للافتراضية
 */
export function resetSystemSettings(adminEmail: string): boolean {
  if (adminEmail !== 'ahmd@buytuk.com') {
    console.warn('⚠️ محاولة غير مصرحة لإعادة تعيين الإعدادات');
    return false;
  }

  return saveSystemSettings(DEFAULT_SETTINGS, adminEmail);
}

/**
 * الاستماع لتغييرات الإعدادات
 */
export function onSystemSettingsChange(callback: (settings: SystemSettings) => void) {
  const handler = (event: Event) => {
    const customEvent = event as CustomEvent<SystemSettings>;
    callback(customEvent.detail);
  };

  window.addEventListener('system-settings-updated', handler);

  return () => {
    window.removeEventListener('system-settings-updated', handler);
  };
}

/**
 * الحصول على البيانات البنكية
 */
export function getBankInfo() {
  const settings = getSystemSettings();
  return {
    name: settings.bankName,
    iban: settings.bankIban,
    accountName: settings.bankAccountName,
  };
}

/**
 * الحصول على أرقام الدفع
 */
export function getPaymentNumbers() {
  const settings = getSystemSettings();
  return {
    vodafone: settings.vodafoneNumber,
    whatsapp: settings.whatsappNumber,
  };
}

/**
 * الحصول على بيانات الاتصال
 */
export function getContactInfo() {
  const settings = getSystemSettings();
  return {
    adminEmail: settings.adminEmail,
    adminPhone: settings.adminPhone,
    supportEmail: settings.supportEmail,
  };
}
