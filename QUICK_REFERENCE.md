# 🔧 استعلامات سريعة وأوامر مهمة

## 🔍 البحث عن الملفات المحدثة

### البحث عن جميع استخدامات systemSettings:
```bash
# في VS Code: Find in Files
# Ctrl+Shift+F ثم اكتب:
getSystemSettings|saveSystemSettings
```

### البحث عن AdminSettingsPanel:
```bash
# Ctrl+Shift+F ثم اكتب:
AdminSettingsPanel
```

### البحث عن BUYTUK ACADMU:
```bash
# Ctrl+Shift+F ثم اكتب:
BUYTUK ACADMU
```

---

## 💻 أوامر في Terminal

### تثبيت المشروع:
```bash
cd c:\Users\buytu\Downloads\12\edu-platform
npm install
```

### تشغيل الخادم:
```bash
npm run dev
```

### بناء للإنتاج:
```bash
npm run build
```

### التحقق من الأخطاء:
```bash
npm run lint
```

---

## 📝 استعلامات في Console (F12)

### التحقق من الإعدادات:
```javascript
// الحصول على الإعدادات
getSystemSettings()

// عرض البيانات جميلة
console.table(getSystemSettings())

// الحصول على حقل محدد
getSystemSettings().bankName
```

### تعديل الإعدادات (تجريبي):
```javascript
// قراءة الإعدادات الحالية
const current = getSystemSettings()

// إنشاء إعدادات جديدة
const updated = {
  ...current,
  bankName: 'بنك جديد',
  vodafoneNumber: '01099999999'
}

// حفظها (يتطلب كونك مسؤول)
saveSystemSettings(updated, 'ahmd@buytuk.com')
```

### الاستماع للتغييرات:
```javascript
// إنشاء listener
const unsubscribe = onSystemSettingsChange((newSettings) => {
  console.log('تم التحديث:', newSettings)
})

// إلغاء الاستماع لاحقاً
unsubscribe()
```

### الحصول على بيانات محددة:
```javascript
// بيانات البنك
getBankInfo()

// أرقام الدفع
getPaymentNumbers()

// معلومات الاتصال
getContactInfo()
```

---

## 🔐 اختبار الأمان

### اختبار صلاحيات Admin:
```javascript
// محاولة الحفظ ببريد إداري
const settings = getSystemSettings()
const result = saveSystemSettings(settings, 'ahmd@buytuk.com')
console.log(result) // يجب أن يكون true

// محاولة الحفظ ببريد عادي
const result2 = saveSystemSettings(settings, 'user@example.com')
console.log(result2) // يجب أن يكون false
```

---

## 📊 التحقق من البيانات

### التحقق من أن جميع الحقول موجودة:
```javascript
const settings = getSystemSettings()
const required = [
  'bankName', 'bankIban', 'bankAccountName',
  'vodafoneNumber', 'whatsappNumber',
  'adminEmail', 'adminPhone', 'supportEmail',
  'currency', 'currencySymbol', 'country', 'city',
  'platformName'
]

required.forEach(field => {
  const value = settings[field]
  console.log(`${field}: ${value ? '✅' : '❌'}`)
})
```

### التحقق من الصيغ:
```javascript
// التحقق من الآيبان (يجب أن يبدأ بـ EG ويكون 26 حرف)
const iban = getSystemSettings().bankIban
console.log('صيغة الآيبان:', /^EG\d{24}$/.test(iban) ? '✅' : '❌')

// التحقق من البريد الإلكتروني
const email = getSystemSettings().adminEmail
console.log('صيغة البريد:', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? '✅' : '❌')
```

---

## 🗂️ ملفات مهمة للتذكر

```
systemSettings.ts
  → getSystemSettings()           // القراءة
  → saveSystemSettings()          // الكتابة (يتطلب مسؤول)
  → onSystemSettingsChange()      // الاستماع

AdminSettingsPanel.tsx
  → عرض جميع الحقول للتعديل
  → فقط المسؤول يرى الأزرار

Storefront.tsx
  → يستخدم البيانات الجديدة فوراً
  → يستمع لـ 'system-settings-updated'

AdminDashboard.tsx
  → يمرر currentUserEmail
  → يعرض AdminSettingsPanel
```

---

## 🐛 أسطر البحث الشائعة

### عند البحث عن مشاكل:

