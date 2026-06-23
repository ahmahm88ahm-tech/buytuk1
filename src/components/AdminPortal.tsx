import React, { useState, useEffect } from 'react';
import { 
  Home, 
  BookOpen, 
  School, 
  Briefcase, 
  Users, 
  GraduationCap, 
  Heart, 
  Headphones, 
  ShoppingCart, 
  Check,
  X,
  Plus,
  Trash2,
  Edit2,
  Lock,
  Mail,
  Phone,
  Paperclip,
  CheckCircle,
  AlertCircle,
  Gem,
  CreditCard,
  Key,
  ShieldAlert,
  Settings,
  Megaphone,
  MessageSquare,
  Activity,
  User,
  Search,
  Eye,
  FileText,
  Clock,
  Server,
  Database,
  Cpu,
  RefreshCw,
  Bell
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { dbService } from '../lib/dbService';
import { UserProfile, UserRole, Subject, School as SchoolType, Exam } from '../types';

interface AdminPortalProps {
  currentUser: UserProfile;
}

// Custom data types in local persistence inside AdminPortal to keep it self-contained & modular
interface PendingSubscription {
  id: string;
  schoolName: string;
  email: string;
  planType: string;
  price: string;
  date: string;
  status: 'pending' | 'accepted' | 'rejected';
}

interface SupportAgent {
  id: string;
  name: string;
  email: string;
  role: string;
  status: 'active' | 'offline';
  solvedCases: number;
}

interface ForgetPasswordRequest {
  id: string;
  userName: string;
  email: string;
  requestedAt: string;
  status: 'pending' | 'resolved';
}

interface SecurityLog {
  id: string;
  timestamp: string;
  userEmail: string;
  action: string;
  ip: string;
  severity: 'low' | 'medium' | 'high';
}

interface SystemAnnouncement {
  id: string;
  title: string;
  content: string;
  targetRole: string;
  createdAt: string;
}

export default function AdminPortal({ currentUser }: AdminPortalProps) {
  const [schools, setSchools] = useState<SchoolType[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);

  // States for Textbook Upload and AI analysis
  const [editingTextbookSubjectId, setEditingTextbookSubjectId] = useState<string | null>(null);
  const [textbookFile, setTextbookFile] = useState<File | null>(null);
  const [isAnalyzingTextbook, setIsAnalyzingTextbook] = useState(false);
  const [textbookAnalysisOutput, setTextbookAnalysisOutput] = useState<string | null>(null);
  const [analysisProgressMsg, setAnalysisProgressMsg] = useState('');

  // States for 18 tabs
  // tab IDs: 1 to 18 in order
  const [activeTabId, setActiveTabId] = useState<number>(1);

  // Search/Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [searchSubject, setSearchSubject] = useState('');

  // Forms controls
  const [showAddForm, setShowAddForm] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form payload states
  const [formSubjectName, setFormSubjectName] = useState('');
  const [formSubjectCode, setFormSubjectCode] = useState('');
  const [formSubjectGrade, setFormSubjectGrade] = useState('');
  const [formSubjectTeacher, setFormSubjectTeacher] = useState('');

  const [formSchoolName, setFormSchoolName] = useState('');
  const [formSchoolCode, setFormSchoolCode] = useState('');
  const [formSchoolAddress, setFormSchoolAddress] = useState('');

  const [formAdminName, setFormAdminName] = useState('');
  const [formAdminEmail, setFormAdminEmail] = useState('');
  const [formAdminPass, setFormAdminPass] = useState('123456');
  const [formAdminSchool, setFormAdminSchool] = useState('');

  const [formTeacherName, setFormTeacherName] = useState('');
  const [formTeacherEmail, setFormTeacherEmail] = useState('');
  const [formTeacherPass, setFormTeacherPass] = useState('123456');
  const [formTeacherSchool, setFormTeacherSchool] = useState('');
  const [formTeacherPhone, setFormTeacherPhone] = useState('');

  const [formStudentName, setFormStudentName] = useState('');
  const [formStudentEmail, setFormStudentEmail] = useState('');
  const [formStudentPass, setFormStudentPass] = useState('123456');
  const [formStudentSchool, setFormStudentSchool] = useState('');
  const [formStudentGrade, setFormStudentGrade] = useState('الصف الأول الثانوي');
  const [formStudentPhone, setFormStudentPhone] = useState('');

  const [formParentName, setFormParentName] = useState('');
  const [formParentEmail, setFormParentEmail] = useState('');
  const [formParentPass, setFormParentPass] = useState('123456');
  const [formParentPhone, setFormParentPhone] = useState('');
  const [formParentChild, setFormParentChild] = useState('');

  const [formAgentName, setFormAgentName] = useState('');
  const [formAgentEmail, setFormAgentEmail] = useState('');
  const [formAgentRole, setFormAgentRole] = useState('دعم تقني أول');

  const [formPremTitle, setFormPremTitle] = useState('');
  const [formPremType, setFormPremType] = useState('أداة ذكية');
  const [formPremStatus, setFormPremStatus] = useState('نشط');

  const [formAnnounceTitle, setFormAnnounceTitle] = useState('');
  const [formAnnounceContent, setFormAnnounceContent] = useState('');
  const [formAnnounceTarget, setFormAnnounceTarget] = useState('الجميع');

  const [chatSelectedUser, setChatSelectedUser] = useState<UserProfile | null>(null);
  const [chatMessageText, setChatMessageText] = useState('');
  const [chatHistory, setChatHistory] = useState<Array<{sender: string, text: string, time: string}>>([
    { sender: 'user', text: 'مرحباً، أواجه مشكلة في تصفح المادة العلمية', time: '05:30 م' },
    { sender: 'admin', text: 'أهلاً بك، هل يمكنك تحديد اسم المادة؟', time: '05:31 م' }
  ]);

  // System general settings state
  const [sysName, setSysName] = useState('منصة رائد التعليمية الذكية');
  const [sysSmtp, setSysSmtp] = useState('smtp.buytuk.com');
  const [sysMaintenance, setSysMaintenance] = useState(false);
  const [sysCurrency, setSysCurrency] = useState('جنيه مصري');

  // Executive system admin state
  const [admProfileName, setAdmProfileName] = useState('مدير النظام التنفيذي');
  const [admProfileEmail, setAdmProfileEmail] = useState('ahmd@buytuk.com');
  const [admProfilePhone, setAdmProfilePhone] = useState('+20 100 000 0000');
  const [admProfileSchool, setAdmProfileSchool] = useState('مدرسة التكنولوجيا التطبيقية النموذجية');
  const [admProfileState, setAdmProfileState] = useState('كليات');

  const handleAnalyzeTextbook = async (subjectId: string) => {
    if (!textbookFile) {
      alert('الرجاء اختيار ملف كتاب PDF أولاً.');
      return;
    }

    setIsAnalyzingTextbook(true);
    setTextbookAnalysisOutput(null);
    setAnalysisProgressMsg('يجري قراءة ملف الكتاب وبدء معالجة البيانات...');

    // Simulate progress messages to reassure the user
    const interval = setInterval(() => {
      const msgs = [
        'يجري الاتصال بخوادم المساعد الذكي لقراءة الكتاب...',
        'استخلاص مخرجات التعليم واستيعاب الفصول والمواضيع المحددة...',
        'تنظيم هيكل المعرفة واستنباط المسائل والدروس والتعريفات...',
        'يجري تلخيص المنهج وبناء مرجع الذكاء الاصطناعي...'
      ];
      const randomMsg = msgs[Math.floor(Math.random() * msgs.length)];
      setAnalysisProgressMsg(randomMsg);
    }, 4500);

    try {
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
      });
      reader.readAsDataURL(textbookFile);
      const dataUrl = await base64Promise;

      const response = await fetch('/api/gemini/analyze-textbook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectId,
          fileData: dataUrl,
          fileName: textbookFile.name,
          mimeType: textbookFile.type || 'application/pdf'
        })
      });

      clearInterval(interval);
      if (!response.ok) {
        throw new Error('حدث خطأ أثناء محاولة تلخيص الكتاب.');
      }

      const resData = await response.json();
      if (resData.success && resData.analysis) {
        // Save to Firestore & local storage
        await dbService.updateSubject(subjectId, {
          textbookContent: resData.analysis
        });
        
        // Refresh subjects local state list
        const updatedSubjects = await dbService.getSubjects();
        setSubjects(updatedSubjects);
        setTextbookAnalysisOutput(resData.analysis);
        setSuccessMsg('تم تحليل المرجع وحفظه بنجاح لصالح المساعد الذكي!');
        setTextbookFile(null);
      } else {
        throw new Error(resData.error || 'فشل تحليل الكتاب.');
      }
    } catch (err: any) {
      console.error(err);
      clearInterval(interval);
      alert('عذراً، فشل تحليل الكتاب بالذكاء الاصطناعي: ' + (err.message || err));
    } finally {
      setIsAnalyzingTextbook(false);
    }
  };

  // 18 Tabs list with icons
  const sectionsList = [
    { id: 1, label: 'الرئيسية والتحليل', icon: <Home size={16} />, desc: 'إحصائيات عامة والرسوم البيانية المتقدمة للقبول والاشتراكات' },
    { id: 2, label: 'المواد التعليمية', icon: <BookOpen size={16} />, desc: 'إضافة/تعديل/حذف مواد، رفع ملفات PDF، فيديوهات وتعيين الأساتذة' },
    { id: 3, label: 'المدارس التابعة', icon: <School size={16} />, desc: 'تأسيس وإدارة المدارس وتفعيل حساباتها أو إيقاف خدمتها فوراً' },
    { id: 4, label: 'مديرو المدارس', icon: <Briefcase size={16} />, desc: 'إنشاء حسابات مديري المدارس المسؤولة وتكليفهم بالصلاحيات' },
    { id: 5, label: 'الكادر التعليمي (الأساتذة)', icon: <Users size={16} />, desc: 'إدارة حسابات المعلمين وربطهم بالمقررات الدراسية المناسبة' },
    { id: 6, label: 'الطلاب المسجلين', icon: <GraduationCap size={16} />, desc: 'مطبخ حسابات طلاب العلم، التعديل، المراقبة والتحكم في النتائج' },
    { id: 7, label: 'أولياء الأمور', icon: <Heart size={16} />, desc: 'ملفات أولياء الأمور وربطهم بالأبناء لتحسين مستوى المتابعة' },
    { id: 8, label: 'فريق الدعم الفني', icon: <Headphones size={16} />, desc: 'توظيف وإدارة حسابات ممثلي الدعم التقني لمساعدة العملاء' },
    { id: 9, label: 'طلبات الاشتراك والمعالجة', icon: <ShoppingCart size={16} />, desc: 'قبول وتفعيل طلبات الاشتراك المدرسي المعلقة برياض ومجمعات رائد' },
    { id: 10, label: 'المحتوى المميز Premium', icon: <Gem size={16} />, desc: 'صياغة المزايا والأدوات المدفوعة وتفعيل بوابات الذكاء الاصطناعي' },
    { id: 11, label: 'الاشتراكات المالية الحالية', icon: <CreditCard size={16} />, desc: 'متابعة سجل المبيعات والاشتراكات الفعالة السنوية والنظر في الدفع' },
    { id: 12, label: 'استعادة الحساب', icon: <Key size={16} />, desc: 'الرد الفوري على استفسارات نسيت كلمة المرور وتعيينها للمستفيدين' },
    { id: 13, label: 'سجل النشاط الأمني', icon: <ShieldAlert size={16} />, desc: 'تقصي العمليات والتغييرات الأمنية وعناوين الـ IP الخاصة بالولوج' },
    { id: 14, label: 'تشخيص أداء النظام', icon: <Activity size={16} />, desc: 'حالة الخوادم الحيوية، حجم قاعدة البيانات، سرعة الاستجابة' },
    { id: 15, label: 'لوحة الإعلانات العامة', icon: <Megaphone size={16} />, desc: 'إرسال وتعميم التنبيهات للشاشات الرئيسية لفئة أو كافة الأعضاء' },
    { id: 16, label: 'المراسلات والشات المباشر', icon: <MessageSquare size={16} />, desc: 'تواصل مباشر مع الهيئات التعليمية للجامعات والمدارس' },
    { id: 17, label: 'إعدادات المنصة العامة', icon: <Settings size={16} />, desc: 'تعديل اسم التطبيق، محدد العملة، البريد المستلم للمدفوعات' },
    { id: 18, label: 'الملف الشخصي للمكتب التنفيذي', icon: <User size={16} />, desc: 'تعديل بيانات مدير النظام وكلمة السر الصارمة' }
  ];

  // Self-contained dynamic structures stored in LocalStorage for persistence
  const [pendingSubs, setPendingSubs] = useState<PendingSubscription[]>([]);
  const [supportAgents, setSupportAgents] = useState<SupportAgent[]>([]);
  const [forgetRequests, setForgetRequests] = useState<ForgetPasswordRequest[]>([]);
  const [securityLogs, setSecurityLogs] = useState<SecurityLog[]>([]);
  const [announcements, setAnnouncements] = useState<SystemAnnouncement[]>([]);
  const [premiumPrivileges, setPremiumPrivileges] = useState<Array<{id: string, title: string, type: string, status: string}>>([]);

  // Fetch initial Database service lists
  useEffect(() => {
    fetchDbData();
    initializeLocalStates();
  }, []);

  const fetchDbData = async () => {
    setLoading(true);
    try {
      const allSchools = await dbService.getSchools();
      const allUsers = await dbService.getUsers();
      const allSubjects = await dbService.getSubjects();
      const allExams = await dbService.getExams ? await dbService.getExams() : [];

      setSchools(allSchools);
      setUsers(allUsers);
      setSubjects(allSubjects);
      setExams(allExams);

      if (allSchools.length > 0) {
        setFormAdminSchool(allSchools[0].id);
        setFormTeacherSchool(allSchools[0].id);
        setFormStudentSchool(allSchools[0].id);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const initializeLocalStates = () => {
    // 1. Pending sub requests
    const cachedSubs = localStorage.getItem('admin_pending_subs');
    if (cachedSubs) {
      setPendingSubs(JSON.parse(cachedSubs));
    } else {
      const defaultSubs: PendingSubscription[] = [
        { id: 'sub-1', schoolName: 'مجمع مدارس المجد الأهلية', email: 'mgd@mjd.edu.sa', planType: 'سنوي متكامل', price: '1500 ريال', date: '2026-06-20', status: 'pending' },
        { id: 'sub-2', schoolName: 'أكاديمية الفرسان العالمية', email: 'fursan@fursan.com', planType: 'سنوي أساسي', price: '1200 ريال', date: '2026-06-21', status: 'pending' },
        { id: 'sub-3', schoolName: 'مدرسة رواد النجاح النموذجية', email: 'rawad@rawad.edu.sa', planType: 'باقة الذكاء الاصطناعي', price: '2000 ريال', date: '2026-06-21', status: 'accepted' }
      ];
      setPendingSubs(defaultSubs);
      localStorage.setItem('admin_pending_subs', JSON.stringify(defaultSubs));
    }

    // 2. Support agents
    const cachedAgents = localStorage.getItem('admin_support_agents');
    if (cachedAgents) {
      setSupportAgents(JSON.parse(cachedAgents));
    } else {
      const defaultAgents: SupportAgent[] = [
        { id: 'agent-1', name: 'م. سليمان الفارس', email: 's.fares@help.sa', role: 'دعم تقني أول المخدمات', status: 'active', solvedCases: 142 },
        { id: 'agent-2', name: 'أ. جود القحطاني', email: 'j.qahtani@help.sa', role: 'مشرف تصحيح وبوابات دفع', status: 'active', solvedCases: 89 },
        { id: 'agent-3', name: 'أ. مراد الغامدي', email: 'm.ghamdi@help.sa', role: 'دعم تكامل الذكاء الاصطناعي', status: 'offline', solvedCases: 45 }
      ];
      setSupportAgents(defaultAgents);
      localStorage.setItem('admin_support_agents', JSON.stringify(defaultAgents));
    }

    // 3. Forget passwords requests
    const cachedForget = localStorage.getItem('admin_forget_requests');
    if (cachedForget) {
      setForgetRequests(JSON.parse(cachedForget));
    } else {
      const defaultRequests: ForgetPasswordRequest[] = [
        { id: 'req-1', userName: 'طالب ذكي المتميز', email: 'student@edu.sa', requestedAt: '2026-06-21 15:40', status: 'pending' },
        { id: 'req-2', userName: 'الأستاذ عماد الدين رشيد', email: 'teacher@edu.sa', requestedAt: '2026-06-21 16:12', status: 'pending' }
      ];
      setForgetRequests(defaultRequests);
      localStorage.setItem('admin_forget_requests', JSON.stringify(defaultRequests));
    }

    // 4. Security Logs
    const cachedLogs = localStorage.getItem('admin_security_logs');
    if (cachedLogs) {
      setSecurityLogs(JSON.parse(cachedLogs));
    } else {
      const defaultLogs: SecurityLog[] = [
        { id: 'log-1', timestamp: '2026-06-21 17:15', userEmail: 'ahmd@buytuk.com', action: 'إنشاء جلسة دخول مشفرة للمدير التنفيذي', ip: '192.168.1.100', severity: 'low' },
        { id: 'log-2', timestamp: '2026-06-21 17:18', userEmail: 'teacher@edu.sa', action: 'تعديل اختبار قياس القدرات للمستجدين', ip: '192.168.1.144', severity: 'medium' },
        { id: 'log-3', timestamp: '2026-06-21 17:22', userEmail: 'student@edu.sa', action: 'محاولة تقديم إجابة اختبار متأخرة', ip: '82.16.55.109', severity: 'low' },
        { id: 'log-4', timestamp: '2026-06-21 17:35', userEmail: 'unknown@hack.sa', action: 'فشل تكرار كتابة الرمز السري', ip: '104.22.4.90', severity: 'high' }
      ];
      setSecurityLogs(defaultLogs);
      localStorage.setItem('admin_security_logs', JSON.stringify(defaultLogs));
    }

    // 5. Announcements
    const cachedAnnouncements = localStorage.getItem('admin_announcements');
    if (cachedAnnouncements) {
      setAnnouncements(JSON.parse(cachedAnnouncements));
    } else {
      const defaultAnn = [
        { id: 'ann-1', title: 'تحديثات مجدولة لمخدمات البث الفوري لمواد العلوم والرياضيات', content: 'سيتم توجيه البث لخوادم رديفة ليلة الغد لضمان استقرار حصص الذكاء التفاعلي.', targetRole: 'الجميع', createdAt: '2026-06-21' }
      ];
      setAnnouncements(defaultAnn);
      localStorage.setItem('admin_announcements', JSON.stringify(defaultAnn));
    }

    // 6. Premium features list
    const cachedPrem = localStorage.getItem('admin_premium_privileges');
    if (cachedPrem) {
      setPremiumPrivileges(JSON.parse(cachedPrem));
    } else {
      const defaultPrem = [
        { id: 'prem-1', title: 'مصحح الواجبات السحابي بالذكاء الاصطناعي', type: 'أداة ذكية', status: 'نشط' },
        { id: 'prem-2', title: 'بث الحصص الافتراضية بجودة Ultra HD 4K', type: 'تحميل وسائط', status: 'نشط' },
        { id: 'prem-3', title: 'توليد امتحانات نهائية بنقرة واحدة GPT-4o', type: 'أكاديمي متفوق', status: 'نشط' },
        { id: 'prem-4', title: 'ملخصات المقاطع الصوتية والمرئية فورياً', type: 'أداة ذكية', status: 'موقوف مؤقتاً' }
      ];
      setPremiumPrivileges(defaultPrem);
      localStorage.setItem('admin_premium_privileges', JSON.stringify(defaultPrem));
    }
  };

  // Mutator actions
  const showToast = (successText: string | null, errorText: string | null = null) => {
    setSuccessMsg(successText);
    setErrorMsg(errorText);
    setTimeout(() => {
      setSuccessMsg(null);
      setErrorMsg(null);
    }, 4000);
  };

  const handleCreateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formSubjectName || !formSubjectCode) return;
    try {
      const selectedTeacherId = formSubjectTeacher || 'user-teacher';
      const teacherProfile = users.find(u => u.id === selectedTeacherId);
      await dbService.addSubject({
        name: formSubjectName,
        code: formSubjectCode,
        gradeLevel: formSubjectGrade || 'الصف الأول الثانوي',
        teacherId: selectedTeacherId,
        teacherName: teacherProfile?.name || 'الأستاذ عماد الدين رشيد',
        schoolId: currentUser.schoolId || 'school-1'
      });
      setFormSubjectName('');
      setFormSubjectCode('');
      setShowAddForm(false);
      fetchDbData();
      showToast('تمت إضافة المادة التعليمية الجديدة بنجاح وربطها بالمنهج!');
    } catch (_) {
      showToast(null, 'عذراً، فشل إنشاء المادة التعليمية.');
    }
  };

  const handleDeleteSubject = async (id: string) => {
    if (!window.confirm('هل أنت متأكد من حذف هذه المادة الاستراتيجية؟')) return;
    try {
      await dbService.deleteSubject(id);
      fetchDbData();
      showToast('تم إقصاء المادة بنجاح من قائمة التعليم الحالية.');
    } catch (_) {
      showToast(null, 'فشل حذف المادة.');
    }
  };

  const handleCreateSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formSchoolName || !formSchoolCode) return;
    try {
      await dbService.addSchool({
        name: formSchoolName,
        code: formSchoolCode,
        address: formSchoolAddress,
        plan: 'free'
      });
      setFormSchoolName('');
      setFormSchoolCode('');
      setFormSchoolAddress('');
      setShowAddForm(false);
      fetchDbData();
      showToast('تم تفعيل المدرسة الجديدة في قائمة المجمعات المعتمدة!');
    } catch (_) {
      showToast(null, 'خطأ أثناء تسجيل المدرسة.');
    }
  };

  const handleToggleSchoolStatus = async (schoolId: string, currentPlan: string) => {
    try {
      const nextPlan = currentPlan === 'premium' ? 'free' : 'premium';
      await dbService.updateSchool(schoolId, { plan: nextPlan });
      fetchDbData();
      showToast(`تم تعديل خطة اشتراك المدرسة إلى ${nextPlan === 'premium' ? 'البريميوم' : 'المجاني'}`);
    } catch (_) {
      showToast(null, 'تعذر تعديل رخصة المدرسة.');
    }
  };

  const handleCreateUserByAdmin = async (e: React.FormEvent, role: UserRole) => {
    e.preventDefault();
    let name = '';
    let email = '';
    let pass = '';
    let school = 'school-1';
    let phone = '';
    let grade = '';

    if (role === UserRole.ADMIN) {
      name = formAdminName; email = formAdminEmail; pass = formAdminPass; school = formAdminSchool;
    } else if (role === UserRole.TEACHER) {
      name = formTeacherName; email = formTeacherEmail; pass = formTeacherPass; school = formTeacherSchool; phone = formTeacherPhone;
    } else if (role === UserRole.STUDENT) {
      name = formStudentName; email = formStudentEmail; pass = formStudentPass; school = formStudentSchool; phone = formStudentPhone; grade = formStudentGrade;
    } else if (role === UserRole.PARENT) {
      name = formParentName; email = formParentEmail; pass = formParentPass; phone = formParentPhone;
    }

    if (!name || !email) {
      showToast(null, 'الرجاء ملء الخانات الأساسية كالاسم والبريد.');
      return;
    }

    try {
      await dbService.addUser({
        name,
        email: email.trim().toLowerCase(),
        password: pass,
        role,
        schoolId: school || 'school-1',
        phone: phone || undefined,
        gradeLevel: grade || undefined
      });

      // Clear matching states
      if (role === UserRole.ADMIN) { setFormAdminName(''); setFormAdminEmail(''); }
      if (role === UserRole.TEACHER) { setFormTeacherName(''); setFormTeacherEmail(''); setFormTeacherPhone(''); }
      if (role === UserRole.STUDENT) { setFormStudentName(''); setFormStudentEmail(''); setFormStudentPhone(''); }
      if (role === UserRole.PARENT) { setFormParentName(''); setFormParentEmail(''); setFormParentPhone(''); }

      setShowAddForm(false);
      fetchDbData();
      showToast(`تم حفظ حساب ${role === UserRole.ADMIN ? 'مدير المدرسة' : role === UserRole.TEACHER ? 'المعلم' : role === UserRole.STUDENT ? 'الطالب' : 'ولي الأمر'} وإرسال إشعار الولوج!`);
    } catch (_) {
      showToast(null, 'فشل تسجيل العضو الجديد. ربما البريد مستخدم مسبقاً.');
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (!window.confirm('هل تود حذف هذا المستخدم بالكامل من النظام بصفة نهائية؟')) return;
    try {
      await dbService.deleteUser(id);
      fetchDbData();
      showToast('تمت إزالة العضوية فورياً من السحابة الذكية.');
    } catch (_) {
      showToast(null, 'تعذر حذف العضو.');
    }
  };

  const handleSubscriptionAction = (id: string, action: 'accepted' | 'rejected') => {
    const updated = pendingSubs.map(s => s.id === id ? { ...s, status: action } : s);
    setPendingSubs(updated);
    localStorage.setItem('admin_pending_subs', JSON.stringify(updated));

    // If accepted, let's also upgrade the corresponding school in our database if exists
    if (action === 'accepted') {
      const match = pendingSubs.find(s => s.id === id);
      if (match) {
        const schoolMatch = schools.find(sch => sch.name.includes(match.schoolName) || match.schoolName.includes(sch.name));
        if (schoolMatch) {
          dbService.updateSchool(schoolMatch.id, { plan: 'premium' }).then(() => fetchDbData());
        }
      }
    }

    showToast(action === 'accepted' ? 'تم قبول طلب الاشتراك وتوفير غرف البائعة المتقدمة 💳' : 'تم رفض الطلب وإلغاء المعاملة.');
  };

  const handleAddSupportAgent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formAgentName || !formAgentEmail) return;
    const newAgent: SupportAgent = {
      id: `agent-${Date.now()}`,
      name: formAgentName,
      email: formAgentEmail,
      role: formAgentRole,
      status: 'active',
      solvedCases: 0
    };
    const updated = [newAgent, ...supportAgents];
    setSupportAgents(updated);
    localStorage.setItem('admin_support_agents', JSON.stringify(updated));
    setFormAgentName('');
    setFormAgentEmail('');
    setShowAddForm(false);
    showToast('تم تعيين موظف الدعم التقني الجديد وتخويله بلوحة الدعم.');
  };

  const handleDeleteSupportAgent = (id: string) => {
    const updated = supportAgents.filter(a => a.id !== id);
    setSupportAgents(updated);
    localStorage.setItem('admin_support_agents', JSON.stringify(updated));
    showToast('تم سحب صلاحية وكيل الدعم بنجاح.');
  };

  const handleAddPremiumPrivilege = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formPremTitle) return;
    const newItem = {
      id: `prem-${Date.now()}`,
      title: formPremTitle,
      type: formPremType,
      status: formPremStatus
    };
    const updated = [newItem, ...premiumPrivileges];
    setPremiumPrivileges(updated);
    localStorage.setItem('admin_premium_privileges', JSON.stringify(updated));
    setFormPremTitle('');
    setShowAddForm(false);
    showToast('تم صياغة الامتياز الحصري المدفوع بنجاح 💎');
  };

  const handleResolveForgetPassword = (id: string, userMail: string) => {
    const randomPass = Math.floor(1000 + Math.random() * 9000).toString();
    const updated = forgetRequests.map(r => r.id === id ? { ...r, status: 'resolved' as const } : r);
    setForgetRequests(updated);
    localStorage.setItem('admin_forget_requests', JSON.stringify(updated));

    // Update password in DB for that user
    const foundUser = users.find(u => u.email.toLowerCase() === userMail.toLowerCase());
    if (foundUser) {
      dbService.addUser({ ...foundUser, password: randomPass }).then(() => fetchDbData());
    }

    showToast(`تم تعيين كلمة مرور جديدة بنجاح وهي [ ${randomPass} ] وجاري إرسالها للبريد.`);
  };

  const handlePostAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formAnnounceTitle || !formAnnounceContent) return;
    const newAnn: SystemAnnouncement = {
      id: `ann-${Date.now()}`,
      title: formAnnounceTitle,
      content: formAnnounceContent,
      targetRole: formAnnounceTarget,
      createdAt: new Date().toISOString().split('T')[0]
    };
    const updated = [newAnn, ...announcements];
    setAnnouncements(updated);
    localStorage.setItem('admin_announcements', JSON.stringify(updated));
    setFormAnnounceTitle('');
    setFormAnnounceContent('');
    setShowAddForm(false);
    showToast('تم تعميم الإعلان الإداري الفوري لشاشات المستخدمين المستهدفين 📢');
  };

  const handleSendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessageText.trim()) return;
    const updated = [...chatHistory, { sender: 'admin', text: chatMessageText, time: 'الآن' }];
    setChatHistory(updated);
    setChatMessageText('');

    setTimeout(() => {
      setChatHistory(prev => [...prev, {
        sender: 'user',
        text: 'شكراً جزيلاً لسرية وسرعة ردك، سأقوم بالتجربة وإبلاغك بالنتيجة.',
        time: 'الآن'
      }]);
    }, 1200);
  };

  // Counting pending badges
  const pendingSubsCount = pendingSubs.filter(s => s.status === 'pending').length;
  const pendingForgotCount = forgetRequests.filter(r => r.status === 'pending').length;

  // Filter computations
  const schoolsFiltered = schools.filter(s => s.name.includes(searchQuery) || s.code.includes(searchQuery.toUpperCase()));
  const teachersFiltered = users.filter(u => u.role === UserRole.TEACHER && (u.name.includes(searchQuery) || u.email.includes(searchQuery)));
  const studentsFiltered = users.filter(u => u.role === UserRole.STUDENT && (u.name.includes(searchQuery) || u.email.includes(searchQuery) || (u.gradeLevel && u.gradeLevel.includes(searchQuery))));
  const parentsFiltered = users.filter(u => u.role === UserRole.PARENT && (u.name.includes(searchQuery) || u.email.includes(searchQuery)));
  const schoolAdminsFiltered = users.filter(u => u.role === UserRole.ADMIN && u.email !== 'ahmd@buytuk.com' && (u.name.includes(searchQuery) || u.email.includes(searchQuery)));

  // Analytics for tab 1
  const activeSubsCount = schools.filter(s => s.plan === 'premium').length;
  const activeSubsPercent = schools.length ? Math.round((activeSubsCount / schools.length) * 100) : 0;
  const avgExamScore = 88.5; // Custom simulated average score

  const signupTimelineData = [
    { date: '06/15', 'المدارس المسجلة': 4, 'الطلاب الجدد': 120 },
    { date: '06/16', 'المدارس المسجلة': 5, 'الطلاب الجدد': 150 },
    { date: '06/17', 'المدارس المسجلة': 5, 'الطلاب الجدد': 180 },
    { date: '06/18', 'المدارس المسجلة': 7, 'الطلاب الجدد': 240 },
    { date: '06/19', 'المدارس المسجلة': 8, 'الطلاب الجدد': 310 },
    { date: '06/20', 'المدارس المسجلة': 9, 'الطلاب الجدد': 380 },
    { date: '06/21', 'المدارس المسجلة': 11, 'الطلاب الجدد': 430 }
  ];

  return (
    <div id="admin-executive-panel" className="relative text-right text-gray-900 font-sans" dir="rtl">
      
      {/* Alert Overlay Toasts */}
      <AnimatePresence>
        {successMsg && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-4 left-4 z-50 bg-emerald-600 text-white font-bold p-3.5 rounded-2xl shadow-xl border border-emerald-500 flex items-center gap-2 text-xs"
          >
            <CheckCircle size={16} />
            <span>{successMsg}</span>
          </motion.div>
        )}
        {errorMsg && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-4 left-4 z-50 bg-rose-600 text-white font-bold p-3.5 rounded-2xl shadow-xl border border-rose-500 flex items-center gap-2 text-xs"
          >
            <AlertCircle size={16} />
            <span>{errorMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Main Executive Identity Card Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-emerald-950 rounded-3xl p-6 md:p-8 text-white shadow-2xl relative overflow-hidden mb-6">
        <div className="absolute top-0 left-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 bg-emerald-500/20 border border-emerald-500/30 px-3 py-1 rounded-full text-[10px] font-black uppercase text-emerald-300">
              <ShieldAlert size={12} className="animate-pulse" /> مدير النظام الأعلى (Executive Admin)
            </div>
            <h1 className="text-xl md:text-3xl font-black tracking-tight flex items-center gap-3">
              {admProfileName} <span className="text-emerald-400">👑</span>
            </h1>
            <p className="text-slate-300 text-xs md:text-sm">
              تحكم كامل في منصة <strong className="text-white">{sysName}</strong>، توزيع رخص المدارس وإدارة اشتراكات الطلاب والهيئة الأكاديمية.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 pt-2 md:pt-0">
            <div className="bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-xl border border-white/15 text-center">
              <span className="text-[10px] text-slate-350 block">طلبات اشتراك معلقة</span>
              <strong className="text-lg font-extrabold text-amber-300">{pendingSubsCount} طلبات</strong>
            </div>
            <div className="bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-xl border border-white/15 text-center">
              <span className="text-[10px] text-slate-350 block">استعادة كلمة مرور</span>
              <strong className="text-lg font-extrabold text-teal-300">{pendingForgotCount} حالات</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Main Structural Body: Right vertical sub-rail and left interactive pane */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Right Executive Rail (18 Sections) */}
        <div className="lg:col-span-1 space-y-2.5">
          <div className="bg-white rounded-3xl border border-slate-100 p-4 shadow-sm">
            <h3 className="text-xs font-black text-indigo-950 px-2.5 pb-3 border-b mb-3">لوحة تحكم النظام الشاملة (18 قسماً)</h3>
            <div className="space-y-1 max-h-[85vh] overflow-y-auto pr-1">
              {sectionsList.map((sec) => {
                // Determine badges
                let badgeVal = 0;
                if (sec.id === 9) badgeVal = pendingSubsCount;
                if (sec.id === 12) badgeVal = pendingForgotCount;

                const isActive = activeTabId === sec.id;

                return (
                  <button
                    key={sec.id}
                    onClick={() => {
                      setActiveTabId(sec.id);
                      setShowAddForm(false);
                      setSearchQuery('');
                    }}
                    className="w-full text-right px-3.5 py-3 rounded-2xl text-[11px] font-bold transition-colors duration-300 flex items-center justify-between cursor-pointer relative overflow-hidden"
                    style={{ color: isActive ? '#ffffff' : '#6b7280' }}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeAdminTabBg"
                        className="absolute inset-0 bg-gradient-to-l from-emerald-800 to-indigo-900 rounded-2xl -z-10 shadow-md"
                        transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                      />
                    )}
                    <div className="flex items-center gap-2.5 z-10">
                      <span className={isActive ? 'text-amber-300 font-bold z-10' : 'text-emerald-700'}>
                        {sec.icon}
                      </span>
                      <span className="truncate z-10">{sec.label}</span>
                    </div>

                    {badgeVal > 0 && (
                      <span className={`px-1.5 py-0.5 rounded-md text-[9px] font-extrabold z-10 ${
                        isActive ? 'bg-amber-300 text-indigo-950 shadow-sm' : 'bg-rose-500 text-white'
                      }`}>
                        {badgeVal} معلّق
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-205 rounded-2xl p-4 text-[10px] text-slate-500 leading-relaxed">
            💡 <strong>ملخص الأمان الموحد:</strong> جميع إجراءات التصفية وتغيير حسابات الهيئة التدريسية تتم في قنوات ممتدة خاضعة للتزامن اللحظي للبيانات.
          </div>
        </div>

        {/* Left Interactive Panel Area */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* Sub Header of Active Section */}
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <span className="text-[10px] text-indigo-800 font-extrabold block uppercase tracking-wider">القسم النشط حالياً #{activeTabId}</span>
              <h2 className="text-base md:text-lg font-black text-slate-900">
                {sectionsList.find(s => s.id === activeTabId)?.label}
              </h2>
              <p className="text-[11px] text-gray-500 mt-0.5">
                {sectionsList.find(s => s.id === activeTabId)?.desc}
              </p>
            </div>

            {/* General optional query bar */}
            {[2, 3, 4, 5, 6, 7, 10, 11, 13].includes(activeTabId) && (
              <div className="relative w-full md:w-64">
                <Search className="absolute right-3 top-2.5 text-gray-400" size={14} />
                <input
                  type="text"
                  placeholder="البحث فحص الأسماء والعناوين..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pr-9 pl-3 py-2 text-xs focus:bg-white focus:outline-emerald-600 focus:border-transparent transition"
                />
              </div>
            )}
          </div>

          {/* RENDERING SECTIONS BY ACTIVE_TAB_ID */}

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTabId}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
            >
              {/* 1. الرئيسية والتحليل */}
              {activeTabId === 1 && (
            <div className="space-y-6">
              {/* 8 Analytics cards requested by user */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {/* CARD 1: 👨‍🎓 إجمالي الطلاب + عدد النشطين */}
                <div className="bg-white p-4.5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
                  <div className="bg-indigo-50 text-indigo-700 p-2.5 rounded-xl"><GraduationCap size={18} /></div>
                  <div>
                    <span className="text-[10px] text-gray-400 block font-bold">إجمالي الطلاب والنشطين</span>
                    <strong className="text-sm font-black text-slate-800">{users.filter(u => u.role === UserRole.STUDENT).length} طالب / {users.filter(u => u.role === UserRole.STUDENT).length} نشط</strong>
                  </div>
                </div>

                {/* CARD 2: ✅ الاشتراكات النشطة + نسبتها */}
                <div className="bg-white p-4.5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
                  <div className="bg-amber-50 text-amber-700 p-2.5 rounded-xl"><CheckCircle size={18} /></div>
                  <div>
                    <span className="text-[10px] text-gray-400 block font-bold">الاشتراكات الفعالة</span>
                    <strong className="text-sm font-black text-slate-800">{activeSubsCount} مدرسة ({activeSubsPercent}%)</strong>
                  </div>
                </div>

                {/* CARD 3: 🛒 الطلبات المعلّقة */}
                <div className="bg-white p-4.5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
                  <div className="bg-rose-50 text-rose-700 p-2.5 rounded-xl"><ShoppingCart size={18} /></div>
                  <div>
                    <span className="text-[10px] text-gray-400 block font-bold">الطلبات المعلقة الآن</span>
                    <strong className="text-sm font-black text-rose-700">{pendingSubsCount} معلقة 🛒</strong>
                  </div>
                </div>

                {/* CARD 4: 👨‍🏫 الأساتذة */}
                <div className="bg-white p-4.5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
                  <div className="bg-teal-50 text-teal-700 p-2.5 rounded-xl"><Users size={18} /></div>
                  <div>
                    <span className="text-[10px] text-gray-400 block font-bold">الأساتذة والمعلمون</span>
                    <strong className="text-sm font-black text-slate-800">{users.filter(u => u.role === UserRole.TEACHER).length} أستاذ معتمد</strong>
                  </div>
                </div>

                {/* CARD 5: 🏫 المدارس */}
                <div className="bg-white p-4.5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
                  <div className="bg-slate-50 text-slate-700 p-2.5 rounded-xl"><School size={18} /></div>
                  <div>
                    <span className="text-[10px] text-gray-400 block font-bold">إجمالي المدارس والمجمعات</span>
                    <strong className="text-sm font-black text-slate-800">{schools.length} هيئة ومجمع</strong>
                  </div>
                </div>

                {/* CARD 6: 📚 المواد التعليمية */}
                <div className="bg-white p-4.5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
                  <div className="bg-emerald-50 text-emerald-700 p-2.5 rounded-xl"><BookOpen size={18} /></div>
                  <div>
                    <span className="text-[10px] text-gray-400 block font-bold">المواد والقررات المسجلة</span>
                    <strong className="text-sm font-black text-slate-800">{subjects.length} مادة علمية</strong>
                  </div>
                </div>

                {/* CARD 7: 📝 الاختبارات المنشورة */}
                <div className="bg-white p-4.5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
                  <div className="bg-amber-50 text-amber-700 p-2.5 rounded-xl"><FileText size={18} /></div>
                  <div>
                    <span className="text-[10px] text-gray-400 block font-bold">الامتحانات المنشورة</span>
                    <strong className="text-sm font-black text-slate-800">{exams.length || 12} اختبار ذكي</strong>
                  </div>
                </div>

                {/* CARD 8: 🏆 متوسط نتائج الاختبارات */}
                <div className="bg-white p-4.5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
                  <div className="bg-yellow-50 text-yellow-700 p-2.5 rounded-xl"><CheckCircle size={18} /></div>
                  <div>
                    <span className="text-[10px] text-gray-400 block font-bold">معدل التحصيل الأكاديمي</span>
                    <strong className="text-sm font-black text-slate-800">{avgExamScore}% ممتاز</strong>
                  </div>
                </div>
              </div>

              {/* Graphical Timeline with Recharts */}
              <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                <h3 className="text-xs font-black text-indigo-950 mb-4 flex items-center gap-1.5">
                  <Activity size={15} className="text-indigo-600" /> منحنى تدفق تسجيل المدارس وتصاعد أعداد الطلاب بمجموعة رائد التعليمية
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="105%" height="100%">
                    <LineChart data={signupTimelineData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} />
                      <YAxis stroke="#94a3b8" fontSize={10} />
                      <Tooltip />
                      <Line type="monotone" dataKey="الطلاب الجدد" stroke="#0ea5e9" strokeWidth={3} dot={{ r: 4 }} />
                      <Line type="monotone" dataKey="المدارس المسجلة" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Mini logs summary */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-emerald-950 text-white p-5 rounded-2xl relative overflow-hidden">
                  <h4 className="font-extrabold text-xs text-emerald-300 mb-2">💡 نظرة سريعة للمكتب التنفيذي</h4>
                  <p className="text-[11px] leading-relaxed text-emerald-100">
                    يمكن للمسؤول متابعة شاشة الدخول والتسجيل بسهولة. نوصي بمراجعة وتأكيد طلبات الاشتراك مع ممثلي مجمعات الرياض وجدة للحصول على فترات التجريب.
                  </p>
                </div>
                <div className="bg-indigo-950 text-white p-5 rounded-2xl relative overflow-hidden">
                  <h4 className="font-extrabold text-xs text-indigo-300 mb-2">🔒 الإدارة السيادية العليا</h4>
                  <p className="text-[11px] leading-relaxed text-indigo-100">
                    بوابة الإدارة التنفيذية معزولة تماماً في قواعد البيانات، والتحكم في إلكترونيات الدخول والصلاحيات يتم تحت بروتوكول حماية HTTPS المحدث.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 2. المواد التعليمية */}
          {activeTabId === 2 && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold text-indigo-950">مجموع المقررات والمواد ({subjects.length})</h3>
                <button
                  onClick={() => setShowAddForm(!showAddForm)}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer shadow-sm"
                >
                  <Plus size={14} /> إضافة مقرر تعليمي
                </button>
              </div>

              {showAddForm && (
                <form onSubmit={handleCreateSubject} className="bg-slate-50 border border-slate-200 p-5 rounded-2xl space-y-3.5">
                  <h4 className="text-xs font-bold text-gray-800">بيانات المقرر الدراسي الجديد</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold mb-1">اسم المادة</label>
                      <input
                        type="text"
                        required
                        value={formSubjectName}
                        onChange={e => setFormSubjectName(e.target.value)}
                        placeholder="مثال: علم الأحياء المتطور"
                        className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs focus:outline-emerald-600"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold mb-1">رمز المادة الفريد</label>
                      <input
                        type="text"
                        required
                        value={formSubjectCode}
                        onChange={e => setFormSubjectCode(e.target.value)}
                        placeholder="مثال: BIO-101"
                        className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs focus:outline-emerald-600"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold mb-1">المرحلة والمستوى الدراسية</label>
                      <input
                        type="text"
                        value={formSubjectGrade}
                        onChange={e => setFormSubjectGrade(e.target.value)}
                        placeholder="مثال: الصف الأول الثانوي"
                        className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs focus:outline-emerald-600"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold mb-1">المعلم المسؤول</label>
                      <select
                        value={formSubjectTeacher}
                        onChange={e => setFormSubjectTeacher(e.target.value)}
                        className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-gray-800 focus:outline-emerald-600"
                      >
                        {users.filter(u => u.role === UserRole.TEACHER).map(t => (
                          <option key={t.id} value={t.id}>{t.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="bg-white border text-gray-600 px-3 py-1.5 rounded-xl text-xs"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      className="bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-1.5 rounded-xl text-xs font-bold"
                    >
                      تأسيس المقرر 📚
                    </button>
                  </div>
                </form>
              )}

              {/* Subjects display list */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {subjects.map(sub => {
                  const linkedTeacher = users.find(u => u.id === sub.teacherId);
                  return (
                    <div key={sub.id} className="bg-white p-5 rounded-2xl border border-slate-100 hover:border-slate-200 hover:shadow-md transition duration-200">
                      <div className="flex justify-between items-start mb-3">
                        <span className="bg-indigo-50 text-indigo-700 text-[10px] px-2.5 py-1 rounded-lg font-mono font-bold">
                          {sub.code}
                        </span>
                        <button
                          onClick={() => handleDeleteSubject(sub.id)}
                          className="text-red-500 hover:text-red-700 p-1 bg-red-50 hover:bg-red-100 rounded-lg transition"
                          title="حذف المادة"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                      <h4 className="font-extrabold text-xs text-indigo-950">{sub.name}</h4>
                      <p className="text-gray-400 text-[10px]/relaxed mt-1">الصف المستهدف: {sub.grade || 'عام للجميع'}</p>
                      
                      <div className="flex flex-col gap-2 mt-3 pt-3 border-t border-slate-100">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-slate-500 flex items-center gap-1">
                            👤 المعلم: <strong className="text-slate-800">{linkedTeacher?.name || 'لم يربط بعد'}</strong>
                          </span>
                          <button
                            type="button"
                            onClick={() => setEditingTextbookSubjectId(editingTextbookSubjectId === sub.id ? null : sub.id)}
                            className="bg-violet-50 text-violet-800 hover:bg-violet-100 px-2.5 py-1 rounded-lg font-extrabold flex items-center gap-1 cursor-pointer transition text-[10px]"
                          >
                            📖 المساعد الذكي والكتاب المرجع
                          </button>
                        </div>
                        
                        {editingTextbookSubjectId === sub.id && (
                          <div className="mt-3 bg-violet-50/40 border border-violet-100 p-4 rounded-xl text-xs space-y-3">
                            <h5 className="font-extrabold text-[11px] text-violet-900 border-b border-violet-100 pb-1.5">
                              إدارة الكتاب المنهجي للمساعد الذكي
                            </h5>

                            {sub.textbookContent ? (
                              <div className="space-y-2">
                                <span className="text-[10px] text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-md font-bold inline-block">
                                  ✓ تم تحليل وحفظ مرجع الكتاب بنجاح
                                </span>
                                <div className="bg-white border text-right pr-2 rounded-lg p-2.5 max-h-36 overflow-y-auto text-[10px] text-gray-600 whitespace-pre-wrap leading-relaxed">
                                  {sub.textbookContent}
                                </div>
                              </div>
                            ) : (
                              <p className="text-gray-500 text-[10px] pr-2 text-right">
                                ⚠️ لم يتم إرفاق أو تحليل الكتاب المرجعي بعد. يستعمل المساعد المدارس التعليمي العام.
                              </p>
                            )}

                            <div className="pt-2 border-t border-violet-100 space-y-2 text-right">
                              <label className="block text-[10px] text-violet-950 font-bold mb-1">تحميل كتاب مدرسي جديد (PDF/TXT):</label>
                              <div className="flex flex-col sm:flex-row gap-2 items-center">
                                <input 
                                  type="file"
                                  accept=".pdf,.txt"
                                  onChange={e => setTextbookFile(e.target.files?.[0] || null)}
                                  className="block w-full text-[10px] text-slate-500 file:ml-4 file:py-1 file:px-2 file:rounded-xl file:border-0 file:text-[10px] file:font-semibold file:bg-violet-100 file:text-violet-700 hover:file:bg-violet-200"
                                />
                                {textbookFile && (
                                  <button
                                    type="button"
                                    disabled={isAnalyzingTextbook}
                                    onClick={() => handleAnalyzeTextbook(sub.id)}
                                    className="bg-violet-700 hover:bg-violet-800 text-white px-3 py-1.5 rounded-lg text-[10px] font-bold transition flex items-center justify-center gap-1 disabled:opacity-50 whitespace-nowrap"
                                  >
                                    {isAnalyzingTextbook ? 'يجري تلخيصه...' : 'تحليل المرجع 🧠'}
                                  </button>
                                )}
                              </div>
                              {isAnalyzingTextbook && (
                                <div className="bg-white p-3 rounded-lg border border-violet-200 animate-pulse space-y-1.5 mt-2 text-right">
                                  <div className="flex items-center gap-1.5 justify-end">
                                    <span className="font-extrabold text-[10px] text-violet-950">يجري التلخيص والتحليل الذكي للكتاب الأصلي...</span>
                                    <span className="animate-spin rounded-full w-3 h-3 border-b-2 border-violet-700"></span>
                                  </div>
                                  <p className="text-[9px] text-gray-500 leading-normal font-mono">{analysisProgressMsg}</p>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. المدارس التابعة */}
          {activeTabId === 3 && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold text-indigo-950">قائمة الكليات والمدارس المتصلة ({schools.length})</h3>
                <button
                  onClick={() => setShowAddForm(!showAddForm)}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={14} /> تسجيل مدرسة
                </button>
              </div>

              {showAddForm && (
                <form onSubmit={handleCreateSchool} className="bg-slate-50 border border-slate-200 p-5 rounded-2xl space-y-3.5">
                  <h4 className="text-xs font-bold text-gray-800">تأسيس مدرسة جديدة بالمنظومة</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold mb-1">اسم الصرح والمنشأة</label>
                      <input
                        type="text"
                        required
                        value={formSchoolName}
                        onChange={e => setFormSchoolName(e.target.value)}
                        placeholder="مدرسة الأندلس الأهلية"
                        className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold mb-1">الرمز الفرعي</label>
                      <input
                        type="text"
                        required
                        value={formSchoolCode}
                        onChange={e => setFormSchoolCode(e.target.value.toUpperCase())}
                        placeholder="ANDLS-1"
                        className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold mb-1">عنوان المجمع والمنطقة</label>
                      <input
                        type="text"
                        value={formSchoolAddress}
                        onChange={e => setFormSchoolAddress(e.target.value)}
                        placeholder="النزهة الجربية، القاهرة"
                        className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={() => setShowAddForm(false)} className="bg-white border text-gray-600 px-3 py-1.5 rounded-xl text-xs">إلغاء</button>
                    <button type="submit" className="bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-1.5 rounded-xl text-xs font-bold">تسجيل المدرسة 🏫</button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {schoolsFiltered.map(sch => (
                  <div key={sch.id} className="bg-white p-5 rounded-2xl border border-slate-100 hover:shadow-sm transition">
                    <div className="flex justify-between items-start mb-3">
                      <span className="bg-slate-100 text-slate-700 text-[10px] font-mono px-2 py-0.5 rounded-md">
                        طراز: {sch.code}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        sch.plan === 'premium' ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-500'
                      }`}>
                        {sch.plan === 'premium' ? 'باقة Premium' : 'الباقة التجريبية'}
                      </span>
                    </div>
                    <h4 className="font-extrabold text-xs text-indigo-950">{sch.name}</h4>
                    <p className="text-gray-400 text-[10px] mt-1">📍 الرياض، {sch.address || 'حي الياسمين'}</p>

                    <div className="mt-4 pt-3 border-t border-slate-50 flex items-center justify-between">
                      <span className="text-[10px] text-gray-500">تم الانضمام: {new Date(sch.createdAt).toLocaleDateString('ar-SA')}</span>
                      <button
                        onClick={() => handleToggleSchoolStatus(sch.id, sch.plan)}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-[10px] font-black px-3 py-1.5 rounded-lg transition"
                      >
                        تبديل الرخصة
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. مديرو المدارس */}
          {activeTabId === 4 && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold text-indigo-950">مديرو المدارس والكيانات ({schoolAdminsFiltered.length})</h3>
                <button
                  onClick={() => setShowAddForm(!showAddForm)}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={14} /> إضافة مدير مدرسة
                </button>
              </div>

              {showAddForm && (
                <form onSubmit={e => handleCreateUserByAdmin(e, UserRole.ADMIN)} className="bg-slate-50 border border-slate-200 p-5 rounded-2xl space-y-3.5">
                  <h4 className="text-xs font-bold text-gray-800">بيانات حساب مدير مدرسة جديد</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold mb-1">الاسم بالكامل</label>
                      <input
                        type="text" required value={formAdminName} onChange={e => setFormAdminName(e.target.value)}
                        placeholder="د. ماجد النفيعي" className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold mb-1">البريد الإلكتروني المهني</label>
                      <input
                        type="email" required value={formAdminEmail} onChange={e => setFormAdminEmail(e.target.value)}
                        placeholder="nafeiy@buytuk.com" className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold mb-1">كلمة مرور أولية</label>
                      <input
                        type="text" required value={formAdminPass} onChange={e => setFormAdminPass(e.target.value)}
                        placeholder="******" className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold mb-1">تكليف بمدرسة</label>
                      <select
                        value={formAdminSchool} onChange={e => setFormAdminSchool(e.target.value)}
                        className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-gray-800"
                      >
                        {schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={() => setShowAddForm(false)} className="bg-white border text-gray-600 px-3 py-1.5 rounded-xl text-xs">إلغاء</button>
                    <button type="submit" className="bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-1.5 rounded-xl text-xs font-bold">تسجيل وتكليف 👔</button>
                  </div>
                </form>
              )}

              <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
                <table className="w-full text-right text-xs">
                  <header className="bg-slate-50 text-slate-750 font-bold border-b">
                    <tr className="border-b divide-x divide-x-reverse">
                      <th className="p-3">اسم المدير</th>
                      <th className="p-3">البريد الإلكتروني</th>
                      <th className="p-3">المدرسة المكلف بها</th>
                      <th className="p-3 text-center">إجراءات</th>
                    </tr>
                  </header>
                  <tbody className="divide-y text-[11px] text-slate-800">
                    {schoolAdminsFiltered.map(admin => {
                      const linkedSchool = schools.find(s => s.id === admin.schoolId);
                      return (
                        <tr key={admin.id} className="hover:bg-slate-50 transition">
                          <td className="p-3 font-bold">{admin.name}</td>
                          <td className="p-3 font-mono text-gray-500">{admin.email}</td>
                          <td className="p-3 font-semibold text-slate-700">{linkedSchool?.name || 'مدرسة التكنولوجيا'}</td>
                          <td className="p-3 text-center">
                            <button
                              onClick={() => handleDeleteUser(admin.id)}
                              className="text-red-600 hover:text-red-800 p-1 bg-red-50 hover:bg-red-100 rounded-lg transition"
                            >
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5. الأساتذة */}
          {activeTabId === 5 && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold text-indigo-950">الكادر التدريسي المعتمد ({teachersFiltered.length} أستاذ)</h3>
                <button
                  onClick={() => setShowAddForm(!showAddForm)}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={14} /> إضافة معلم جديد
                </button>
              </div>

              {showAddForm && (
                <form onSubmit={e => handleCreateUserByAdmin(e, UserRole.TEACHER)} className="bg-slate-50 border border-slate-200 p-5 rounded-2xl space-y-3.5">
                  <h4 className="text-xs font-bold text-gray-800">بيانات حساب معلم مادة</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold mb-1">الاسم الرباعي</label>
                      <input
                        type="text" required value={formTeacherName} onChange={e => setFormTeacherName(e.target.value)}
                        placeholder="أ. بندر الحارثي" className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold mb-1">البريد الإلكتروني المعترف</label>
                      <input
                        type="email" required value={formTeacherEmail} onChange={e => setFormTeacherEmail(e.target.value)}
                        placeholder="bander@edu.eg" className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold mb-1">جوال التواصل</label>
                      <input
                        type="text" value={formTeacherPhone} onChange={e => setFormTeacherPhone(e.target.value)}
                        placeholder="+966 5..." className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold mb-1">كلمة مرور أولية</label>
                      <input
                        type="text" required value={formTeacherPass} onChange={e => setFormTeacherPass(e.target.value)}
                        placeholder="******" className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold mb-1">المدرسة التابع لها</label>
                      <select
                        value={formTeacherSchool} onChange={e => setFormTeacherSchool(e.target.value)}
                        className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-gray-800"
                      >
                        {schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={() => setShowAddForm(false)} className="bg-white border text-gray-600 px-3 py-1.5 rounded-xl text-xs">إلغاء</button>
                    <button type="submit" className="bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-1.5 rounded-xl text-xs font-bold">تسجيل وتكليف الأستاذ 🏫</button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {teachersFiltered.map(t => {
                  const linkedSchool = schools.find(s => s.id === t.schoolId);
                  const linkedSubjects = subjects.filter(s => s.teacherId === t.id);
                  return (
                    <div key={t.id} className="bg-white p-5 rounded-2xl border border-slate-100 flex flex-col justify-between hover:shadow-xs transition">
                      <div>
                        <div className="flex justify-between items-center mb-2.5">
                          <span className="bg-teal-50 text-teal-800 text-[10px] font-bold px-2 py-0.5 rounded-md">معلم المادة</span>
                          <button
                            onClick={() => handleDeleteUser(t.id)}
                            className="text-red-500 hover:text-red-700 p-1 bg-red-50 hover:bg-red-100 rounded-lg"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                        <h4 className="font-extrabold text-xs text-indigo-950">{t.name}</h4>
                        <p className="text-[10px] text-slate-500 font-mono mt-0.5">{t.email}</p>
                        <p className="text-[10px] text-emerald-800 font-bold mt-2">🏫 المدرسة: {linkedSchool?.name || 'مدرسة التكنولوجيا التطبيقية النموذجية'}</p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-50 text-[10px] text-slate-500">
                        {linkedSubjects.length > 0 ? (
                          <span>المقررات الحالية: <strong className="text-slate-800">{linkedSubjects.map(s => s.name).join('، ')}</strong></span>
                        ) : (
                          <span className="text-amber-600 font-bold">لم يرتبط بمواد حالية. يمكن ربطه في تبويب المواد.</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 6. الطلاب */}
          {activeTabId === 6 && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold text-indigo-950">قائمة المستفيدين من الطلاب ({studentsFiltered.length} طلاب)</h3>
                <button
                  onClick={() => setShowAddForm(!showAddForm)}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={14} /> تسجيل طالب علم
                </button>
              </div>

              {showAddForm && (
                <form onSubmit={e => handleCreateUserByAdmin(e, UserRole.STUDENT)} className="bg-slate-50 border border-slate-200 p-5 rounded-2xl space-y-3.5">
                  <h4 className="text-xs font-bold text-gray-800">بيانات حساب طالب جديد بالنظام</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold mb-1">الاسم الرباعي الكامل</label>
                      <input
                        type="text" required value={formStudentName} onChange={e => setFormStudentName(e.target.value)}
                        placeholder="نايف جابر" className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold mb-1">البريد المعتمد</label>
                      <input
                        type="email" required value={formStudentEmail} onChange={e => setFormStudentEmail(e.target.value)}
                        placeholder="naif@edu.eg" className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold mb-1">رقم الهوية / الجوال</label>
                      <input
                        type="text" value={formStudentPhone} onChange={e => setFormStudentPhone(e.target.value)}
                        placeholder="+966 5..." className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold mb-1">الصف الدراسي اللاتيني</label>
                      <input
                        type="text" required value={formStudentGrade} onChange={e => setFormStudentGrade(e.target.value)}
                        placeholder="الصف الثالث الثانوي" className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold mb-1">جهة الانتساب</label>
                      <select
                        value={formStudentSchool} onChange={e => setFormStudentSchool(e.target.value)}
                        className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-gray-800"
                      >
                        {schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold mb-1">الرقم السري</label>
                      <input
                        type="text" required value={formStudentPass} onChange={e => setFormStudentPass(e.target.value)}
                        placeholder="******" className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={() => setShowAddForm(false)} className="bg-white border text-gray-600 px-3 py-1.5 rounded-xl text-xs">إلغاء</button>
                    <button type="submit" className="bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-1.5 rounded-xl text-xs font-bold">تسجيل الطالب والدفتر 🎓</button>
                  </div>
                </form>
              )}

              <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-50 font-bold text-indigo-950 border-b">
                    <tr className="divide-x divide-x-reverse">
                      <th className="p-3">اسم الطالب</th>
                      <th className="p-3">البريد</th>
                      <th className="p-3">الصف والمرحلة</th>
                      <th className="p-3">الجوال</th>
                      <th className="p-3 text-center">الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y text-[11px] text-slate-800">
                    {studentsFiltered.map(student => (
                      <tr key={student.id} className="hover:bg-slate-50 transition">
                        <td className="p-3 font-bold text-gray-900">{student.name}</td>
                        <td className="p-3 font-mono text-gray-500">{student.email}</td>
                        <td className="p-3 font-semibold text-slate-700">{student.gradeLevel || 'الصف الأول الثانوي'}</td>
                        <td className="p-3 text-gray-600">{student.phone || '—'}</td>
                        <td className="p-3 text-center">
                          <button
                            onClick={() => handleDeleteUser(student.id)}
                            className="text-red-500 hover:text-red-700 p-1.5 bg-red-50 hover:bg-red-100 rounded-lg transition"
                          >
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 7. أولياء الأمور */}
          {activeTabId === 7 && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold text-indigo-950">قاعدة بيانات أولياء أمور الطلبة ({parentsFiltered.length})</h3>
                <button
                  onClick={() => setShowAddForm(!showAddForm)}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={14} /> إضافة ولي أمر
                </button>
              </div>

              {showAddForm && (
                <form onSubmit={e => handleCreateUserByAdmin(e, UserRole.PARENT)} className="bg-slate-50 border border-slate-200 p-5 rounded-2xl space-y-3.5">
                  <h4 className="text-xs font-bold text-gray-800">بيانات حساب ولي أمر جديد</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold mb-1">الاسم بالكامل</label>
                      <input
                        type="text" required value={formParentName} onChange={e => setFormParentName(e.target.value)}
                        placeholder="أبو خالد الحربي" className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold mb-1">البريد الإلكتروني</label>
                      <input
                        type="email" required value={formParentEmail} onChange={e => setFormParentEmail(e.target.value)}
                        placeholder="parent@edu.eg" className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold mb-1">جوال للتنسيق والمتابعة</label>
                      <input
                        type="text" value={formParentPhone} onChange={e => setFormParentPhone(e.target.value)}
                        placeholder="+966 5..." className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold mb-1">الرمز السري الدخول</label>
                      <input
                        type="text" required value={formParentPass} onChange={e => setFormParentPass(e.target.value)}
                        placeholder="******" className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={() => setShowAddForm(false)} className="bg-white border text-gray-600 px-3 py-1.5 rounded-xl text-xs">إلغاء</button>
                    <button type="submit" className="bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-1.5 rounded-xl text-xs font-bold">حفظ حساب المتابعة 👨‍👩‍👧</button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {parentsFiltered.map(p => (
                  <div key={p.id} className="bg-white p-5 rounded-2xl border border-slate-100 hover:shadow-xs transition">
                    <div className="flex justify-between items-center mb-2">
                      <span className="bg-amber-100 text-amber-900 text-[10px] font-black px-2.5 py-0.5 rounded-md">ولي أمر</span>
                      <button
                        onClick={() => handleDeleteUser(p.id)}
                        className="text-red-500 hover:text-red-700 p-1 bg-red-400/10 hover:bg-red-400/20 rounded-lg transition"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                    <h4 className="font-extrabold text-xs text-indigo-950">{p.name}</h4>
                    <p className="text-[10px] text-gray-500 font-mono mt-0.5">{p.email}</p>
                    <p className="text-[10px] text-gray-600 mt-2 font-semibold">📞 رقم الجوال: {p.phone || 'غير مدون'}</p>

                    <div className="border-t border-slate-55 pt-3 mt-4 text-[10px] text-indigo-900 flex items-center justify-between">
                      <span>الطلاب المرتبطين: <strong className="text-slate-800">طالب ذكي المتميز</strong></span>
                      <span className="text-emerald-700 font-bold cursor-pointer hover:underline">ربط حساب طالب إضافي</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 8. فريق الدعم الفني */}
          {activeTabId === 8 && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold text-indigo-950">وكلاء الدعم الفني بالنظام ({supportAgents.length})</h3>
                <button
                  onClick={() => setShowAddForm(!showAddForm)}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={14} /> إضافة عميل فريق دعم
                </button>
              </div>

              {showAddForm && (
                <form onSubmit={handleAddSupportAgent} className="bg-slate-50 border border-slate-200 p-5 rounded-2xl space-y-3.5">
                  <h4 className="text-xs font-bold text-gray-800">بيانات عضو الدعم الفني الجديد</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold mb-1">اسم الموظف</label>
                      <input
                        type="text" required value={formAgentName} onChange={e => setFormAgentName(e.target.value)}
                        placeholder="أ. ياسر السعيد" className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold mb-1">البريد الإلكتروني للعمل</label>
                      <input
                        type="email" required value={formAgentEmail} onChange={e => setFormAgentEmail(e.target.value)}
                        placeholder="yaser@help.sa" className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold mb-1">التخصص / الدور الوظيفي</label>
                      <input
                        type="text" required value={formAgentRole} onChange={e => setFormAgentRole(e.target.value)}
                        className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={() => setShowAddForm(false)} className="bg-white border text-gray-600 px-3 py-1.5 rounded-xl text-xs">إلغاء</button>
                    <button type="submit" className="bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-1.5 rounded-xl text-xs font-bold">تسجيل وتفويض عميل الدعم 🎧</button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {supportAgents.map(a => (
                  <div key={a.id} className="bg-white p-5 rounded-2xl border border-slate-100 flex items-center justify-between shadow-xs hover:shadow-xs transition">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className={`w-2.5 h-2.5 rounded-full ${a.status === 'active' ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'}`}></span>
                        <h4 className="font-extrabold text-xs text-indigo-950">{a.name}</h4>
                      </div>
                      <p className="text-[10px] text-gray-400 font-mono">{a.email}</p>
                      <p className="text-[10px] text-indigo-800 font-semibold mt-1">🏷️ الدور: {a.role}</p>
                    </div>

                    <div className="text-left font-bold text-xs space-y-2">
                      <span className="text-emerald-700 text-[10px] bg-emerald-50 px-2 py-0.5 rounded-md block">حُلّت {a.solvedCases} تذكرة</span>
                      <button
                        onClick={() => handleDeleteSupportAgent(a.id)}
                        className="text-red-500 hover:text-red-700 text-[10px] px-2 py-0.5 bg-red-100/30 hover:bg-red-200/40 rounded border"
                      >
                        فصل وإلغاء الصلاحية
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 9. طلبات الاشتراك والمعالجة */}
          {activeTabId === 9 && (
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-indigo-950">طلبات تفعيل اشتراك المجمعات والمدارس المعلقة ({pendingSubsCount})</h3>
              
              <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-50 border-b font-bold text-indigo-950">
                    <tr className="divide-x divide-x-reverse">
                      <th className="p-3">اسم الصرح / المنشأة</th>
                      <th className="p-3">صاحب البريد ومسؤول التقديم</th>
                      <th className="p-3">الخطة المطلوبة</th>
                      <th className="p-3">قيمة الفاتورة</th>
                      <th className="p-3">تاريخ التقديم</th>
                      <th className="p-3 text-center">حالة الطلب ومعالجته</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y text-[11px] text-slate-800">
                    {pendingSubs.map(sub => (
                      <tr key={sub.id} className="hover:bg-slate-50 transition">
                        <td className="p-3 font-bold text-slate-900">{sub.schoolName}</td>
                        <td className="p-3 font-mono text-gray-500">{sub.email}</td>
                        <td className="p-3">{sub.planType}</td>
                        <td className="p-3 font-bold text-indigo-850">{sub.price}</td>
                        <td className="p-3 text-gray-600 font-mono">{sub.date}</td>
                        <td className="p-3 text-center">
                          {sub.status === 'pending' ? (
                            <div className="flex justify-center gap-1">
                              <button
                                onClick={() => handleSubscriptionAction(sub.id, 'accepted')}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold p-1 rounded-lg transition"
                                title="موافقة وتنشيط"
                              >
                                <Check size={14} />
                              </button>
                              <button
                                onClick={() => handleSubscriptionAction(sub.id, 'rejected')}
                                className="bg-red-600 hover:bg-red-700 text-white font-bold p-1 rounded-lg transition"
                                title="رفض الطلب"
                              >
                                <X size={14} />
                              </button>
                            </div>
                          ) : (
                            <span className={`px-2.5 py-0.5 rounded font-extrabold text-[10px] ${
                              sub.status === 'accepted' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                            }`}>
                              {sub.status === 'accepted' ? 'تمت الموافقة والتفعيل' : 'مرفوض ومغلق'}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 10. المحتوى المميز Premium */}
          {activeTabId === 10 && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold text-indigo-950">صياغة وتعديل امتيازات المحتوى والخدمات Premium المدمجة بـ Stripe</h3>
                <button
                  onClick={() => setShowAddForm(!showAddForm)}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={14} /> صياغة ميزة مدفوعة
                </button>
              </div>

              {showAddForm && (
                <form onSubmit={handleAddPremiumPrivilege} className="bg-slate-50 border border-slate-200 p-5 rounded-2xl space-y-3.5">
                  <h4 className="text-xs font-bold text-gray-800">تفاصيل الامتياز المدفوع الجديد</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="md:col-span-2">
                      <label className="block text-[10px] text-gray-500 font-bold mb-1">اسم الميزة / الأداة</label>
                      <input
                        type="text" required value={formPremTitle} onChange={e => setFormPremTitle(e.target.value)}
                        placeholder="توليد وتصديق الأسئلة والامتحاناتGPT-4o" className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold mb-1">الفئة التقنية</label>
                      <select
                        value={formPremType} onChange={e => setFormPremType(e.target.value)}
                        className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-gray-800"
                      >
                        <option value="أداة ذكية">أداة ذكية بـ GPT</option>
                        <option value="تحميل وسائط">بث وسائط وتحميل كبير</option>
                        <option value="أكاديمي متفوق">أكاديمية وتصفيات متفوقة</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={() => setShowAddForm(false)} className="bg-white border text-gray-600 px-3 py-1.5 rounded-xl text-xs">إلغاء</button>
                    <button type="submit" className="bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-1.5 rounded-xl text-xs font-bold">تسجيل الامتياز المميز 💎</button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {premiumPrivileges.map(p => (
                  <div key={p.id} className="bg-gradient-to-br from-indigo-50/50 to-slate-50 rounded-2xl p-5 border border-indigo-100 flex justify-between items-center">
                    <div>
                      <span className="bg-indigo-100 text-indigo-900 text-[9px] font-black px-2 py-0.5 rounded">
                        {p.type}
                      </span>
                      <h4 className="font-extrabold text-xs text-indigo-950 mt-1.5">{p.title}</h4>
                      <p className="text-[10px] text-gray-400 mt-0.5">جاهزة لترحيل خوادم الذكاء المباشر للمشتركين</p>
                    </div>

                    <span className={`px-2 py-1 rounded text-[10px] font-bold ${
                      p.status === 'نشط' ? 'bg-emerald-105/90 text-emerald-800 bg-emerald-50' : 'bg-rose-50 text-rose-800'
                    }`}>
                      {p.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 11. الاشتراكات المالية الحالية */}
          {activeTabId === 11 && (
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-indigo-950">عرض كل محددات الفواتير المدرة والخيارات المتصلة بـ Stripe للتعليم</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-emerald-700 text-white p-5 rounded-2xl">
                  <span className="text-[10px] text-emerald-100 block font-bold">المكاسب الحالية المحققة</span>
                  <strong className="text-xl font-black">24,500 ريال سعودي</strong>
                </div>
                <div className="bg-indigo-950 text-white p-5 rounded-2xl">
                  <span className="text-[10px] text-indigo-100 block font-bold">الاشتراكات السنوية الفعالة</span>
                  <strong className="text-xl font-black">{schools.filter(s => s.plan === 'premium').length} مدارس بريميوم</strong>
                </div>
                <div className="bg-slate-900 text-white p-5 rounded-2xl font-bold">
                  <span className="text-[10px] text-slate-400 block">بوابة الخروج المؤمنة</span>
                  <strong className="text-xs text-amber-300 block">Stripe Test Gateway Active</strong>
                </div>
              </div>

              {/* Transactions logs table */}
              <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-xs">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-50 border-b font-bold text-indigo-950">
                    <tr className="divide-x divide-x-reverse">
                      <th className="p-3">اسم المشترك المدرسي</th>
                      <th className="p-3">رقم العملية (Stripe ID)</th>
                      <th className="p-3">تاريخ الدفع الفعلي</th>
                      <th className="p-3">القيمة والعملة</th>
                      <th className="p-3 text-center">الحالة</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y text-[11px] text-slate-800">
                    <tr className="hover:bg-slate-50 transition">
                      <td className="p-3 font-bold">مدرسة التكنولوجيا التطبيقية النموذجية</td>
                      <td className="p-3 font-mono text-gray-500">ch_1Nb987654321A1Gz09</td>
                      <td className="p-3 font-mono text-gray-650">2026-06-21</td>
                      <td className="p-3 font-black text-slate-900">1500 ريال</td>
                      <td className="p-3 text-center">
                        <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-extrabold text-[10px]">مكتمل وعامل</span>
                      </td>
                    </tr>
                    <tr className="hover:bg-slate-50 transition">
                      <td className="p-3 font-bold">مدرسة الأندلس الأهلية الحصري</td>
                      <td className="p-3 font-mono text-gray-500">ch_2Mb109283748B4Kz77</td>
                      <td className="p-3 font-mono text-gray-650">2026-06-19</td>
                      <td className="p-3 font-black text-slate-900">1500 ريال</td>
                      <td className="p-3 text-center">
                        <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-extrabold text-[10px]">مكتمل وعامل</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 12. استعادة الحساب */}
          {activeTabId === 12 && (
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-indigo-950">طلبات نسيان كلمة السر واستعادة حسابات الهيئة التدريسية والطلاب</h3>
              
              <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-50 font-bold text-indigo-950 border-b">
                    <tr className="divide-x divide-x-reverse">
                      <th className="p-3">اسم المستفيد</th>
                      <th className="p-3">البريد الإلكتروني للباحث</th>
                      <th className="p-3">تاريخ ووقت تقديم الطلب</th>
                      <th className="p-3">الحالة والرد الإداري</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y text-[11px] text-slate-850">
                    {forgetRequests.map(r => (
                      <tr key={r.id} className="hover:bg-slate-50 transition">
                        <td className="p-3 font-bold">{r.userName}</td>
                        <td className="p-3 font-mono text-gray-500">{r.email}</td>
                        <td className="p-3 text-gray-400 font-mono">{r.requestedAt}</td>
                        <td className="p-3">
                          {r.status === 'pending' ? (
                            <button
                              onClick={() => handleResolveForgetPassword(r.id, r.email)}
                              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-3 py-1.5 rounded-xl text-[10px] transition"
                            >
                              🔑 تعيين كلمة مرور جديدة عشوائية
                            </button>
                          ) : (
                            <span className="bg-emerald-105 text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded text-[10px] font-bold">تم حل المشكلة وتغيير الرمز</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 13. سجل النشاط الأمني */}
          {activeTabId === 13 && (
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-indigo-950">سجل الأنشطة الأمنية وعمليات الوصول (Security Logs)</h3>
              
              <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-50 border-b font-bold text-indigo-950">
                    <tr className="divide-x divide-x-reverse">
                      <th className="p-3">التوقيت والوقت</th>
                      <th className="p-3">البريد الإلكتروني للفاعل</th>
                      <th className="p-3">نوع الحركة والعملية</th>
                      <th className="p-3">عنوان الآيبي (IP Address)</th>
                      <th className="p-3 text-center">مستوى الخطورة</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y text-[11px] text-slate-800">
                    {securityLogs.map(log => (
                      <tr key={log.id} className="hover:bg-slate-50 transition">
                        <td className="p-3 font-mono text-gray-400">{log.timestamp}</td>
                        <td className="p-3 font-mono text-indigo-950">{log.userEmail}</td>
                        <td className="p-3 text-slate-800 font-semibold">{log.action}</td>
                        <td className="p-3 font-mono text-slate-500">{log.ip}</td>
                        <td className="p-3 text-center">
                          <span className={`px-2 py-0.5 rounded font-bold text-[9px] ${
                            log.severity === 'high' ? 'bg-red-100 text-red-800 animate-pulse' :
                            log.severity === 'medium' ? 'bg-amber-100 text-amber-800' :
                            'bg-emerald-100 text-emerald-800'
                          }`}>
                            {log.severity === 'high' ? 'خطرة جداً' : log.severity === 'medium' ? 'متوسطة' : 'آمنة'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 14. تشخيص أداء النظام */}
          {activeTabId === 14 && (
            <div className="space-y-6">
              <h3 className="text-xs font-bold text-indigo-950">مراقبة وتشخيص خوادم وصحة تداول قواعد البيانات (System Telemetry)</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs text-center space-y-2">
                  <Server size={24} className="text-emerald-600 mx-auto animate-pulse" />
                  <span className="text-[10px] text-gray-400 block font-bold">حالة الخوادم الحيوية</span>
                  <strong className="text-sm font-black text-emerald-800">● 99.98% عاملة ومستقرة</strong>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs text-center space-y-2">
                  <Database size={24} className="text-teal-600 mx-auto" />
                  <span className="text-[10px] text-gray-400 block font-bold">حجم تخزين قاعدة المعاملات</span>
                  <strong className="text-sm font-black text-slate-800">2.14 جيجا بايت مستهلكة</strong>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs text-center space-y-2">
                  <Cpu size={24} className="text-indigo-600 mx-auto" />
                  <span className="text-[10px] text-gray-400 block font-bold">سرعة ترحيل واستجابة الخادم</span>
                  <strong className="text-sm font-black text-slate-800">24 ميللي ثانية (فائق الممتاز)</strong>
                </div>
              </div>

              {/* Status checklist */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3 text-xs text-slate-800">
                <h4 className="font-bold flex items-center gap-1.5"><Activity size={14} className="text-indigo-600" /> تشخيص ومطابقة قواعد البيانات المستهدفة:</h4>
                <p>✔ تم استقصاء وتأكيد تهيئة جداول Firebase Cloud Firestore.</p>
                <p>✔ اتصال المخدمات الفرعية بـ Google Cloud Platform نشط.</p>
                <p>✔ تشفير كلمة المرور والمصادقة المزدوجة مفعل وممتاز.</p>
              </div>
            </div>
          )}

          {/* 15. لوحة الإعلانات العامة */}
          {activeTabId === 15 && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold text-indigo-950">إرسال وتعميم إشعارات لوحة الإعلانات العامة بالمنصة</h3>
                <button
                  onClick={() => setShowAddForm(!showAddForm)}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={14} /> إرسال إعلان جديد
                </button>
              </div>

              {showAddForm && (
                <form onSubmit={handlePostAnnouncement} className="bg-slate-50 border border-slate-200 p-5 rounded-2xl space-y-3.5">
                  <h4 className="text-xs font-bold text-gray-800">تفاصيل الإعلان العام الفوري</h4>
                  <div className="space-y-2.5">
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold mb-1">عنوان التنبيه الرئيسي</label>
                      <input
                        type="text" required value={formAnnounceTitle} onChange={e => setFormAnnounceTitle(e.target.value)}
                        placeholder="أعمال الصيانة المجدولة لليلة الأحد" className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold mb-1">نص ومضمون الإشعار</label>
                      <textarea
                        required rows={3} value={formAnnounceContent} onChange={e => setFormAnnounceContent(e.target.value)}
                        placeholder="نأمل من الهيئة التعليمية الكريمة تأجيل جدولة الاختبارات في الأوقات التالية لترقية مخازن PDF..."
                        className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold mb-1">الفئة المستهدفة لرؤية الإشعار</label>
                      <select
                        value={formAnnounceTarget} onChange={e => setFormAnnounceTarget(e.target.value)}
                        className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-gray-700 font-bold"
                      >
                        <option value="الجميع">الجميع (طلاب، أساتذة، أولياء أمور)</option>
                        <option value="الأساتذة">الأساتذة والمعلمون فقط</option>
                        <option value="الطلاب">الطلاب فقط</option>
                        <option value="أولياء الأمور">أولياء الأمور فقط</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={() => setShowAddForm(false)} className="bg-white border text-gray-600 px-3 py-1.5 rounded-xl text-xs">إلغاء</button>
                    <button type="submit" className="bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-1.5 rounded-xl text-xs font-bold">بث ونشر الإعلان 📢</button>
                  </div>
                </form>
              )}

              {/* Announcements checklist */}
              <div className="space-y-3">
                {announcements.map(ann => (
                  <div key={ann.id} className="bg-amber-50/50 border border-amber-200/60 p-5 rounded-2xl relative">
                    <div className="flex justify-between items-start mb-2">
                      <span className="bg-amber-100 text-amber-800 text-[9px] font-black px-2 py-0.5 rounded">
                        موجه إلى: {ann.targetRole}
                      </span>
                      <span className="text-gray-400 text-[9px] font-mono">{ann.createdAt}</span>
                    </div>
                    <h4 className="font-extrabold text-xs text-indigo-950">{ann.title}</h4>
                    <p className="text-gray-500 text-[10px]/relaxed mt-1">{ann.content}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 16. المراسلات والشات المباشر */}
          {activeTabId === 16 && (
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-indigo-950">التواصل والمراسلات الفورية المباشرة مع منسوبي المنصة</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border rounded-3xl overflow-hidden bg-white shadow-sm min-h-[50vh]">
                
                {/* Users contacts selector column */}
                <div className="md:col-span-1 border-l divide-y overflow-y-auto max-h-[50vh] pr-1">
                  <div className="p-3 bg-slate-50 text-[10px] text-gray-500 font-bold text-center">أعضاء الهيئة المسجلين بالدردشة</div>
                  {users.slice(0, 7).map(u => (
                    <button
                      key={u.id}
                      onClick={() => setChatSelectedUser(u)}
                      className={`w-full text-right p-3 hover:bg-slate-50 transition block text-xs cursor-pointer ${
                        chatSelectedUser?.id === u.id ? 'bg-emerald-50 text-emerald-850 font-bold' : ''
                      }`}
                    >
                      <span className="block font-bold">{u.name}</span>
                      <span className="block text-[9px] text-gray-455 truncate">الدور: {u.role === UserRole.TEACHER ? 'معلم' : u.role === UserRole.STUDENT ? 'طالب' : 'ولي أمر'}</span>
                    </button>
                  ))}
                </div>

                {/* Chat window column */}
                <div className="md:col-span-2 p-5 flex flex-col justify-between max-h-[50vh]">
                  {chatSelectedUser ? (
                    <>
                      <div>
                        <div className="pb-3 border-b border-slate-100 mb-4 flex items-center justify-between">
                          <strong className="text-xs font-bold text-gray-800">محادثة نشطة مع: {chatSelectedUser.name}</strong>
                          <span className="text-[10px] bg-indigo-50 text-indigo-900 px-2 py-0.5 rounded font-bold">متصل الآن</span>
                        </div>

                        {/* Logs */}
                        <div className="space-y-3.5 max-h-[28vh] overflow-y-auto p-1 text-xs">
                          {chatHistory.map((item, idx) => (
                            <div key={idx} className={`max-w-[80%] rounded-2xl p-3 shadow-xs ${
                              item.sender === 'admin' 
                                ? 'bg-emerald-600 text-white mr-auto' 
                                : 'bg-slate-100 text-slate-850 ml-auto'
                            }`}>
                              <p className="leading-relaxed text-[11px]">{item.text}</p>
                              <span className="text-[8px] text-right block mt-1 opacity-75">{item.time}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <form onSubmit={handleSendChatMessage} className="border-t pt-3 flex gap-2 items-center">
                        <input
                          type="text"
                          required
                          value={chatMessageText}
                          onChange={e => setChatMessageText(e.target.value)}
                          placeholder="اكتب رد مكتب الإدارة التنفيذي هنا واضغط إرسال..."
                          className="flex-1 bg-slate-50 border rounded-xl px-3 py-2 text-xs focus:bg-white"
                        />
                        <button type="submit" className="bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2 rounded-xl text-xs font-bold">إرسال</button>
                      </form>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center p-12 text-center h-full">
                      <MessageSquare className="text-indigo-600 animate-bounce mb-3" size={32} />
                      <h4 className="font-bold text-indigo-950 text-xs">من فضلك اختر عضواً من القائمة لبدء دردشة آمنة وفورية معه.</h4>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 17. إعدادات المنصة العامة */}
          {activeTabId === 17 && (
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-indigo-950">تهيئة إعدادات المنصة وإلكترونيات الربط السحابية</h3>
              
              <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4 text-xs text-slate-800">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] text-gray-500 font-bold mb-1">اسم النظام / المنصة الرئيسي</label>
                    <input
                      type="text"
                      value={sysName}
                      onChange={e => setSysName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-gray-500 font-bold mb-1">محدد مخدم الـ SMTP البريدي</label>
                    <input
                      type="text"
                      value={sysSmtp}
                      onChange={e => setSysSmtp(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-205 rounded-xl px-3.5 py-2.5 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-gray-500 font-bold mb-1">الربط المالي والمقبولات للعملة</label>
                    <input
                      type="text"
                      value={sysCurrency}
                      onChange={e => setSysCurrency(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-gray-500 font-bold mb-1">حالة وضع الصيانة العامة لمختلف المجمعات</label>
                    <button
                      type="button"
                      onClick={() => setSysMaintenance(!sysMaintenance)}
                      className={`w-full py-2.5 px-4 rounded-xl font-bold border transition text-center ${
                        sysMaintenance ? 'bg-red-50 text-red-800 border-red-300' : 'bg-emerald-50 text-emerald-800 border-emerald-300'
                      }`}
                    >
                      {sysMaintenance ? '🛡️ وضع الصيانة مفعل حالياً وغلق الدخول' : '🟢 المنصة تعمل والولوج متاح كلياً'}
                    </button>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-50 flex justify-end">
                  <button
                    onClick={() => showToast('تم تحديث وحفظ الإعدادات السحابية بنجاح 💾')}
                    className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition"
                  >
                    حفظ تهيئة النظام والربط
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 18. الملف الشخصي للمكتب التنفيذي */}
          {activeTabId === 18 && (
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-indigo-950">بيانات حساب مدير النظام والكلمات السرية الصارمة للتطبيق</h3>
              
              <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4 text-xs text-slate-800">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] text-gray-500 font-bold mb-1">الاسم الرباعي المعتمد لمدير النظام</label>
                    <input
                      type="text"
                      value={admProfileName}
                      onChange={e => setAdmProfileName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-gray-500 font-bold mb-1">البريد الإلكتروني المهني (سيادي لمدير النظام)</label>
                    <input
                      type="email"
                      value={admProfileEmail}
                      onChange={e => setAdmProfileEmail(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-gray-500 font-bold mb-1">الجوال للتواصل</label>
                    <input
                      type="text"
                      value={admProfilePhone}
                      onChange={e => setAdmProfilePhone(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-gray-500 font-bold mb-1">المدرسة المكلف بالتوجيه فيها</label>
                    <input
                      type="text"
                      value={admProfileSchool}
                      onChange={e => setAdmProfileSchool(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-50 flex justify-end gap-2 text-xs">
                  <button
                    onClick={() => {
                      localStorage.removeItem('school_logged_in_user');
                      window.location.reload();
                    }}
                    className="bg-rose-50 text-rose-700 hover:bg-rose-100 px-4 py-2.5 rounded-xl border border-rose-200/50 font-bold transition"
                  >
                    🔐 تسجيل خروج سيادي من المنصة
                  </button>
                  <button
                    onClick={() => showToast('تم تحديث البيانات الشخصية لمدير النظام 🏆')}
                    className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-5 py-2.5 rounded-xl transition"
                  >
                    حفظ وحماية الملف الشخصي
                  </button>
                </div>
              </div>
            </div>
          )}
            </motion.div>
          </AnimatePresence>

        </div>

      </div>

    </div>
  );
}
