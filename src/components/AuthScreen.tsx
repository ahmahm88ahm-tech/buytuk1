import React, { useState } from 'react';
import { 
  Building2, 
  GraduationCap, 
  Library, 
  Lock, 
  Mail, 
  User, 
  Phone, 
  School as SchoolIcon, 
  Eye, 
  EyeOff, 
  Sparkles,
  ArrowLeft,
  ChevronDown,
  Info,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile, UserRole } from '../types';
import { dbService } from '../lib/dbService';

interface AuthScreenProps {
  onLoginSuccess: (user: UserProfile) => void;
  availableUsers: UserProfile[];
}

export default function AuthScreen({ onLoginSuccess, availableUsers }: AuthScreenProps) {
  const [isLoginTab, setIsLoginTab] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register form state
  const [regName, setRegName] = useState('');
  const [regSchoolName, setRegSchoolName] = useState('');
  const [regEducationalStage, setRegEducationalStage] = useState('ثانوية عامة'); // Default
  const [regGradeLevel, setRegGradeLevel] = useState('الصف الأول'); // Default
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regRole, setRegRole] = useState<UserRole>(UserRole.STUDENT);

  const stagesList = [
    { value: 'اعدادي', label: 'المرحلة الإعدادية (متوسط)' },
    { value: 'ثانوية عامة', label: 'المرحلة الثانوية العامة' },
    { value: 'كليات', label: 'المرحلة الجامعية (كليات ومعاهد)' },
  ];

  const gradesList: Record<string, string[]> = {
    'اعدادي': ['الصف الأول الإعدادي', 'الصف الثاني الإعدادي', 'الصف الثالث الإعدادي'],
    'ثانوية عامة': ['الصف الأول الثانوي', 'الصف الثاني الثانوي', 'الصف الثالث الثانوي'],
    'كليات': ['السنة التحضيرية / الأولى', 'السنة الثانية', 'السنة الثالثة', 'السنة الرابعة / الخريجين'],
  };

  const handleStageChange = (stage: string) => {
    setRegEducationalStage(stage);
    const defaults = gradesList[stage];
    if (defaults && defaults.length > 0) {
      setRegGradeLevel(defaults[0]);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);

    try {
      // Delay slightly for visual feedback
      await new Promise(resolve => setTimeout(resolve, 800));

      const normalizedEmail = loginEmail.trim().toLowerCase();
      const enteredPassword = loginPassword;

      // 1. Strict Verification for System Admin
      if (normalizedEmail === 'ahmd@buytuk.com' && enteredPassword === 'buytuk9000') {
        const adminProfile: UserProfile = {
          id: 'user-admin-buytuk',
          name: 'مدير النظام التنفيذي',
          email: 'ahmd@buytuk.com',
          password: 'buytuk9000',
          role: UserRole.ADMIN,
          schoolId: 'school-1',
          phone: '+20 100 000 0000',
          schoolName: 'مدرسة التكنولوجيا التطبيقية النموذجية',
          educationalStage: 'كليات'
        };
        // Ensure user is updated in database
        try {
          await dbService.addUser(adminProfile).catch(() => {});
        } catch (_) {}
        
        onLoginSuccess(adminProfile);
        return;
      }

      // Check if trying to log in with admin email but incorrect password
      if (normalizedEmail === 'ahmd@buytuk.com' && enteredPassword !== 'buytuk9000') {
        setErrorMessage('كلمة المرور الخاصة بمدير النظام غير صحيحة.');
        setIsLoading(false);
        return;
      }

      // 2. Regular users checking
      const allUsers = await dbService.getUsers();
      const user = allUsers.find(u => u.email.trim().toLowerCase() === normalizedEmail);

      if (!user) {
        setErrorMessage('البريد الإلكتروني المدخل غير مسجل لدينا. يمكنك إنشاء حساب جديد.');
        setIsLoading(false);
        return;
      }

      // Password matches or check mock/previous password
      const userSavedPassword = user.password || '123456'; // Default mock password fallback
      if (enteredPassword !== userSavedPassword) {
        setErrorMessage('كلمة المرور غير صحيحة. يرجى التأكد وإعادة المحاولة.');
        setIsLoading(false);
        return;
      }

      onLoginSuccess(user);
    } catch (err) {
      setErrorMessage('حدث خطأ غير متوقع أثناء تسجيل الدخول. يرجى تكرار المحاولة.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(regEmail)) {
      setErrorMessage('الرجاء إدخال بريد إلكتروني صحيح.');
      setIsLoading(false);
      return;
    }

    if (regPassword.length < 6) {
      setErrorMessage('يجب أن تتكون كلمة المرور من 6 خانات أو أكثر لحماية حسابك.');
      setIsLoading(false);
      return;
    }

    try {
      await new Promise(resolve => setTimeout(resolve, 1000));

      const normalizedEmail = regEmail.trim().toLowerCase();

      // Check if user exists
      const allUsers = await dbService.getUsers();
      if (allUsers.some(u => u.email.trim().toLowerCase() === normalizedEmail)) {
        setErrorMessage('هذا البريد الإلكتروني مسجل بالفعل. يرجى تسجيل الدخول.');
        setIsLoading(false);
        return;
      }

      // Add student / teacher / parent
      const newProfile: Omit<UserProfile, 'id'> = {
        name: regName.trim(),
        email: normalizedEmail,
        password: regPassword,
        role: regRole,
        schoolId: 'school-1', // Default school link
        phone: regPhone.trim() || undefined,
        schoolName: regSchoolName.trim() || 'عامة التكنولوجيا والتحصيل',
        educationalStage: regEducationalStage,
        gradeLevel: regRole === UserRole.STUDENT ? regGradeLevel : undefined
      };

      const createdUser = await dbService.addUser(newProfile);
      setSuccessMessage('تهانينا، تم إنشاء الحساب بنجاح! جاري توجيهك للمنصة...');
      
      await new Promise(resolve => setTimeout(resolve, 800));
      onLoginSuccess(createdUser);
    } catch (err) {
      setErrorMessage('عذراً، فشل تسجيل الحساب بسبب انقطاع الخدمة المؤقت.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center font-sans px-4">
      <div className="w-full max-w-5xl bg-white rounded-3xl border border-slate-100 shadow-2xl flex flex-col md:flex-row overflow-hidden transition-all duration-300">
        
        {/* Colorful and Inspirational Marketing / Info Side Pane */}
        <div className="w-full md:w-[42%] bg-gradient-to-br from-teal-700 via-emerald-800 to-indigo-900 text-white p-8 md:p-12 flex flex-col justify-between relative overflow-hidden">
          {/* Subtle abstract background element */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-2xl pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-teal-500/10 rounded-full blur-xl pointer-events-none"></div>

          <div className="relative z-10 space-y-6">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md py-1.5 px-3.5 rounded-2xl border border-white/25">
              <Sparkles size={14} className="text-amber-300 animate-pulse" />
              <span className="text-[10px] font-bold tracking-wider">الجيل الثالث من أنظمة المدارس</span>
            </div>
            
            <div className="space-y-2">
              <h1 className="text-xl md:text-2xl font-black leading-tight tracking-tight">نظام رائد الذكي لإدارة الفصول والتحصيل الأكاديمي</h1>
              <p className="text-emerald-100 text-[11px] leading-relaxed">
                منصة وطنية متطورة تمزج أتمتة الإدارة بالتصحيح الفوري وإعداد الاختبارات بالذكاء الاصطناعي وبث المحتوى بشكل تفاعلي.
              </p>
            </div>
          </div>

          {/* Quick Guide on bypass */}
          <div className="relative z-10 bg-white/5 border border-white/10 rounded-2xl p-4 space-y-2.5 mt-8 md:mt-0">
            <div className="flex items-center gap-2">
              <Info size={15} className="text-amber-300" />
              <h4 className="text-xs font-bold text-white">معلومات الدخول والتجريب الآمن</h4>
            </div>
            <div className="space-y-1 text-[10px] text-emerald-100 leading-normal">
              <p>🔑 <strong className="text-white">مدير النظام:</strong> ahmd@buytuk.com <span className="text-slate-300">(كلمة المرور: buytuk9000)</span></p>
              <p>🧑‍🏫 <strong className="text-white">حساب المعلم التجريبي:</strong> teacher@edu.sa <span className="text-slate-300">(كلمة المرور: 123456)</span></p>
              <p>🎓 <strong className="text-white">حساب الطالب التجريبي:</strong> student@edu.sa <span className="text-slate-300">(كلمة المرور: 123456)</span></p>
            </div>
          </div>

          <div className="relative z-10 text-[10px] text-slate-300 pt-8 border-t border-white/10 md:pt-0">
            أمان كامل للبيانات وتزامن فوري مدعوم بـ Google Cloud Web System.
          </div>
        </div>

        {/* Main interactive form container */}
        <div className="flex-1 p-8 md:p-12 flex flex-col justify-center">
          
          {/* Header Action Swappers */}
          <div className="flex bg-slate-50 border p-1 rounded-2xl mb-8">
            <button
              onClick={() => { setIsLoginTab(true); setErrorMessage(null); setSuccessMessage(null); }}
              className={`flex-1 py-3 text-xs font-bold rounded-xl transition-all duration-300 cursor-pointer ${
                isLoginTab 
                  ? 'bg-white text-emerald-950 shadow-md border border-slate-100' 
                  : 'text-gray-400 hover:text-gray-700'
              }`}
            >
              تسجيل الدخول الحالي
            </button>
            <button
              onClick={() => { setIsLoginTab(false); setErrorMessage(null); setSuccessMessage(null); }}
              className={`flex-1 py-3 text-xs font-bold rounded-xl transition-all duration-300 cursor-pointer ${
                !isLoginTab 
                  ? 'bg-white text-emerald-950 shadow-md border border-slate-100' 
                  : 'text-gray-400 hover:text-gray-700'
              }`}
            >
              إنشاء حساب جديد
            </button>
          </div>

          {/* Messages Alerts area */}
          <AnimatePresence mode="wait">
            {errorMessage && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-rose-50 border border-rose-100 text-rose-800 p-3.5 rounded-2xl text-[11px] flex items-start gap-2 mb-6"
              >
                <AlertTriangle size={15} className="text-rose-600 flex-shrink-0 mt-0.5" />
                <span className="leading-relaxed">{errorMessage}</span>
              </motion.div>
            )}

            {successMessage && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-emerald-50 border border-emerald-100 text-emerald-800 p-3.5 rounded-2xl text-[11px] flex items-start gap-2 mb-6"
              >
                <CheckCircle2 size={15} className="text-emerald-600 flex-shrink-0 mt-0.5" />
                <span className="leading-relaxed">{successMessage}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Dual Toggle Layout Forms */}
          <AnimatePresence mode="wait">
            {isLoginTab ? (
              // LOGIN FORM
              <motion.form 
                key="login-form-pane"
                initial={{ opacity: 0, x: -15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 15 }}
                onSubmit={handleLogin}
                className="space-y-4"
              >
                <div>
                  <h3 className="text-gray-900 font-extrabold text-sm mb-1">أهلاً بك مجدداً في نظام رائد 🌟</h3>
                  <p className="text-gray-400 text-[10px]">يرجى كتابة بريدك الإلكتروني والرقم السري المعتمد للدخول.</p>
                </div>

                <div className="space-y-3.5 pt-2">
                  {/* Email Input */}
                  <div>
                    <label className="block text-[11px] text-gray-500 font-bold mb-1.5 home-form-lbl">البريد الإلكتروني للقرّاء والمشرفين</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-gray-400">
                        <Mail size={15} />
                      </div>
                      <input
                        type="email"
                        required
                        value={loginEmail}
                        onChange={e => setLoginEmail(e.target.value)}
                        placeholder="example@buytuk.com"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pr-10 pl-3.5 py-3 text-xs text-gray-800 focus:bg-white focus:outline-emerald-600 focus:border-transparent shadow-sm transition"
                      />
                    </div>
                  </div>

                  {/* Password Input */}
                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="block text-[11px] text-gray-500 font-bold home-form-lbl">كلمة المرور المشفرة</label>
                    </div>
                    <div className="relative">
                      <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-gray-300">
                        <Lock size={15} />
                      </div>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={loginPassword}
                        onChange={e => setLoginPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pr-10 pl-10 py-3 text-xs text-gray-800 focus:bg-white focus:outline-emerald-600 focus:border-transparent shadow-sm transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400 hover:text-gray-600 cursor-pointer"
                      >
                        {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-350 text-white font-bold py-3.5 px-4 rounded-xl text-xs transition duration-300 shadow-md hover:shadow-emerald-900/10 active:scale-[0.98] mt-6 flex justify-center items-center gap-2 cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>جاري تشفير الاتصال والتحقق...</span>
                    </>
                  ) : (
                    <span>تأكيد تسجيل الدخول الآمن 🔒</span>
                  )}
                </button>
              </motion.form>
            ) : (
              // REGISTER FORM (Highly specialized requested fields)
              <motion.form 
                key="register-form-pane"
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -15 }}
                onSubmit={handleRegister}
                className="space-y-4 max-h-[64vh] overflow-y-auto pr-1"
              >
                <div>
                  <h3 className="text-gray-900 font-extrabold text-sm mb-0.5">باب الانضمام لأكاديمية المستقبل مفتوح 🏫</h3>
                  <p className="text-gray-400 text-[10px]">سجل حسابك مجاناً اليوم لإنشائه على قواعد سحابة رائد.</p>
                </div>

                <div className="space-y-3.5">
                  {/* Account Role */}
                  <div>
                    <label className="block text-[11px] text-gray-500 font-bold mb-1.5">نوع الحساب (الصلاحية)</label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { role: UserRole.STUDENT, label: 'طالب علم' },
                        { role: UserRole.TEACHER, label: 'معلم مادة' },
                        { role: UserRole.PARENT, label: 'ولي أمر' }
                      ].map(item => (
                        <button
                          key={item.role}
                          type="button"
                          onClick={() => setRegRole(item.role)}
                          className={`py-2 text-[11px] font-bold rounded-lg border text-center transition cursor-pointer ${
                            regRole === item.role 
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-400 shadow-sm' 
                              : 'bg-slate-50 border-slate-200 text-gray-500 hover:bg-slate-100'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Standard details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {/* Full Name */}
                    <div>
                      <label className="block text-[11px] text-gray-500 font-bold mb-1.5 row-form-lbl">الاسم الرباعي الكامل</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-400">
                          <User size={14} />
                        </div>
                        <input
                          type="text"
                          required
                          value={regName}
                          onChange={e => setRegName(e.target.value)}
                          placeholder="مثال: خالد بن وليد الحربي"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl pr-9 pl-3.5 py-2.5 text-xs text-gray-800 focus:bg-white focus:outline-emerald-600 shadow-sm transition"
                        />
                      </div>
                    </div>

                    {/* School Name */}
                    <div>
                      <label className="block text-[11px] text-gray-500 font-bold mb-1.5 row-form-lbl">اسم المدرسة أو الكلية</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-400">
                          <SchoolIcon size={14} />
                        </div>
                        <input
                          type="text"
                          required
                          value={regSchoolName}
                          onChange={e => setRegSchoolName(e.target.value)}
                          placeholder="الاسم الكامل لمؤسستك التعليمية"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl pr-9 pl-3.5 py-2.5 text-xs text-gray-800 focus:bg-white focus:outline-emerald-600 shadow-sm transition"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Conditional stage options (Only relevant for student but we support general selection) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {/* Educational Stage */}
                    <div>
                      <label className="block text-[11px] text-gray-500 font-bold mb-1.5">المرحلة التعليمية</label>
                      <div className="relative">
                        <select
                          value={regEducationalStage}
                          onChange={e => handleStageChange(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:bg-white focus:outline-emerald-600 shadow-sm appearance-none cursor-pointer font-semibold"
                        >
                          {stagesList.map(item => (
                            <option key={item.value} value={item.value}>{item.label}</option>
                          ))}
                        </select>
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                          <ChevronDown size={14} />
                        </div>
                      </div>
                    </div>

                    {/* Grade Level */}
                    <div>
                      <label className="block text-[11px] text-gray-500 font-bold mb-1.5">الصف الدراسي / السنة الدراسية</label>
                      <div className="relative">
                        <select
                          value={regGradeLevel}
                          onChange={e => setRegGradeLevel(e.target.value)}
                          disabled={regRole !== UserRole.STUDENT}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:bg-white focus:outline-emerald-600 shadow-sm appearance-none cursor-pointer disabled:bg-slate-100 disabled:text-gray-400"
                        >
                          {(gradesList[regEducationalStage] || []).map(g => (
                            <option key={g} value={g}>{g}</option>
                          ))}
                        </select>
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                          <ChevronDown size={14} />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Contacts details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {/* Phone Number */}
                    <div>
                      <label className="block text-[11px] text-gray-500 font-bold mb-1.5 row-form-lbl">رقم الجوال (اختياري)</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-400">
                          <Phone size={14} />
                        </div>
                        <input
                          type="text"
                          value={regPhone}
                          onChange={e => setRegPhone(e.target.value)}
                          placeholder="مثال: +20 100 123 4567"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl pr-9 pl-3.5 py-2.5 text-xs text-gray-800 focus:bg-white focus:outline-emerald-600 shadow-sm transition"
                        />
                      </div>
                    </div>

                    {/* Email address */}
                    <div>
                      <label className="block text-[11px] text-gray-500 font-bold mb-1.5 row-form-lbl">البريد الإلكتروني المطور</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-400">
                          <Mail size={14} />
                        </div>
                        <input
                          type="email"
                          required
                          value={regEmail}
                          onChange={e => setRegEmail(e.target.value)}
                          placeholder="your-email@edu.eg"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl pr-9 pl-3.5 py-2.5 text-xs text-gray-800 focus:bg-white focus:outline-emerald-600 shadow-sm transition"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <label className="block text-[11px] text-gray-500 font-bold mb-1.5 row-form-lbl">اختر كلمة مرور آمنة</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-400">
                        <Lock size={14} />
                      </div>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={regPassword}
                        onChange={e => setRegPassword(e.target.value)}
                        placeholder="لا تقل عن 6 رموز لحماية المحتوى والتقييم"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pr-9 pl-10 py-2.5 text-xs text-gray-800 focus:bg-white focus:outline-emerald-600 shadow-sm transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400 hover:text-gray-600 cursor-pointer"
                      >
                        {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-indigo-700 hover:bg-indigo-800 disabled:bg-slate-350 text-white font-bold py-3.5 px-4 rounded-xl text-xs transition duration-300 shadow-md hover:shadow-indigo-900/10 active:scale-[0.98] mt-4 flex justify-center items-center gap-2 cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>جاري تأمين الحساب وبناء اللوحة...</span>
                    </>
                  ) : (
                    <span>تأكيد تسجيل الحساب والولوج للمنصة 🚀</span>
                  )}
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
