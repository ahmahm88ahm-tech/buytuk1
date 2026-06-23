# API التطوير: نظام إدارة البيانات الحساسة 👨‍💻

## نظرة عامة للمطورين

هذا الملف يوضح كيفية استخدام نظام إدارة البيانات الحساسة (`systemSettings`) في المكونات والخدمات الجديدة.

---

## الدوال المتاحة

### 1. `getSystemSettings(): SystemSettings`
الحصول على الإعدادات الحالية

```typescript
import { getSystemSettings } from '../lib/systemSettings';

const settings = getSystemSettings();
console.log(settings.bankName);        // "البنك الأهلي المصري"
console.log(settings.currencySymbol);  // "ج.م"
```

### 2. `saveSystemSettings(settings, adminEmail): boolean`
حفظ الإعدادات (يتطلب صلاحيات مسؤول)

```typescript
import { saveSystemSettings, getSystemSettings } from '../lib/systemSettings';

const currentSettings = getSystemSettings();
const updated = {
  ...currentSettings,
  bankName: 'بنك جديد',
  vodafoneNumber: '01099999999',
};

const success = saveSystemSettings(updated, 'ahmd@buytuk.com');
if (success) {
  console.log('✅ تم الحفظ بنجاح');
} else {
  console.log('❌ فشل الحفظ - قد تكون صلاحياتك غير كافية');
}
```

### 3. `onSystemSettingsChange(callback): unsubscribe`
الاستماع لتغييرات الإعدادات

```typescript
import { onSystemSettingsChange } from '../lib/systemSettings';

const unsubscribe = onSystemSettingsChange((newSettings) => {
  console.log('تم تحديث الإعدادات:', newSettings);
  // قم بتحديث الواجهة هنا
});

// عند إلغاء الاشتراك:
unsubscribe();
```

### 4. `resetSystemSettings(adminEmail): boolean`
إعادة تعيين الإعدادات للافتراضية

```typescript
import { resetSystemSettings } from '../lib/systemSettings';

const success = resetSystemSettings('ahmd@buytuk.com');
```

### 5. `getBankInfo()`
الحصول على بيانات البنك فقط

```typescript
import { getBankInfo } from '../lib/systemSettings';

const bank = getBankInfo();
// {
//   name: 'البنك الأهلي المصري',
//   iban: 'EG6400000000000000000000000',
//   accountName: 'BUYTUK ACADMU'
// }
```

### 6. `getPaymentNumbers()`
الحصول على أرقام الدفع

```typescript
import { getPaymentNumbers } from '../lib/systemSettings';

const numbers = getPaymentNumbers();
// {
//   vodafone: '01010389600',
//   whatsapp: '01010389600'
// }
```

### 7. `getContactInfo()`
الحصول على معلومات الاتصال

```typescript
import { getContactInfo } from '../lib/systemSettings';

const contact = getContactInfo();
// {
//   adminEmail: 'ahmd@buytuk.com',
//   adminPhone: '+20 100 000 0000',
//   supportEmail: 'support@buytuk.com'
// }
```

---

## أنواع البيانات (TypeScript)

```typescript
interface SystemSettings {
  // بيانات البنك
  bankName: string;
  bankIban: string;
  bankAccountName: string;
  
  // الدفع المحمول
  vodafoneNumber: string;
  whatsappNumber: string;
  
  // الاتصال
  adminEmail: string;
  adminPhone: string;
  supportEmail: string;
  
  // العملة والدولة
  currency: string;
  currencySymbol: string;
  country: string;
  city: string;
  
  // عام
  platformName: string;
  maintenanceMode: boolean;
  updatedAt: string;
  updatedBy: string;
}
```

---

## أمثلة عملية

### مثال 1: عرض بيانات الدفع في مكون

```typescript
import { useState, useEffect } from 'react';
import { getSystemSettings, onSystemSettingsChange } from '../lib/systemSettings';
import type { SystemSettings } from '../lib/systemSettings';

export function PaymentInfo() {
  const [settings, setSettings] = useState<SystemSettings>(() => 
    getSystemSettings()
  );

  useEffect(() => {
    // الاستماع لتغييرات الإعدادات
    const unsubscribe = onSystemSettingsChange((newSettings) => {
      setSettings(newSettings);
    });

    return unsubscribe;
  }, []);

  return (
    <div>
      <h2>{settings.bankName}</h2>
      <p>IBAN: {settings.bankIban}</p>
      <p>Vodafone: {settings.vodafoneNumber}</p>
      <p>WhatsApp: {settings.whatsappNumber}</p>
    </div>
  );
}
```

### مثال 2: إنشاء فاتورة بالعملة المناسبة

```typescript
import { getSystemSettings } from '../lib/systemSettings';

function generateInvoice(amount: number) {
  const settings = getSystemSettings();
  
  const invoice = {
    amount: amount,
    currency: settings.currency,
    symbol: settings.currencySymbol,
    bankName: settings.bankName,
    bankIban: settings.bankIban,
    paymentMethods: {
      vodafone: settings.vodafoneNumber,
      whatsapp: settings.whatsappNumber,
    }
  };

  // طباعة الفاتورة
  console.log(`
    المبلغ: ${amount} ${settings.currencySymbol}
    البنك: ${settings.bankName}
    الآيبان: ${settings.bankIban}
    فودافون: ${settings.vodafoneNumber}
  `);

  return invoice;
}

// الاستخدام:
generateInvoice(500);
```