| المشكلة | ابحث عن | في الملف |
|--------|--------|---------|
| البيانات لم تُحفظ | saveSystemSettings | Console F12 |
| الواجهة معطلة | disabled | AdminSettingsPanel.tsx |
| لا تظهر التغييرات | 'system-settings-updated' | Storefront.tsx |
| خطأ في الصيغ | regex | DEVELOPER_API.md |
| صلاحيات خاطئة | ahmd@buytuk.com | systemSettings.ts |

---

## 📈 التطوير المستقبلي

### إذا أردت إضافة حقل جديد:

1. **أضفه إلى Interface**:
```typescript
export interface SystemSettings {
  // ... حقول موجودة
  newField: string; // ← الحقل الجديد
}
```

2. **أضفه للإعدادات الافتراضية**:
```typescript
const DEFAULT_SETTINGS: SystemSettings = {
  // ... حقول موجودة
  newField: 'القيمة الافتراضية',
};
```

3. **أضفه لـ AdminSettingsPanel**:
```typescript
<input
  value={settings.newField}
  onChange={e => updateSetting('newField', e.target.value)}
/>
```

4. **استخدمه في Storefront أو أي مكون آخر**:
```typescript
console.log(settings.newField)
```

---

## 🔄 دورة البطاقات (Cards)

### لتتبع ما تم إنجازه:

```
[ ] المتطلب 1: تغيير الاسم ← COMPLETED ✅
[ ] المتطلب 2: تكوين مصر ← COMPLETED ✅
[ ] المتطلب 3: نظام إدارة ← COMPLETED ✅
[ ] توثيق النظام ← COMPLETED ✅
[ ] اختبار الوحدات ← PENDING
[ ] اختبار التكامل ← PENDING
[ ] النشر للإنتاج ← PENDING
```

---

## 📱 محاكي الأجهزة

### لاختبار على أجهزة مختلفة:
```bash
# في المتصفح
F12 → Click on device toggle → اختر جهاز
```

### الأجهزة المقترحة:
- iPhone 12
- iPad
- Samsung Galaxy S21
- Desktop (1920x1080)

---

## 🎯 نقاط التفتيش (Checkpoints)

### عند بدء العمل:
- [ ] اقرأ FINAL_SUMMARY.md
- [ ] اقرأ IMPORTANT_NOTES.md
- [ ] سجل الدخول ببريد المسؤول

### أثناء التطوير:
- [ ] اختبر كل حقل عند إضافته
- [ ] تحقق من Console لعدم وجود أخطاء
- [ ] اختبر على أجهزة مختلفة

### قبل النشر:
- [ ] جرب جميع الوظائف
- [ ] نسخ احتياطية من البيانات
- [ ] اختبر الأمان

---

## 🆘 معلومات الدعم السريعة

### الأخطاء الشائعة:

**❌ "Failed to load systemSettings"**
```
الحل: تحقق من استيراد الملف بشكل صحيح
import { getSystemSettings } from '../lib/systemSettings'
```

**❌ "Permission denied"**
```
الحل: تأكد من استخدام بريد المسؤول
saveSystemSettings(settings, 'ahmd@buytuk.com')
```

**❌ "localStorage is not available"**
```
الحل: استخدم متصفح حديث مع تفعيل localStorage
```

---

## 📚 مصادر إضافية

| المصدر | الوصف | الرابط |
|--------|-------|--------|
| TypeScript Docs | لفهم الأنواع | typescriptlang.org |
| React Hooks | لفهم useEffect | react.dev |
| localStorage API | للتخزين | mdn.org |
| CSS in JS | للأنماط | styled-components.com |

---

## 🎓 نصائح للمبتدئين

### 1. البدء بـ Console:
```javascript
// كل ما تريد تعلمه، اكتبه في Console أولاً
getSystemSettings()
```

### 2. اقرأ الأخطاء بعناية:
```
الخطأ يخبرك تماماً ما الخطب
اتبع رسالة الخطأ، لا تتجاهلها
```

### 3. اختبر ببطء:
```
غيّر شيء واحد في المرة
اختبره
ثم انتقل للتالي
```

### 4. حافظ على النسخ:
```
قبل أي تغيير كبير
احفظ نسخة من الإعدادات
```

---

## 🚀 السرعة في البحث والإصلاح

### أسرع طرق:
1. **Ctrl+Shift+F** - البحث السريع
2. **Ctrl+F** - البحث في الملف الحالي
3. **F12** - Console للاختبار الفوري
4. **Ctrl+/** - التعليق السريع

---

**آخر تحديث**: 2026-06-23 | **الإصدار**: 1.0