### مثال 3: إنشاء فورم تحديث الإعدادات

```typescript
import { useState } from 'react';
import { getSystemSettings, saveSystemSettings } from '../lib/systemSettings';
import type { SystemSettings } from '../lib/systemSettings';

interface Props {
  adminEmail: string;
}

export function SettingsEditor({ adminEmail }: Props) {
  const [settings, setSettings] = useState(getSystemSettings());
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const handleChange = (key: keyof SystemSettings, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    const success = saveSystemSettings(settings, adminEmail);
    
    if (success) {
      setMessage('✅ تم الحفظ بنجاح');
    } else {
      setMessage('❌ فشل الحفظ');
    }
    
    setSaving(false);
    setTimeout(() => setMessage(''), 3000);
  };

  return (
    <div>
      <input
        value={settings.bankName}
        onChange={e => handleChange('bankName', e.target.value)}
        placeholder="اسم البنك"
      />
      
      <input
        value={settings.bankIban}
        onChange={e => handleChange('bankIban', e.target.value)}
        placeholder="IBAN"
      />
      
      <button onClick={handleSave} disabled={saving}>
        {saving ? 'جارٍ الحفظ...' : 'حفظ'}
      </button>
      
      {message && <p>{message}</p>}
    </div>
  );
}
```

### مثال 4: التحقق من صلاحيات المسؤول

```typescript
function isSystemAdmin(email: string): boolean {
  return email === 'ahmd@buytuk.com';
}

function tryUpdateSettings(email: string, settings: SystemSettings) {
  if (!isSystemAdmin(email)) {
    console.error('⚠️ صلاحيات غير كافية');
    return false;
  }

  return saveSystemSettings(settings, email);
}
```

---

## الأحداث (Events)

يتم إرسال حدث مخصص عند تحديث الإعدادات:

```typescript
// الاستماع للحدث مباشرة
window.addEventListener('system-settings-updated', (event: Event) => {
  const customEvent = event as CustomEvent;
  const newSettings = customEvent.detail;
  console.log('الإعدادات الجديدة:', newSettings);
});

// أو استخدام الدالة المساعدة
import { onSystemSettingsChange } from '../lib/systemSettings';

const unsubscribe = onSystemSettingsChange((settings) => {
  console.log('تم التحديث:', settings);
});
```

---

## التخزين (Storage)

البيانات يتم تخزينها في `localStorage` بمفتاح:
```
localStorage['buytuk_system_settings']
```

للوصول المباشر:
```typescript
const stored = JSON.parse(
  localStorage.getItem('buytuk_system_settings') || '{}'
);
console.log(stored);
```

---

## اختبار الواجهة البرمجية

### في المتصفح (Console):
```javascript
// الحصول على الإعدادات
getSystemSettings()

// تحديث إعدادات
const newSettings = {
  ...getSystemSettings(),
  bankName: 'بنك جديد'
};
saveSystemSettings(newSettings, 'ahmd@buytuk.com')

// الاستماع للتغييرات
onSystemSettingsChange(s => console.log('Updated:', s))
```

---

## أفضل الممارسات 🎯

### ✅ افعل:
```typescript
// استخدم الدوال المتخصصة
const bank = getBankInfo();
const contact = getContactInfo();

// استمع للتغييرات في المكونات
useEffect(() => {
  return onSystemSettingsChange((s) => setSettings(s));
}, []);

// تحقق من الصلاحيات
if (email !== 'ahmd@buytuk.com') return false;
```

### ❌ لا تفعل:
```typescript
// لا تعدل localStorage مباشرة
// localStorage.setItem(...)  // ❌

// لا تحفظ الإعدادات بدون التحقق
// saveSystemSettings(...)    // ❌ بدون التحقق

// لا تفترض وجود البيانات
// settings.bankName ??      // استخدم getSystemSettings() بدلاً منه
```

---

## الملفات ذات الصلة

| الملف | الوصف |
|------|-------|
| `src/lib/systemSettings.ts` | المكتبة الأساسية |
| `src/components/AdminSettingsPanel.tsx` | الواجهة الرسومية |
| `src/components/Storefront.tsx` | مثال على الاستخدام |
| `SYSTEM_SETTINGS_GUIDE.md` | دليل المستخدم |
| `QUICK_START_ADMIN.md` | دليل سريع |

---

## أسئلة شائعة للمطورين ❓

### س: هل أحتاج إلى مصادقة لقراءة الإعدادات؟
**ج**: لا، يمكن لأي شخص قراءة الإعدادات. لكن الكتابة تتطلب صلاحيات.

### س: ماذا يحدث إذا تعطلت البيانات؟
**ج**: استخدم `resetSystemSettings()` لإعادة تعيين البيانات الافتراضية.

### س: هل البيانات مشفرة؟
**ج**: حالياً لا، لكن هذا مخطط للمستقبل. قم بتخزين البيانات الحساسة بحذر.

### س: كيف أتتبع التغييرات؟
**ج**: استخدم `updatedAt` و `updatedBy` في البيانات.

---

**تم آخر تحديث**: 2026-06-23 | **الإصدار**: 1.0
