import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus, 
  Sparkles, 
  FileText, 
  ListTodo, 
  Upload, 
  MessageSquare, 
  CheckCircle, 
  Clock, 
  Video, 
  BookOpen, 
  Check, 
  GraduationCap, 
  ChevronLeft,
  X,
  RefreshCw,
  Send,
  User,
  Star,
  Award,
  Radio,
  Trash2,
  HelpCircle,
  Menu,
  Lock,
  Cpu
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { dbService } from '../lib/dbService';
import { localCacheService } from '../services/localCacheService';
import { VoiceInputButton } from './VoiceInputButton';
import { 
  UserProfile, 
  Subject, 
  Exam, 
  Question, 
  Homework, 
  ExamSubmission, 
  HomeworkSubmission, 
  ChatMessage,
  UserRole
} from '../types';

// Import our custom modules
import TeacherScheduleAttendance from './TeacherScheduleAttendance';
import TeacherVoiceQA from './TeacherVoiceQA';
import TeacherRatingsStats from './TeacherRatingsStats';

interface TeacherPortalProps {
  currentUser: UserProfile;
}

export default function TeacherPortal({ currentUser }: TeacherPortalProps) {
  if (currentUser.role !== UserRole.TEACHER) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-8 text-center bg-slate-50">
        <div className="max-w-xl rounded-3xl border border-rose-200 bg-white p-10 shadow-lg">
          <h1 className="text-2xl font-black text-rose-700">غير مصرح بالدخول</h1>
          <p className="mt-4 text-sm text-slate-600">
            هذه الصفحة مخصصة للمعلمين فقط. يرجى تسجيل الدخول بحساب معلم صالح للوصول إلى هذه اللوحة.
          </p>
        </div>
      </div>
    );
  }

  // --- Core States ---
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [homeworks, setHomeworks] = useState<Homework[]>([]);
  const [examSubmissions, setExamSubmissions] = useState<ExamSubmission[]>([]);
  const [hwSubmissions, setHwSubmissions] = useState<HomeworkSubmission[]>([]);
  const [chats, setChats] = useState<ChatMessage[]>([]);
  const [students, setStudents] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  // Active Tab: 1 to 16 in order as requested
  const [activeTab, setActiveTab] = useState<number>(1);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  
  // Mobile side drawer toggle
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);

  // --- TAB 3: Question Bank States (Mock + Dynamic) ---
  const [questionBank, setQuestionBank] = useState<Question[]>(() => {
    const saved = localStorage.getItem('teacher_question_bank');
    return saved ? JSON.parse(saved) : [
      { id: 'qb-1', text: 'ما هو المبدأ الأساسي لعمل الشبكات التلاففية (CNN)؟', type: 'mcq', options: ['معالجة الصور والأنماط البصرية', 'معالجة النصوص التسلسلية', 'تحليل القوائم المالية', 'تصميم قواعد البيانات'], correctAnswer: 'معالجة الصور والأنماط البصرية' },
      { id: 'qb-2', text: 'ما فائدة استخدام معدل مخرجات التعلم الذكي في التدريب؟', type: 'mcq', options: ['تجنب تلاشي المنحدر وانفجاره', 'تسريع المعالجات الحسابية لبطاقة الرسومات', 'تقليل عدد المعطيات النصية', 'أرشفة الدرجات المدرسية'], correctAnswer: 'تجنب تلاشي المنحدر وانفجاره' },
      { id: 'qb-3', text: 'أي مما يلي لا يعتمد على خوارزميات التعلم العميق (Deep Learning)؟', type: 'mcq', options: ['تصفية رسائل البريد الكلاسيكي الثنائي', 'تحليل صور الرنين المغناطيسي الطبية', 'توليد لغات برمجية كاملة بـ LLMs', 'قيادة كبسولات النقل ذاتية القيادة'], correctAnswer: 'تصفية رسائل البريد الكلاسيكي الثنائي' }
    ];
  });
  const [newQbText, setNewQbText] = useState('');
  const [newQbOptions, setNewQbOptions] = useState(['', '', '', '']);
  const [newQbCorrect, setNewQbCorrect] = useState('');
  const [qbFilterSubject, setQbFilterSubject] = useState('');

  // --- TAB 4: Manual Exam Creator Fields ---
  const [showManualCreator, setShowManualCreator] = useState(false);
  const [manualTitle, setManualTitle] = useState('');
  const [manualDuration, setManualDuration] = useState(15);
  const [manualQuestions, setManualQuestions] = useState<Question[]>([]);
  const [currentQText, setCurrentQText] = useState('');
  const [currentQType, setCurrentQType] = useState<'mcq' | 'essay'>('mcq');
  const [currentQOptions, setCurrentQOptions] = useState<string[]>(['', '', '', '']);
  const [currentQCorrect, setCurrentQCorrect] = useState('');

  // --- TAB 2: Add Material Fields ---
  const [showAddMaterial, setShowAddMaterial] = useState<string | null>(null);
  const [matTitle, setMatTitle] = useState('');
  const [matType, setMatType] = useState<'video' | 'pdf' | 'audio' | 'link'>('video');
  const [matUrl, setMatUrl] = useState('');

  // --- TAB 5: Grading/Results State ---
  const [gradingSubm, setGradingSubm] = useState<ExamSubmission | null>(null);
  const [gradingHwSubm, setGradingHwSubm] = useState<HomeworkSubmission | null>(null);
  const [gradeScore, setGradeScore] = useState<number>(10);
  const [gradeFeedback, setGradeFeedback] = useState('');

  // --- TAB 6: Homework Creator Fields ---
  const [showAddHw, setShowAddHw] = useState(false);
  const [hwTitle, setHwTitle] = useState('');
  const [hwInstructions, setHwInstructions] = useState('');
  const [hwDueDate, setHwDueDate] = useState('');

  // --- TAB 7: Live Sessions States ---
  const [liveSessions, setLiveSessions] = useState([
    { id: 'session-1', title: 'مقدمة في الذكاء الاصطناعي وبايثون المتقدمة', time: 'اليوم، 19:30', duration: 45, subject: 'الذكاء الاصطناعي والتوليد الذكي', status: 'live' },
    { id: 'session-2', title: 'حلقة نقاش جماعية حول أساسيات تطوير واجهات الويب', time: 'الأربعاء المقبل، 11:00', duration: 60, subject: 'تطوير تطبيقات الويب', status: 'scheduled' }
  ]);
  const [showAddSession, setShowAddSession] = useState(false);
  const [sessTitle, setSessTitle] = useState('');
  const [sessTime, setSessTime] = useState('');
  const [sessDuration, setSessDuration] = useState(45);
  const [sessSubject, setSessSubject] = useState('');
  const [activeBroadcastingSessionId, setActiveBroadcastingSessionId] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoStopped, setIsVideoStopped] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // --- TAB 10: Chats State ---
  const [activeChatStudentId, setActiveChatStudentId] = useState<string>('');
  const [chatInputText, setChatInputText] = useState('');

  // --- TAB 13: AI Exam Builder States ---
  const [aiTopic, setAiTopic] = useState('');
  const [aiGrade, setAiGrade] = useState('الصف الأول الثانوي');
  const [aiCount, setAiCount] = useState(3);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiError, setAiError] = useState('');
  const [previewExam, setPreviewExam] = useState<Omit<Exam, 'id' | 'createdAt'> | null>(null);

  // --- TAB 16: Profile Editor States ---
  const [profName, setProfName] = useState(currentUser.name);
  const [profEmail, setProfEmail] = useState(currentUser.email);
  const [profPhone, setProfPhone] = useState(currentUser.phone || '+20 100 987 6543');
  const [profBio, setProfBio] = useState('معلم شغوف بنقل مفاهيم التقدم الرقمي، وتصميم المساقات الأكاديمية وحزم الذكاء الاصطناعي للطلبة.');
  const [profPassword, setProfPassword] = useState('******');
  const [showProfConfirm, setShowProfConfirm] = useState(false);

  // 16 exact listed tabs in order
  const TABS_CONFIG = [
    { num: 1, label: 'الرئيسية', icon: '🏠', color: 'text-emerald-500' },
    { num: 2, label: 'موادّي', icon: '📚', color: 'text-blue-500' },
    { num: 3, label: 'بنك الأسئلة', icon: '❓', color: 'text-amber-500' },
    { num: 4, label: 'الاختبارات', icon: '📝', color: 'text-purple-500' },
    { num: 5, label: 'النتائج', icon: '📊', color: 'text-indigo-500' },
    { num: 6, label: 'الواجبات', icon: '📋', color: 'text-teal-500' },
    { num: 7, label: 'الجلسات المباشرة', icon: '📡', color: 'text-red-500' },
    { num: 8, label: 'جدول الحصص', icon: '🗃', color: 'text-cyan-500' },
    { num: 9, label: 'الحضور والغياب', icon: '🗓', color: 'text-orange-500' },
    { num: 10, label: 'الرسائل المباشرة', icon: '💬', color: 'text-pink-500' },
    { num: 11, label: 'تقييماتي من الطلاب', icon: '⭐', color: 'text-yellow-500' },
    { num: 12, label: 'الشروحات الصوتية', icon: '🎙', color: 'text-violet-500' },
    { num: 13, label: 'مولّد الأسئلة الذكي', icon: '🤖', color: 'text-fuchsia-500' },
    { num: 14, label: 'أسئلة الطلاب', icon: '❓', color: 'text-rose-500' },
    { num: 15, label: 'الإحصاءات', icon: '📈', color: 'text-sky-500' },
    { num: 16, label: 'الملف الشخصي', icon: '👤', color: 'text-slate-500' }
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const allSubjects = await dbService.getSubjects();
      const filteredSubjects = allSubjects.filter(s => s.teacherId === currentUser.id);
      setSubjects(filteredSubjects);
      if (filteredSubjects.length > 0) {
        setSelectedSubjectId(filteredSubjects[0].id);
        setQbFilterSubject(filteredSubjects[0].name);
        setSessSubject(filteredSubjects[0].name);
      }

      const allExams = await dbService.getExams();
      setExams(allExams.filter(e => e.teacherId === currentUser.id));

      const allHomeworks = await dbService.getHomeworks();
      setHomeworks(allHomeworks.filter(h => h.teacherId === currentUser.id));

      const allExamSubm = await dbService.getExamSubmissions();
      setExamSubmissions(allExamSubm);

      const allHwSubm = await dbService.getHomeworkSubmissions();
      setHwSubmissions(allHwSubm);

      const allChats = await dbService.getChats();
      setChats(allChats);

      const allUsers = await dbService.getUsers();
      // Filter students by this teacher's schoolId to strictly avoid seeing other schools!
      const schoolStudents = allUsers.filter(u => u.role === UserRole.STUDENT && u.schoolId === currentUser.schoolId);
      setStudents(schoolStudents);
      if (schoolStudents.length > 0) {
        setActiveChatStudentId(schoolStudents[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // --- TAB 3: Question Bank Handlers ---
  const handleAddQbQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQbText || !newQbCorrect) return;
    const newQ: Question = {
      id: 'qb-' + Math.random().toString(36).substring(2, 9),
      text: newQbText,
      type: 'mcq',
      options: newQbOptions.filter(o => o.trim() !== ''),
      correctAnswer: newQbCorrect
    };
    const updated = [newQ, ...questionBank];
    setQuestionBank(updated);
    localStorage.setItem('teacher_question_bank', JSON.stringify(updated));
    setNewQbText('');
    setNewQbCorrect('');
    setNewQbOptions(['', '', '', '']);
  };

  const handleDeleteQbQuestion = (id: string) => {
    const updated = questionBank.filter(q => q.id !== id);
    setQuestionBank(updated);
    localStorage.setItem('teacher_question_bank', JSON.stringify(updated));
  };

  // --- TAB 13: AI Exam Generator Handler ---
  const handleGenerateExamAi = async () => {
    if (!aiTopic) return;
    setAiGenerating(true);
    setAiError('');
    setPreviewExam(null);
    try {
      const cacheKey = localCacheService.generateExamCacheKey(aiTopic, aiGrade, Number(aiCount));
      const cachedExam = localCacheService.loadFromLocalCache(cacheKey);
      
      if (cachedExam) {
        await new Promise(resolve => setTimeout(resolve, 300));
        setPreviewExam({
          title: cachedExam.title || 'اختبار مخصص بذكاء اصطناعي',
          subjectId: selectedSubjectId,
          teacherId: currentUser.id,
          duration: cachedExam.duration || 15,
          questions: cachedExam.questions || [],
          isAiGenerated: true
        });
        setAiGenerating(false);
        return;
      }

      const response = await fetch('/api/gemini/generate-exam', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: aiTopic,
          gradeLevel: aiGrade,
          count: Number(aiCount)
        })
      });
      const data = await response.json();
      if (data.error) {
        setAiError(data.error);
      } else {
        localCacheService.saveToLocalCache(cacheKey, data);
        setPreviewExam({
          title: data.title || 'اختبار مولَّد ذكياً',
          subjectId: selectedSubjectId,
          teacherId: currentUser.id,
          duration: data.duration || 15,
          questions: data.questions || [],
          isAiGenerated: true
        });
      }
    } catch (err) {
      setAiError('فشل التوليد. الرجاء إدخال تفصيل المفهوم ومعاودة الاتصال.');
    } finally {
      setAiGenerating(false);
    }
  };

  const handleSavePreviewExam = async () => {
    if (!previewExam) return;
    try {
      await dbService.addExam({
        ...previewExam,
        subjectId: selectedSubjectId
      });
      setPreviewExam(null);
      setAiTopic('');
      fetchData();
      setActiveTab(4); // Transfer to Tab 4 "الاختبارات"
    } catch (err) {
      console.error(err);
    }
  };

  // --- TAB 4: Manual Exam Creator Handlers ---
  const handleAddQuestionManual = () => {
    if (!currentQText) return;
    const q: Question = {
      id: 'q-' + Math.random().toString(36).substring(2, 9),
      text: currentQText,
      type: currentQType,
      options: currentQType === 'mcq' ? currentQOptions.filter(o => o.trim() !== '') : undefined,
      correctAnswer: currentQCorrect || (currentQType === 'mcq' ? currentQOptions[0] : '')
    };
    setManualQuestions([...manualQuestions, q]);
    setCurrentQText('');
    setCurrentQOptions(['', '', '', '']);
    setCurrentQCorrect('');
  };

  const handleSaveManualExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualTitle || manualQuestions.length === 0) return;
    try {
      await dbService.addExam({
        title: manualTitle,
        subjectId: selectedSubjectId,
        teacherId: currentUser.id,
        duration: manualDuration,
        questions: manualQuestions,
        isAiGenerated: false
      });
      setManualTitle('');
      setManualQuestions([]);
      setShowManualCreator(false);
      fetchData();
      setActiveTab(4); // Redirect to Tab 4 "الاختبارات"
    } catch (err) {
      console.error(err);
    }
  };

  // --- TAB 2: Add Material Handler ---
  const handleAddMaterialItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!matTitle || !matUrl) return;
    try {
      await dbService.addMaterial(showAddMaterial!, {
        title: matTitle,
        type: matType,
        url: matUrl
      });
      setMatTitle('');
      setMatUrl('');
      setShowAddMaterial(null);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // --- TAB 6: Add Homework Handler ---
  const handleAddHomework = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hwTitle || !hwDueDate) return;
    try {
      await dbService.addHomework({
        title: hwTitle,
        instructions: hwInstructions,
        subjectId: selectedSubjectId,
        teacherId: currentUser.id,
        dueDate: new Date(hwDueDate).toISOString()
      });
      setHwTitle('');
      setHwInstructions('');
      setHwDueDate('');
      setShowAddHw(false);
      fetchData();
      setActiveTab(6); // Relocate to Tab 6 "الواجبات"
    } catch (err) {
      console.error(err);
    }
  };

  // --- TAB 5: Grading/Evaluation Handlers ---
  const handleGradeExamSubmSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradingSubm) return;
    try {
      await dbService.gradeSubmission(gradingSubm.id, gradeScore, gradeFeedback);
      setGradingSubm(null);
      setGradeFeedback('');
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleGradeHomeworkSubmSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradingHwSubm) return;
    try {
      await dbService.gradeHomework(gradingHwSubm.id, gradeScore, gradeFeedback);
      setGradingHwSubm(null);
      setGradeFeedback('');
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // --- TAB 7: Live Session broadcasting simulator ---
  const startLocalCamera = async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }
    } catch (err) {
      console.warn('Real camera stream blocked or unavailable in frame. Broadcasting simulated graphic...', err);
    }
  };

  const stopLocalCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  const handleStartLiveBroadcasting = (id: string) => {
    setActiveBroadcastingSessionId(id);
    startLocalCamera();
  };

  const handleCloseBroadcasting = () => {
    stopLocalCamera();
    setActiveBroadcastingSessionId(null);
  };

  const handleAddLiveSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessTitle) return;
    const newSess = {
      id: 'session-' + Math.random().toString(36).substring(2, 9),
      title: sessTitle,
      time: sessTime || 'اليوم، 20:00',
      duration: sessDuration,
      subject: sessSubject || 'مادة التدريس العامة',
      status: 'scheduled'
    };
    setLiveSessions([newSess, ...liveSessions]);
    setSessTitle('');
    setShowAddSession(false);
  };

  // --- TAB 10: Chat Messaging Handler ---
  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInputText.trim() || !activeChatStudentId) return;
    try {
      const sent = await dbService.sendChatMessage(
        currentUser.id,
        currentUser.name,
        currentUser.role,
        activeChatStudentId,
        chatInputText
      );
      setChats([...chats, sent]);
      setChatInputText('');
    } catch (err) {
      console.error(err);
    }
  };

  const activeChatMessages = chats.filter(
    c => (c.senderId === currentUser.id && c.receiverId === activeChatStudentId) ||
         (c.senderId === activeChatStudentId && c.receiverId === currentUser.id)
  );

  // --- TAB 16: Save Profile update ---
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setShowProfConfirm(true);
    setTimeout(() => {
      setShowProfConfirm(false);
    }, 4000);
  };

  return (
    <div id="teacher-portal" className="text-right flex flex-col lg:flex-row gap-6 min-h-screen font-sans" dir="rtl">
      
      {/* Mobile structural Tab toggle bar */}
      <div className="lg:hidden bg-white border border-gray-150 p-4 rounded-2xl shadow-sm flex justify-between items-center w-full">
        <button 
          onClick={() => setShowMobileSidebar(!showMobileSidebar)}
          className="text-gray-700 p-2 hover:bg-slate-50 rounded-xl border flex items-center gap-2 text-xs font-bold font-sans"
        >
          <Menu size={18} />
          <span>تصفح الأقسام والـ 16 قائمة</span>
        </button>
        <div className="text-left">
          <span className="text-[10px] text-gray-400 block font-bold text-left">القسم النشط حالياً:</span>
          <span className="text-xs font-extrabold text-emerald-800">{TABS_CONFIG.find(t => t.num === activeTab)?.label}</span>
        </div>
      </div>

      {/* Floating navigation overlay drawer for Mobile */}
      <AnimatePresence>
        {showMobileSidebar && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-50 flex justify-end"
            onClick={() => setShowMobileSidebar(false)}
          >
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="bg-white w-[290px] h-full p-6 text-gray-800 flex flex-col justify-between overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              <div className="space-y-6">
                <div className="flex justify-between items-center border-b pb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">👨‍🏫</span>
                    <h3 className="font-extrabold text-sm text-gray-900">بوابة الأستاذ المتميز</h3>
                  </div>
                  <button onClick={() => setShowMobileSidebar(false)} className="text-gray-500"><X size={18} /></button>
                </div>

                <div className="space-y-1.55">
                  {TABS_CONFIG.map(tab => {
                    const isActive = activeTab === tab.num;
                    return (
                      <button
                        key={tab.num}
                        onClick={() => {
                          setActiveTab(tab.num);
                          setShowMobileSidebar(false);
                        }}
                        className="w-full text-right px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between transition relative overflow-hidden"
                        style={{ color: isActive ? '#ffffff' : '#4b5563' }}
                      >
                        {isActive && (
                          <motion.div
                            layoutId="activeTeacherMobileTabBg"
                            className="absolute inset-0 bg-emerald-600 rounded-xl -z-10 shadow-md"
                            transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                          />
                        )}
                        <div className="flex items-center gap-2.5 z-10">
                          <span className="text-sm">{tab.icon}</span>
                          <span>{tab.label}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t pt-4 text-center text-[10px] text-gray-400 font-bold">
                مدرسة التكنولوجيا النموذجية
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* DESKTOP SIDEBAR - Right Hand Side RTL */}
      <div className="hidden lg:flex flex-col bg-white border border-gray-150 p-5 rounded-3xl w-[265px] h-fit md:sticky md:top-6 space-y-5 shadow-sm">
        <div className="text-center pb-4 border-b">
          <span className="text-2xl block mb-2">👨‍🏫</span>
          <h2 className="font-extrabold text-sm text-gray-900 leading-snug">بوابة الأستاذ المتميز</h2>
          <span className="text-[11px] text-gray-400 font-bold block mt-0.5">{currentUser.name}</span>
          <span className="text-[10px] bg-emerald-50 text-emerald-800 px-3 py-0.5 rounded-full font-extrabold mt-2 inline-block">الهيئة التعليمية</span>
        </div>

        {/* 16 Tabs exact list in order */}
        <div className="space-y-1 max-h-[580px] overflow-y-auto pr-1">
          {TABS_CONFIG.map(tab => {
            const isActive = activeTab === tab.num;
            return (
              <button
                key={tab.num}
                onClick={() => setActiveTab(tab.num)}
                className="w-full text-right px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2.5 transition relative overflow-hidden"
                style={{ color: isActive ? '#ffffff' : '#6b7280' }}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeTeacherTabBg"
                    className="absolute inset-0 bg-slate-900 rounded-xl -z-10 shadow-md"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}
                <span className="text-sm z-10">{tab.icon}</span>
                <span className="z-10">{tab.label}</span>
                {isActive && (
                  <span className="mr-auto w-1.5 h-1.5 rounded-full bg-emerald-400 z-10"></span>
                )}
              </button>
            );
          })}
        </div>

        <div className="bg-slate-50 rounded-2xl p-3 border text-center">
          <span className="text-[9px] text-gray-400 font-bold block">مدرستك الحالية:</span>
          <span className="text-[11px] text-gray-800 font-extrabold block truncate mt-0.5">مدرسة التكنولوجيا التطبيقية</span>
        </div>
      </div>

      {/* VIEWPORT CONTROLLER - Left Hand Side RTL */}
      <div className="flex-1 space-y-6">
        
        {/* UPPER BANNER HERO CARD */}
        <div className="bg-gradient-to-r from-teal-900 via-indigo-950 to-slate-900 rounded-3xl p-6 text-white shadow-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden">
          <div className="absolute right-0 top-0 w-24 h-24 bg-teal-500/10 blur-xl rounded-full"></div>
          <div className="z-10">
            <div className="flex items-center gap-1.5 bg-emerald-400/20 text-emerald-300 px-3 py-1 rounded-full text-[10px] font-extrabold w-fit mb-2">
              <Sparkles size={11} /> صرح معلم المستقبل والتحصيل التقديري
            </div>
            <h1 className="text-xl md:text-2xl font-extrabold tracking-tight">أهلاً بك، {currentUser.name}</h1>
            <p className="text-teal-100 text-xs mt-1 max-w-xl leading-relaxed">
              تحكم بمساقك الدراسي، ولد امتحاناتك بالـ AI في ثوان معدودة، وتواصل مباشرة مع طلابك لمراقبتهم وتوجيههم بالشكل الذي يستحقونه.
            </p>
          </div>
          <div className="flex gap-2 z-10 font-bold">
            <button 
              onClick={() => setActiveTab(13)}
              className="bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-[11px] px-4 py-2.5 rounded-xl shadow-md flex items-center gap-1.5 transition"
            >
              <Sparkles size={13} /> التوليد بالذكاء الاصطناعي 🧠
            </button>
          </div>
        </div>

        {/* LOADING ANIMATION */}
        {loading ? (
          <div className="flex justify-center items-center py-24 bg-white rounded-3xl border">
            <div className="animate-spin rounded-full h-9 w-9 border-b-2 border-emerald-600"></div>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-6 pr-0.5"
            >
            
            {/* 1. الرئيسية TAB */}
            {activeTab === 1 && (
              <div className="space-y-6">
                {/* 4 Cards Stats requested */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm flex items-center gap-4 hover:shadow-md transition">
                    <span className="text-3xl bg-blue-50 p-3 rounded-xl">📚</span>
                    <div>
                      <span className="text-gray-400 text-[10px] block font-bold">موادّي الدراسية</span>
                      <span className="text-xl font-extrabold text-gray-900 block mt-0.5">{subjects.length} مقررات</span>
                    </div>
                  </div>
                  <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm flex items-center gap-4 hover:shadow-md transition">
                    <span className="text-3xl bg-amber-50 p-3 rounded-xl">❓</span>
                    <div>
                      <span className="text-gray-400 text-[10px] block font-bold">بنك الأسئلة المعتمد</span>
                      <span className="text-xl font-extrabold text-gray-900 block mt-0.5">{questionBank.length} أسئلة</span>
                    </div>
                  </div>
                  <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm flex items-center gap-4 hover:shadow-md transition">
                    <span className="text-3xl bg-purple-50 p-3 rounded-xl">📝</span>
                    <div>
                      <span className="text-gray-400 text-[10px] block font-bold">اختباراتي المنشورة</span>
                      <span className="text-xl font-extrabold text-gray-900 block mt-0.5">{exams.length} امتحانات</span>
                    </div>
                  </div>
                  <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm flex items-center gap-4 hover:shadow-md transition">
                    <span className="text-3xl bg-emerald-50 p-3 rounded-xl">👨🎓</span>
                    <div>
                      <span className="text-gray-400 text-[10px] block font-bold">طلاب المدرسة</span>
                      <span className="text-xl font-extrabold text-gray-900 block mt-0.5">{students.length} طلاب</span>
                    </div>
                  </div>
                </div>

                {/* Dashboard Directory lists */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Students directory list */}
                  <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm lg:col-span-2 space-y-4">
                    <div className="flex justify-between items-center border-b pb-3">
                      <h3 className="font-extrabold text-xs text-gray-900">نظرة عامة على طلاب مدرستك:</h3>
                      <button onClick={() => setActiveTab(10)} className="text-emerald-700 hover:text-emerald-900 text-[10px] font-bold underline">مراسلتهم جميعاً</button>
                    </div>
                    <div className="space-y-2.5 max-h-80 overflow-y-auto">
                      {students.map(std => (
                        <div key={std.id} className="bg-slate-50 border p-3 rounded-xl flex justify-between items-center text-xs hover:border-gray-300">
                          <div className="flex items-center gap-2.5">
                            <span className="text-lg">👤</span>
                            <div>
                              <strong className="text-gray-950 font-bold block">{std.name}</strong>
                              <span className="text-gray-400 text-[10px] font-mono mt-0.5 block">{std.email}</span>
                            </div>
                          </div>
                          <span className="bg-indigo-50 text-indigo-750 text-[9px] font-extrabold px-2 py-0.5 rounded-lg border border-indigo-150 uppercase">
                            {std.gradeLevel || 'الصف الأول الثانوي'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Sidebar instructions & limits disclaimer */}
                  <div className="bg-amber-14/15 border border-amber-200 p-5 rounded-2xl space-y-4 md:col-span-1">
                    <h4 className="font-bold text-amber-950 text-xs flex items-center gap-1.5">
                      <Lock size={15} className="text-amber-800" /> قيود وصلاحيات دور المعلم:
                    </h4>
                    <p className="text-gray-600 text-[11px] leading-relaxed font-semibold">
                      تأكيداً للأغراض السلوكية والمنهاجية، لا تملك صلاحيات إدارة المدرسة المباشرة:
                    </p>
                    <ul className="list-disc list-inside text-[11px] text-gray-500 space-y-2 leading-relaxed">
                      <li>لا ترى مدارس أخرى (مدرستك فقط)</li>
                      <li>لا تُنشئ حسابات للطلبة أو الأساتذة</li>
                      <li>لا تدير الاشتراكات أو المدفوعات</li>
                      <li>لا يرسل إعلانات عامة للمنصة كاملة</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* 2. موادّي TAB */}
            {activeTab === 2 && (
              <div className="space-y-6">
                <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                  <div>
                    <h3 className="font-extrabold text-sm text-gray-900">المواد والمناهج المفصلة التي تدرّسها</h3>
                    <p className="text-gray-500 text-xs mt-0.5">مراجعة المواد والدروس، ورفع المحاضرات وملفات الـ PDF لطلابك.</p>
                  </div>
                </div>

                <AnimatePresence>
                  {showAddMaterial && (
                    <motion.form 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      onSubmit={handleAddMaterialItem}
                      className="bg-emerald-50/50 border border-emerald-200 p-5 rounded-2xl space-y-4 overflow-hidden"
                    >
                      <div className="flex justify-between items-center">
                        <h4 className="font-bold text-emerald-950 text-xs">إضافة محاضرة أو درس جديد للمادة</h4>
                        <button type="button" onClick={() => setShowAddMaterial(null)} className="text-emerald-700 hover:text-emerald-950"><X size={16} /></button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                        <div className="md:col-span-1">
                          <label className="block text-gray-700 text-xs font-bold mb-1">اسم المحاضرة</label>
                          <input
                            type="text"
                            required
                            value={matTitle}
                            onChange={e => setMatTitle(e.target.value)}
                            placeholder="مثال: مبادئ الذكاء الاصطناعي وبايثون"
                            className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs focus:outline-emerald-600"
                          />
                        </div>
                        <div>
                          <label className="block text-gray-700 text-xs font-bold mb-1">نوع المصدر</label>
                          <select
                            value={matType}
                            onChange={e => setMatType(e.target.value as any)}
                            className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs focus:outline-emerald-600"
                          >
                            <option value="video">فيديو مصور</option>
                            <option value="pdf">ملف شرح PDF</option>
                            <option value="audio">شرح صوتي</option>
                            <option value="link">مرجع خارجي</option>
                          </select>
                        </div>
                        <div className="md:col-span-2 flex gap-2">
                          <div className="flex-1">
                            <label className="block text-gray-700 text-xs font-bold mb-1">الرابط المعتمد</label>
                            <input
                              type="text"
                              required
                              value={matUrl}
                              onChange={e => setMatUrl(e.target.value)}
                              placeholder="https://example.com/lecture"
                              className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs"
                            />
                          </div>
                          <button
                            type="submit"
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs h-9 px-4 rounded-xl self-end"
                          >
                            حفظ المصدر
                          </button>
                        </div>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {subjects.map(sub => (
                    <div key={sub.id} className="bg-white p-6 rounded-2xl border border-gray-150 shadow-sm space-y-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="bg-indigo-50 text-indigo-750 text-xs font-extrabold px-3 py-0.5 rounded-lg border border-indigo-150">
                            {sub.gradeLevel}
                          </span>
                          <h3 className="font-extrabold text-gray-900 text-base mt-2">{sub.name}</h3>
                          <span className="text-[11px] text-gray-400 font-bold block mt-0.5">رمز المقرر: {sub.code}</span>
                        </div>
                        <button
                          onClick={() => {
                            setShowAddMaterial(sub.id);
                            setSelectedSubjectId(sub.id);
                          }}
                          className="text-emerald-700 font-extrabold text-xs hover:underline flex items-center gap-1"
                        >
                          <Plus size={14} /> إضافة ملف شرح
                        </button>
                      </div>

                      {/* Material listings */}
                      <div className="border-t border-gray-100 pt-4 space-y-2">
                        <h4 className="font-bold text-xs text-slate-800">الملفات والشروحات والروابط المرفوعة:</h4>
                        {sub.materials && sub.materials.length > 0 ? (
                          sub.materials.map(mat => (
                            <div key={mat.id} className="bg-slate-50 border p-3 rounded-xl flex justify-between items-center text-xs">
                              <span className="font-semibold text-gray-800">{mat.title}</span>
                              <div className="flex items-center gap-2">
                                <span className="bg-slate-100 text-gray-500 text-[10px] font-bold px-2.5 py-0.5 rounded capitalize">{mat.type}</span>
                                <a href={mat.url} target="_blank" rel="noreferrer" className="text-emerald-600 font-bold hover:underline">معاينة</a>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="py-6 text-center text-gray-400 text-xs border border-dashed rounded-xl">
                            لا تتوفر ملفات مرفوعة لهذا المقرر حالياً.
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 3. بنك الأسئلة TAB */}
            {activeTab === 3 && (
              <div className="space-y-6">
                <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm">
                  <h3 className="font-extrabold text-sm text-gray-900">إدارة بنك الأسئلة والمخزون الخاص بك</h3>
                  <p className="text-gray-500 text-xs mt-0.5">إضافة، تعديل أو مسح أسئلة متعددة الخيارات لتوليد الاختبارات يدوياً لاحقاً بمرونة تامة.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Create QB card */}
                  <form onSubmit={handleAddQbQuestion} className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm space-y-4 h-fit lg:col-span-1">
                    <h4 className="font-black text-xs text-gray-900">إضافة سؤال جديد للتخزين:</h4>
                    
                    <div>
                      <label className="block text-gray-700 text-[11px] font-bold mb-1">صيغة السؤال</label>
                      <input
                        type="text"
                        required
                        value={newQbText}
                        onChange={e => setNewQbText(e.target.value)}
                        placeholder="اكتب السؤال بوضوح ولغة فصحى"
                        className="w-full bg-slate-50 border rounded-xl px-3 py-2 text-xs focus:bg-white"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-gray-700 text-[11px] font-bold mb-1">الخيارات الأربعة المتوفرة</label>
                      {newQbOptions.map((opt, oIdx) => (
                        <input
                          key={oIdx}
                          type="text"
                          required
                          value={opt}
                          onChange={e => {
                            const copy = [...newQbOptions];
                            copy[oIdx] = e.target.value;
                            setNewQbOptions(copy);
                          }}
                          placeholder={`الخيار ${oIdx+1}`}
                          className="w-full bg-slate-50 border rounded-lg px-2.5 py-1.5 text-xs focus:bg-white"
                        />
                      ))}
                    </div>

                    <div>
                      <label className="block text-gray-700 text-[11px] font-bold mb-1">الجواب الصحيح المعتمد للحساب (مطابق لأحدها)</label>
                      <input
                        type="text"
                        required
                        value={newQbCorrect}
                        onChange={e => setNewQbCorrect(e.target.value)}
                        placeholder="طابق الجواب بالضبط"
                        className="w-full bg-slate-50 border rounded-xl px-3 py-2 text-xs font-bold text-emerald-800"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 rounded-xl shadow transition"
                    >
                      تسجيل وتخزين السؤال بمستند المادة
                    </button>
                  </form>

                  {/* Listings column */}
                  <div className="lg:col-span-2 space-y-4">
                    <div className="flex justify-between items-center bg-white p-3.5 rounded-2xl border">
                      <span className="font-extrabold text-xs text-gray-900">الأسئلة المستقرة ببنكك الدراسي ({questionBank.length}):</span>
                    </div>

                    <div className="space-y-3">
                      {questionBank.map(q => (
                        <div key={q.id} className="bg-white p-4 rounded-xl border border-gray-150 space-y-3 relative hover:border-slate-300 transition">
                          <button
                            onClick={() => handleDeleteQbQuestion(q.id)}
                            className="absolute top-4 left-4 text-red-500 hover:text-red-700 text-xs font-bold"
                          >
                            حذف السؤال
                          </button>
                          <strong className="text-gray-900 text-xs block leading-snug">{q.text}</strong>
                          <div className="grid grid-cols-2 gap-2 text-[10px] text-gray-600">
                            {q.options?.map((opt, sIdx) => (
                              <div key={sIdx} className="bg-slate-50 p-2 rounded border border-gray-100">
                                {opt}
                              </div>
                            ))}
                          </div>
                          <span className="bg-emerald-50 text-emerald-800 text-[10px] font-extrabold px-3 py-1 rounded w-fit block border border-emerald-250">
                            الجواب النموذجي: {q.correctAnswer}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 4. الاختبارات TAB */}
            {activeTab === 4 && (
              <div className="space-y-6">
                <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                  <div>
                    <h3 className="font-extrabold text-sm text-gray-900">إنشاء وتوزيع وإدارة الاختبارات المحددة بالزمن</h3>
                    <p className="text-gray-500 text-xs mt-0.5">يمكنك تجميع امتحانات المنهج يدوياً ونشرها وتحديد وقت فعال لحلها.</p>
                  </div>
                  <button
                    onClick={() => setShowManualCreator(!showManualCreator)}
                    className="bg-emerald-650 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition shadow"
                  >
                    {!showManualCreator ? 'طرح معيار تجميع كلاسيكي يدوي' : 'إلغاء التعديل والعودة للمعاينة'}
                  </button>
                </div>

                {showManualCreator ? (
                  <form onSubmit={handleSaveManualExam} className="bg-white p-6 rounded-2xl border border-gray-150 shadow-sm space-y-6">
                    <h3 className="font-extrabold text-xs text-gray-950 border-b pb-2">صانع الامتحانات الكلاسيكي:</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-gray-700 text-xs font-bold mb-1">اسم/عنوان الاختبار</label>
                        <input
                          type="text"
                          required
                          value={manualTitle}
                          onChange={e => setManualTitle(e.target.value)}
                          placeholder="مثال: اختبار الفهم التطبيقي الأول"
                          className="w-full bg-slate-50 border rounded-xl px-3 py-2 text-xs focus:bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-700 text-xs font-bold mb-1">مدة الاختبار (بالدقائق)</label>
                        <input
                          type="number"
                          value={manualDuration}
                          onChange={e => setManualDuration(Number(e.target.value))}
                          className="w-full bg-slate-50 border rounded-xl px-3 py-1.5 text-xs focus:bg-white"
                        />
                      </div>
                    </div>

                    <div className="border p-4 rounded-xl space-y-3 bg-slate-50">
                      <h4 className="font-bold text-xs text-gray-900">إضافة سؤال جديد للاختبار الحالي:</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="md:col-span-2">
                          <label className="block text-gray-700 text-[10px] font-bold mb-1">متن الـسؤال</label>
                          <input
                            type="text"
                            value={currentQText}
                            onChange={e => setCurrentQText(e.target.value)}
                            placeholder="صيغة واضحة ومباشرة"
                            className="w-full bg-white border rounded-xl px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-gray-700 text-[10px] font-bold mb-1">نمط الإرسال</label>
                          <select
                            value={currentQType}
                            onChange={e => setCurrentQType(e.target.value as any)}
                            className="w-full bg-white border rounded-xl px-3 py-2 text-xs"
                          >
                            <option value="mcq">اختيار من متعدد</option>
                            <option value="essay">مقال وكتابة حرة</option>
                          </select>
                        </div>
                      </div>

                      {currentQType === 'mcq' && (
                        <div className="space-y-2">
                          <label className="block text-gray-700 text-[10px] font-bold">الخيارات المتاحة والإجابة الدقيقة</label>
                          <div className="grid grid-cols-2 gap-2">
                            {currentQOptions.map((opt, oIdx) => (
                              <input
                                key={oIdx}
                                type="text"
                                value={opt}
                                onChange={e => {
                                  const copy = [...currentQOptions];
                                  copy[oIdx] = e.target.value;
                                  setCurrentQOptions(copy);
                                }}
                                placeholder={`خيار متاح رقم ${oIdx+1}`}
                                className="w-full bg-white border rounded-lg px-2 py-1.5 text-xs"
                              />
                            ))}
                          </div>
                          <div>
                            <label className="block text-emerald-800 text-[10px] font-bold mb-1">الجواب الصحيح المطابق</label>
                            <input
                              type="text"
                              value={currentQCorrect}
                              onChange={e => setCurrentQCorrect(e.target.value)}
                              placeholder="الجواب الصحيح تماماً"
                              className="w-full bg-white border border-emerald-250 rounded-xl px-3 py-2 text-xs"
                            />
                          </div>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={handleAddQuestionManual}
                        className="bg-emerald-600 text-white font-bold text-xs px-4 py-2 rounded-xl mt-2"
                      >
                        إضافة هذا السؤال للمسار ({manualQuestions.length})
                      </button>
                    </div>

                    <div className="flex justify-end gap-2">
                      <button
                        type="submit"
                        disabled={manualQuestions.length === 0}
                        className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-extrabold text-xs px-6 py-2.5 rounded-xl transition shadow"
                      >
                        حفظ ونشر الاختبار بالمنصة للطلاب
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {exams.map(ex => (
                      <div key={ex.id} className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm space-y-3 relative hover:shadow-md transition">
                        <span className="text-[10px] bg-purple-50 text-purple-800 font-extrabold px-2.5 py-0.5 rounded-full border border-purple-200">
                          {ex.isAiGenerated ? 'صياغة ذكاء اصطناعي 🤖' : 'إنشاء يدوي كلاسيكي 📝'}
                        </span>
                        <h4 className="font-extrabold text-gray-900 text-sm leading-snug">{ex.title}</h4>
                        <div className="text-[10px] text-gray-400 font-bold space-y-1">
                          <p>الزمن المتاح للحل: {ex.duration} دقائق</p>
                          <p>عدد الأسئلة: {ex.questions?.length || 0} أسئلة مدمجة</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 5. النتائج TAB */}
            {activeTab === 5 && (
              <div className="space-y-6">
                <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm">
                  <h3 className="font-extrabold text-sm text-gray-900">رصد علامات ودرجات الطلاب مع التصحيح التفاعلي</h3>
                  <p className="text-gray-500 text-xs mt-0.5">مراجعة تسليمات الامتحانات وتقييم واجبات المواد المكتوبة بنقاط درجات معتمدة وتغذيات هادفة.</p>
                </div>

                {/* Grading form view */}
                <AnimatePresence>
                  {gradingSubm && (
                    <motion.div 
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.95, opacity: 0 }}
                      className="bg-emerald-50 border border-emerald-250 p-6 rounded-2xl space-y-4"
                    >
                      <div className="flex justify-between items-center border-b pb-2">
                        <h4 className="font-extrabold text-emerald-950 text-xs">تصحيح اختبار الطالب: {gradingSubm.studentName}</h4>
                        <button type="button" onClick={() => setGradingSubm(null)} className="text-emerald-700 hover:text-emerald-950 font-bold"><X size={18} /></button>
                      </div>
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {Object.entries(gradingSubm.answers).map(([qId, ans]) => (
                          <div key={qId} className="bg-white border p-3 rounded-lg text-xs font-semibold">
                             {ans}
                          </div>
                        ))}
                      </div>
                      <form onSubmit={handleGradeExamSubmSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                        <div>
                          <label className="block text-emerald-950 text-[10px] font-bold mb-1">الدرجة (من {gradingSubm.maxScore})</label>
                          <input
                            type="number"
                            min={0}
                            max={gradingSubm.maxScore}
                            value={gradeScore}
                            onChange={e => setGradeScore(Number(e.target.value))}
                            className="w-full bg-white border rounded-xl px-3 py-2 text-xs font-black text-emerald-800"
                          />
                        </div>
                        <div className="md:col-span-2 flex gap-2">
                          <input
                            type="text"
                            required
                            value={gradeFeedback}
                            onChange={e => setGradeFeedback(e.target.value)}
                            placeholder="اكتب توجيهاً تربوياً هادفاً للطالب"
                            className="flex-1 bg-white border rounded-xl px-3 py-2 text-xs"
                          />
                          <button type="submit" className="bg-emerald-600 text-white text-xs font-bold px-4 py-2 rounded-xl">اعتماد</button>
                        </div>
                      </form>
                    </motion.div>
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {gradingHwSubm && (
                    <motion.div 
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.95, opacity: 0 }}
                      className="bg-indigo-50 border border-indigo-250 p-6 rounded-2xl space-y-4"
                    >
                      <div className="flex justify-between items-center border-b pb-2">
                        <h4 className="font-extrabold text-indigo-950 text-xs">تقييم واجب الطالب: {gradingHwSubm.studentName}</h4>
                        <button type="button" onClick={() => setGradingHwSubm(null)} className="text-indigo-700 hover:text-indigo-950 font-bold"><X size={18} /></button>
                      </div>
                      <div className="bg-white border p-4 rounded-xl text-xs whitespace-pre-wrap font-mono">
                        {gradingHwSubm.content}
                      </div>
                      <form onSubmit={handleGradeHomeworkSubmSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                        <div>
                          <label className="block text-indigo-950 text-[10px] font-bold mb-1">الدرجة الممنوحة (من 100)</label>
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={gradeScore}
                            onChange={e => setGradeScore(Number(e.target.value))}
                            className="w-full bg-white border rounded-xl px-3 py-2 text-xs font-black text-indigo-800"
                          />
                        </div>
                        <div className="md:col-span-2 flex gap-2">
                          <input
                            type="text"
                            required
                            value={gradeFeedback}
                            onChange={e => setGradeFeedback(e.target.value)}
                            placeholder="تقدير فني تربوي لتسليمه"
                            className="flex-1 bg-white border rounded-xl px-3 py-2 text-xs"
                          />
                          <button type="submit" className="bg-indigo-650 text-white text-xs font-bold px-4 py-2 rounded-xl">قيد الدرجة</button>
                        </div>
                      </form>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Submissions queue templates */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm space-y-3">
                    <h4 className="font-extrabold text-xs text-gray-950 flex items-center gap-1.5">
                      <ListTodo size={14} className="text-emerald-600" /> تسليمات الامتحانات المفتوحة للتصحيح:
                    </h4>
                    <div className="space-y-2 max-h-80 overflow-y-auto">
                      {examSubmissions.map(es => (
                        <div key={es.id} className="bg-slate-50 border p-3 rounded-xl flex justify-between items-center text-xs">
                          <div>
                            <strong className="text-gray-900 block font-bold">{es.studentName}</strong>
                            <span className="text-[10px] text-gray-400 mt-0.5 block truncate max-w-[150px]">{es.examTitle}</span>
                          </div>
                          {es.score >= 0 ? (
                            <span className="text-emerald-700 font-extrabold bg-emerald-50 px-2 py-0.5 rounded">رُصدت: {es.score} / {es.maxScore}</span>
                          ) : (
                            <button
                              onClick={() => {
                                setGradingSubm(es);
                                setGradeScore(10);
                                setGradingHwSubm(null);
                              }}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold px-3 py-1 rounded"
                            >
                              تصحيح الأجوبة
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm space-y-3">
                    <h4 className="font-extrabold text-xs text-gray-950 flex items-center gap-1.5">
                      <FileText size={14} className="text-indigo-600" /> تسليمات التكاليف والأنشطة:
                    </h4>
                    <div className="space-y-2 max-h-80 overflow-y-auto">
                      {hwSubmissions.map(hw => (
                        <div key={hw.id} className="bg-slate-50 border p-3 rounded-xl flex justify-between items-center text-xs">
                          <div>
                            <strong className="text-gray-900 block font-bold">{hw.studentName}</strong>
                            <span className="text-[10px] text-gray-400 mt-0.5 block truncate max-w-[150px]">{hw.homeworkTitle}</span>
                          </div>
                          {hw.grade !== undefined && hw.grade >= 0 ? (
                            <span className="text-indigo-700 font-extrabold bg-indigo-50 px-2 py-0.5 rounded">رُصدت: {hw.grade}%</span>
                          ) : (
                            <button
                              onClick={() => {
                                setGradingHwSubm(hw);
                                setGradeScore(100);
                                setGradingSubm(null);
                              }}
                              className="bg-indigo-600 hover:bg-indigo-750 text-white text-[10px] font-bold px-3 py-1 rounded"
                            >
                              تقييم التكليف
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 6. الواجبات TAB */}
            {activeTab === 6 && (
              <div className="space-y-6">
                <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                  <div>
                    <h3 className="font-extrabold text-sm text-gray-900">إرسال وتتبع واجبات ومقررات الفصول</h3>
                    <p className="text-gray-500 text-xs mt-0.5">قم بكتابة وصياغة متطلبات التكليف والواجب المدرسي، وتحديد تاريخ التسليم النهائي.</p>
                  </div>
                  <button
                    onClick={() => setShowAddHw(!showAddHw)}
                    className="bg-emerald-600 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl block transition shadow"
                  >
                    {!showAddHw ? 'طرح تكليف دراسي جديد' : 'التراجع عن الطرح'}
                  </button>
                </div>

                <AnimatePresence>
                  {showAddHw && (
                    <motion.form 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      onSubmit={handleAddHomework}
                      className="bg-slate-50 border p-5 rounded-2xl space-y-4 overflow-hidden"
                    >
                      <h4 className="font-bold text-gray-950 text-xs">تطوير تكليف للمادة الدراسية:</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-gray-700 text-xs font-bold mb-1">عنوان التكليف</label>
                          <input
                            type="text"
                            required
                            value={hwTitle}
                            onChange={e => setHwTitle(e.target.value)}
                            placeholder="مثال: إعداد تقرير عن الشبكات العصبية"
                            className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-gray-700 text-xs font-bold mb-1">تاريخ الاستحقاق والوقت</label>
                          <input
                            type="datetime-local"
                            required
                            value={hwDueDate}
                            onChange={e => setHwDueDate(e.target.value)}
                            className="w-full bg-white border border-gray-300 rounded-xl px-3 py-1.5 text-xs text-gray-700"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-gray-700 text-xs font-bold mb-1">التعليمات بالتفصيل</label>
                        <textarea
                          rows={3}
                          required
                          value={hwInstructions}
                          onChange={e => setHwInstructions(e.target.value)}
                          placeholder="اكتب المعايير والمصطلحات والتقنيات المطلوبة للواجب..."
                          className="w-full bg-white border border-gray-300 rounded-xl p-3 text-xs focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                      <div className="flex justify-end pt-2">
                        <button type="submit" className="bg-emerald-600 text-white font-bold text-xs px-5 py-2 rounded-xl">طرح وتعميم التكليف</button>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {homeworks.map(hw => (
                    <div key={hw.id} className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm space-y-3 relative hover:shadow-md transition">
                      <span className="text-[10px] bg-indigo-50 text-indigo-700 font-extrabold px-2.5 py-0.5 rounded uppercase">واجب مقرر</span>
                      <h4 className="font-extrabold text-gray-900 text-xs block">{hw.title}</h4>
                      <p className="text-gray-500 text-[11px] leading-relaxed line-clamp-2">{hw.instructions}</p>
                      <div className="border-t border-gray-100 pt-2 text-[10px] text-gray-400 font-bold block">
                        تاريخ الاستحقاق: {new Date(hw.dueDate).toLocaleDateString('ar-SA')}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 7. الجلسات المباشرة TAB */}
            {activeTab === 7 && (
              <div className="space-y-6">
                <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                  <div>
                    <h3 className="font-extrabold text-sm text-gray-900">غرفة إطلاق المحاضرات والجلسات الحية</h3>
                    <p className="text-gray-500 text-xs mt-0.5">يمكنك جدولة الحصص المباشرة الافتراضية، أو بدء بث حي تفاعلي للطلاب مع تسجيل الغياب والحضور بلمسة واحدة.</p>
                  </div>
                  <button 
                    onClick={() => setShowAddSession(!showAddSession)}
                    className="bg-emerald-600 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl transition shadow"
                  >
                    {!showAddSession ? 'جدولة جلسة حية جديدة' : 'إغلاق نافذة الجدولة'}
                  </button>
                </div>

                {showAddSession && (
                  <form onSubmit={handleAddLiveSession} className="bg-slate-50 border p-5 rounded-2xl grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                    <div>
                      <label className="block text-gray-750 text-xs font-bold mb-1">اسم الجلسة أو الدرس</label>
                      <input
                        type="text"
                        required
                        value={sessTitle}
                        onChange={e => setSessTitle(e.target.value)}
                        placeholder="مثال: مراجعة نهائية في لغة بايثون"
                        className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-750 text-xs font-bold mb-1">التوقيت واليوم</label>
                      <input
                        type="text"
                        value={sessTime}
                        onChange={e => setSessTime(e.target.value)}
                        placeholder="اليوم، 19:30"
                        className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-750 text-xs font-bold mb-1">مدرة البث المقدرة (بالدقائق)</label>
                      <input
                        type="number"
                        value={sessDuration}
                        onChange={e => setSessDuration(Number(e.target.value))}
                        className="w-full bg-white border border-gray-300 rounded-xl px-3 py-1.5 text-xs"
                      />
                    </div>
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <label className="block text-gray-750 text-xs font-bold mb-1">رابط مقرر المادة</label>
                        <select
                          value={sessSubject}
                          onChange={e => setSessSubject(e.target.value)}
                          className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-gray-700"
                        >
                          {subjects.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                        </select>
                      </div>
                      <button type="submit" className="bg-emerald-600 text-white font-bold text-xs h-9 px-4 rounded-xl self-end">جدولة</button>
                    </div>
                  </form>
                )}

                {/* Broadcasting Room Simulator panel */}
                {activeBroadcastingSessionId ? (
                  <div className="bg-slate-900 text-white p-6 rounded-3xl border border-slate-800 shadow-2xl space-y-6 relative">
                    <div className="flex justify-between items-center border-b border-white/10 pb-4">
                      <div className="flex items-center gap-2">
                        <span className="w-3.5 h-3.5 rounded-full bg-red-600 animate-ping"></span>
                        <span className="font-black text-xs uppercase tracking-wider text-red-500 animate-pulse">LIVE 🔴 جاري البث الحي والمستمر للطلاب</span>
                      </div>
                      <button 
                        onClick={handleCloseBroadcasting}
                        className="bg-white/10 hover:bg-white/20 text-white font-extrabold text-[11px] px-4 py-2 rounded-xl transition"
                      >
                        إنهاء البث التعليمي الحزئي
                      </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      <div className="lg:col-span-2 bg-slate-950 aspect-video rounded-2xl overflow-hidden border border-white/5 relative flex items-center justify-center">
                        {isVideoStopped ? (
                          <div className="text-center space-y-2">
                            <span className="text-4xl block">🔇</span>
                            <span className="text-xs text-gray-400 font-bold block">قم بتمكين الكاميرا لبث صورتك وصوتك للطلاب</span>
                          </div>
                        ) : (
                          <>
                            <video
                              ref={videoRef}
                              autoPlay
                              playsInline
                              muted={true}
                              className="w-full h-full object-cover transform scale-x-[-1]"
                            />
                            {/* Overlay control hints */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent pointer-events-none"></div>
                            <div className="absolute bottom-4 right-4 bg-slate-900/80 px-3 py-1 rounded-lg text-[10px] text-gray-300 font-bold">
                              {currentUser.name} (الأستاذ المحاضر المعتمد)
                            </div>
                          </>
                        )}
                      </div>

                      <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4 flex flex-col justify-between md:col-span-1">
                        <div className="space-y-3 text-xs">
                          <h4 className="font-bold text-emerald-400">لوحة معلومات المراقبة والتحضير</h4>
                          <p className="text-gray-300 text-[11px] leading-relaxed">
                            يتواجد الآن في الغرفة التفاعلية <strong className="text-white">12 طالباً وطالبة</strong> يطالعون الشرح المباشر ويدونون التساؤلات في خانة أسئلة الطلاب المفتوحة.
                          </p>

                          <div className="border-t border-white/10 pt-3 space-y-2">
                            <span className="text-[10px] text-gray-400 block font-bold">الطلاب المتواجدين الآن:</span>
                            <div className="space-y-1 text-[11px]">
                              <div className="flex justify-between text-gray-300 py-1 border-b border-white/5">
                                <span>خالد الحربي</span>
                                <span className="text-emerald-400">نشط الآن</span>
                              </div>
                              <div className="flex justify-between text-gray-300 py-1 border-b border-white/5">
                                <span>ريان السهلي</span>
                                <span className="text-emerald-400">نشط الآن</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Stream Controls */}
                        <div className="flex justify-center gap-2 pt-2">
                          <button
                            onClick={() => setIsMuted(!isMuted)}
                            className={`flex-1 font-bold text-[10px] py-2 rounded-xl transition ${
                              isMuted ? 'bg-red-600 text-white' : 'bg-white/10 hover:bg-white/20 text-white'
                            }`}
                          >
                            {isMuted ? 'كتم الميكروفون 🎙' : 'ميكروفون نشط 🎙'}
                          </button>
                          <button
                            onClick={() => setIsVideoStopped(!isVideoStopped)}
                            className={`flex-1 font-bold text-[10px] py-2 rounded-xl transition ${
                              isVideoStopped ? 'bg-red-650 text-white' : 'bg-white/10 hover:bg-white/20 text-white'
                            }`}
                          >
                            {isVideoStopped ? 'تشغيل الكاميرا 📷' : 'إيقاف الفيديو 📷'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {liveSessions.map(sess => (
                      <div key={sess.id} className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm flex flex-col justify-between hover:shadow-md transition">
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                              sess.status === 'live' ? 'bg-red-100 text-red-800 animate-pulse' : 'bg-slate-100 text-gray-500'
                            }`}>
                              {sess.status === 'live' ? '● منتشر وتحضير حي' : '✓ تم رصد وجدولة الموعد'}
                            </span>
                            <span className="text-gray-405 text-[11px] font-mono">{sess.time}</span>
                          </div>
                          <h4 className="font-extrabold text-gray-900 text-sm leading-snug">{sess.title}</h4>
                          <span className="text-[10px] text-gray-400 block font-bold">مقرر: {sess.subject}</span>
                        </div>

                        {sess.status === 'live' ? (
                          <button
                            onClick={() => handleStartLiveBroadcasting(sess.id)}
                            className="w-full bg-red-650 hover:bg-red-700 text-white font-bold text-xs py-2 rounded-xl mt-4"
                          >
                            دخول غرفة البث والتحضير بـ AI 🎙
                          </button>
                        ) : (
                          <button
                            onClick={() => handleStartLiveBroadcasting(sess.id)}
                            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-2 rounded-xl mt-4"
                          >
                            بدء البث فوراً كمعلم
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 8. جدول الحصص TAB */}
            {activeTab === 8 && (
              <TeacherScheduleAttendance students={students} subjects={subjects} />
            )}

            {/* 9. الحضور والغياب TAB */}
            {activeTab === 9 && (
              <TeacherScheduleAttendance students={students} subjects={subjects} />
            )}

            {/* 10. الرسائل المباشرة TAB */}
            {activeTab === 10 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden h-[540px]">
                {/* Sidebar: students list */}
                <div className="border-l border-gray-150 h-full overflow-y-auto bg-gray-50/50 p-4 space-y-1.5">
                  <h4 className="font-extrabold text-gray-800 text-xs mb-3">قائمة طلاب وتواصل المقرر الدراسي</h4>
                  {students.map(std => (
                    <button
                      key={std.id}
                      onClick={() => setActiveChatStudentId(std.id)}
                      className={`w-full text-right p-3 rounded-xl block text-xs transition duration-150 ${
                        activeChatStudentId === std.id ? 'bg-slate-900 text-white font-bold' : 'bg-white text-gray-700 hover:bg-slate-50 border'
                      }`}
                    >
                      <span className="block font-bold">{std.name}</span>
                      <span className={`block font-mono text-[9px] mt-0.5 ${activeChatStudentId === std.id ? 'text-gray-300' : 'text-gray-400'}`}>
                        {std.email}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Chat pane */}
                <div className="md:col-span-2 flex flex-col justify-between h-full bg-white">
                  {activeChatStudentId ? (
                    <>
                      {/* Chat header */}
                      <div className="p-4 border-b border-gray-150 bg-slate-50/20">
                        <strong className="text-gray-900 text-xs block font-bold">التوصيات والتواصل مع: {students.find(s => s.id === activeChatStudentId)?.name}</strong>
                        <span className="text-[10px] text-gray-400">قم بمتابعة الطالب تربوياً وتوصيل الإيضاحات وحل الاستفسارات بشكل هادف.</span>
                      </div>

                      {/* Messages body */}
                      <div className="flex-1 p-4 overflow-y-auto space-y-4 text-xs">
                        {activeChatMessages.map(msg => (
                          <div
                            key={msg.id}
                            className={`flex flex-col max-w-[70%] rounded-2xl p-3.5 space-y-1 ${
                              msg.senderId === currentUser.id
                                ? 'bg-emerald-600 text-white rounded-tr-none mr-auto'
                                : 'bg-gray-100 text-gray-800 rounded-tl-none ml-auto'
                            }`}
                          >
                            <span className="text-[9px] font-semibold opacity-85 block">{msg.senderName}</span>
                            <p className="leading-relaxed font-semibold">{msg.text}</p>
                            <span className="text-[8px] opacity-70 block text-left font-mono">
                              {new Date(msg.timestamp).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        ))}
                        {activeChatMessages.length === 0 && (
                          <div className="text-center py-24 text-gray-400 text-xs">
                            ابدأ حواراً مع الطالب، اكتب رسالتك واضغط إرسال لمتابعته فوراً.
                          </div>
                        )}
                      </div>

                      {/* Send Form */}
                      <form onSubmit={handleSendChatMessage} className="p-4 border-t border-gray-150 flex gap-2">
                        <input
                          type="text"
                          required
                          value={chatInputText}
                          onChange={e => setChatInputText(e.target.value)}
                          placeholder="اكتب توجيهك الأبوي أو التعليمي هنا..."
                          className="flex-1 bg-slate-50 border border-gray-300 rounded-xl px-4 py-2 text-xs focus:outline-emerald-600 focus:bg-white"
                        />
                        <button
                          type="submit"
                          className="bg-emerald-600 hover:bg-emerald-700 text-white p-2.5 rounded-xl flex items-center justify-center shadow-md"
                        >
                          <Send size={15} />
                        </button>
                      </form>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-gray-400 text-xs">
                      اختر طالباً من القائمة يميناً لبدء التواصل والمتابعة وسلوكه الدراسي.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 11. تقييماتي من الطلاب TAB */}
            {activeTab === 11 && (
              <TeacherRatingsStats />
            )}

            {/* 12. الشروحات الصوتية TAB */}
            {activeTab === 12 && (
              <TeacherVoiceQA subjects={subjects} />
            )}

            {/* 13. مولّد الأسئلة الذكي TAB */}
            {activeTab === 13 && (
              <div className="space-y-6 bg-white p-6 rounded-3xl border border-gray-150 shadow-sm">
                <div>
                  <h3 className="font-extrabold text-sm text-gray-900 flex items-center gap-1.5">
                    <Sparkles className="text-emerald-500" size={18} /> تكنولوجيا التوليد الذكي للاختبارات (Gemini Advanced AI)
                  </h3>
                  <p className="text-gray-500 text-xs mt-0.5">اكتب فكرة المساق العلمي أو جزئية الدرس، وسيقوم الذكاء الاصطناعي بصياغة امتحان نموذجي بدقائق معدودة.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
                  <div className="bg-gradient-to-br from-emerald-50 to-teal-50 p-5 rounded-2xl border border-emerald-150 space-y-4 md:col-span-1">
                    <h4 className="font-bold text-emerald-950 text-xs flex items-center gap-1.5">مدخلات الذكاء الاصطناعي:</h4>
                    
                    <div>
                      <label className="block text-emerald-900 text-[10px] font-bold mb-1 col-span-1">الموضوع أو موضوع الدرس</label>
                      <div className="flex gap-1.5 items-center">
                        <input
                          type="text"
                          value={aiTopic}
                          onChange={e => setAiTopic(e.target.value)}
                          placeholder="مثال: أساسيات التعلم المعزز وباقي الخوارزميات"
                          className="flex-1 bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs focus:outline-emerald-600"
                        />
                        <VoiceInputButton 
                          onTranscript={(voiceText) => setAiTopic((prev) => (prev ? prev + ' ' : '') + voiceText)} 
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-emerald-900 text-[10px] font-bold mb-1">الفئة الأكاديمية المستهدفة</label>
                      <select
                        value={aiGrade}
                        onChange={e => setAiGrade(e.target.value)}
                        className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs text-gray-800"
                      >
                        <option value="الصف الأول الثانوي">الصف الأول الثانوي</option>
                        <option value="الصف الثاني الثانوي">الصف الثاني الثانوي</option>
                        <option value="الصف الثالث الثانوي">الصف الثالث الثانوي</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-emerald-900 text-[10px] font-bold mb-1 col-span-1">عددالأسئلة المطلوبة</label>
                      <input
                        type="number"
                        min={1}
                        max={10}
                        value={aiCount}
                        onChange={e => setAiCount(Number(e.target.value))}
                        className="w-full bg-white border border-gray-300 rounded-xl px-3 py-1.5 text-xs focus:outline-emerald-600"
                      />
                    </div>

                    {aiError && (
                      <div className="text-red-700 bg-red-50 p-3 rounded-xl text-xs flex items-center gap-1">
                        {aiError}
                      </div>
                    )}

                    <button
                      onClick={handleGenerateExamAi}
                      disabled={aiGenerating || !aiTopic}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs py-2.5 rounded-xl shadow-lg flex items-center justify-center gap-1.5 transition"
                    >
                      {aiGenerating ? (
                        <>
                          <RefreshCw className="animate-spin" size={14} /> جاري صياغة الأسئلة ومراجعتها لغوياً...
                        </>
                      ) : (
                        <>
                          <Sparkles size={14} /> توليد الأسئلة فورياً بـ AI 🧠
                        </>
                      )}
                    </button>
                  </div>

                  {/* AI Preview Section */}
                  <div className="lg:col-span-2">
                    {previewExam ? (
                      <div className="bg-slate-50 border rounded-2xl p-5 space-y-4 relative shadow-sm">
                        <div className="absolute top-4 left-4">
                          <span className="bg-emerald-100 text-emerald-800 text-[9px] font-extrabold px-2.5 py-0.5 rounded-full">
                            توليد نهائي دقيق من Gemini
                          </span>
                        </div>
                        <div>
                          <h4 className="font-extrabold text-gray-900 text-sm">{previewExam.title}</h4>
                          <span className="text-xs text-gray-400 mt-1 block">الزمن الاستدلالي المقترح: {previewExam.duration} دقائق</span>
                        </div>

                        <div className="border-t pt-4 space-y-3">
                          {previewExam.questions.map((q, idx) => (
                            <div key={idx} className="bg-white p-4 rounded-xl border border-gray-150 space-y-2">
                              <span className="text-[10px] text-gray-400 font-bold block">سؤال رقم {idx+1} (متعدد الاختيارات)</span>
                              <strong className="text-xs text-gray-900 block leading-snug">{q.text}</strong>
                              {q.options && (
                                <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] text-gray-600">
                                  {q.options.map((opt, oIdx) => (
                                    <div key={oIdx} className="bg-gray-50 border p-2 rounded-lg">
                                      {opt}
                                    </div>
                                  ))}
                                </div>
                              )}
                              <p className="text-[10px] text-emerald-700 font-extrabold mt-2">الجواب الصحيح: {q.correctAnswer}</p>
                            </div>
                          ))}
                        </div>

                        <div className="flex justify-end gap-2 pt-3 border-t">
                          <button onClick={() => setPreviewExam(null)} className="bg-white border text-gray-500 text-xs font-bold px-4 py-2 rounded-xl">تجاهل</button>
                          <button onClick={handleSavePreviewExam} className="bg-emerald-600 text-white text-xs font-extrabold px-5 py-2 rounded-xl">نشر واعتماد وتوزيع الامتحان</button>
                        </div>
                      </div>
                    ) : (
                      <div className="border border-dashed py-24 text-center rounded-2xl flex flex-col items-center justify-center space-y-2 text-gray-400 bg-slate-50/50">
                        <Sparkles size={36} className="text-emerald-500/40 mb-2" />
                        <span className="text-sm font-extrabold text-gray-850">في انتظار إرسال طلب الصياغة والتوليد</span>
                        <p className="text-[11px] max-w-sm leading-relaxed text-gray-400">حدد المقررات وضوابط الأسئلة من القائمة يميناً لبدء تجميع الأسئلة بالاختيارات والمسار الزمني.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 14. أسئلة الطلاب TAB */}
            {activeTab === 14 && (
              <TeacherVoiceQA subjects={subjects} />
            )}

            {/* 15. الإحصاءات TAB */}
            {activeTab === 15 && (
              <TeacherRatingsStats />
            )}

            {/* 16. الملف الشخصي TAB */}
            {activeTab === 16 && (
              <div className="space-y-6">
                <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm">
                  <h3 className="font-extrabold text-sm text-gray-900">إدارة الملف والمسيرة الشخصية للمعلم</h3>
                  <p className="text-gray-500 text-xs mt-0.5">تحديث بيانات الاتصال، وكتابة تطلعاتك التعليمية، ومطالعة أوسمة الشكر التقديرية الممنوحة لك من الإدارة.</p>
                </div>

                {showProfConfirm && (
                  <div className="bg-emerald-50 border border-emerald-250 text-emerald-800 p-4 rounded-xl text-xs flex items-center gap-1.5">
                    <CheckCircle className="text-emerald-600 animate-pulse" size={16} />
                    <span className="font-extrabold block">تم تعميم وحفظ التحديثات ببروفايل مساقك بنجاح!</span>
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Edit profile form */}
                  <form onSubmit={handleSaveProfile} className="bg-white p-6 rounded-2xl border border-gray-150 shadow-sm space-y-4 lg:col-span-2">
                    <h4 className="font-black text-xs text-gray-950 border-b pb-2">بيانات الاتصال والتحديث المهني:</h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-gray-750 text-xs font-bold mb-1">الاسم بالكامل</label>
                        <input
                          type="text"
                          required
                          value={profName}
                          onChange={e => setProfName(e.target.value)}
                          className="w-full bg-slate-50 border rounded-xl px-3 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-750 text-xs font-bold mb-1">البريد الإلكتروني المعتمد</label>
                        <input
                          type="email"
                          required
                          value={profEmail}
                          onChange={e => setProfEmail(e.target.value)}
                          className="w-full bg-slate-50 border rounded-xl px-3 py-2 text-xs"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-gray-750 text-xs font-bold mb-1">رقم الهاتف الفعال</label>
                        <input
                          type="text"
                          required
                          value={profPhone}
                          onChange={e => setProfPhone(e.target.value)}
                          className="w-full bg-slate-50 border rounded-xl px-3 py-2 text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-750 text-xs font-bold mb-1">المدرسة التابع لها (مرمزة)</label>
                        <input
                          type="text"
                          disabled
                          value="مدرسة التكنولوجيا التطبيقية النموذجية"
                          className="w-full bg-slate-100 border rounded-xl px-3 py-2 text-xs text-gray-500 font-bold"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-gray-750 text-xs font-bold mb-1">نبذة شخصية والتوجه التعليمي للمعلم</label>
                      <textarea
                        rows={3}
                        value={profBio}
                        onChange={e => setProfBio(e.target.value)}
                        className="w-full bg-slate-50 border rounded-xl p-3 text-xs"
                      />
                    </div>

                    <div className="flex justify-end pt-2">
                      <button type="submit" className="bg-emerald-600 text-white font-extrabold text-xs px-6 py-2.5 rounded-xl transition shadow">حفظ التغييرات المهنية</button>
                    </div>
                  </form>

                  {/* Accolades checklist sidebar */}
                  <div className="bg-white p-5 rounded-2xl border space-y-4 md:col-span-1">
                    <h4 className="font-extrabold text-xs text-gray-900">أوسمة وشهادات التميز للمعلم:</h4>
                    
                    <div className="space-y-3">
                      <div className="bg-slate-50 border border-emerald-200 p-4 rounded-xl space-y-1 text-xs">
                        <span className="text-emerald-700 font-black flex items-center gap-1">
                          <Award size={15} /> وسام الريادة التربوية الذكية
                        </span>
                        <p className="text-gray-500 text-[10px] leading-relaxed">تُمنح للمعلمين الأسرع تفاعلاً وإجابة على أسئلة الطلاب في منتدى المقررات لعام 2026.</p>
                      </div>

                      <div className="bg-slate-50 border border-indigo-200 p-4 rounded-xl space-y-1 text-xs">
                        <span className="text-indigo-700 font-black flex items-center gap-1">
                          <Award size={15} /> شهادة الابتكار التعليمي التوليدي
                        </span>
                        <p className="text-gray-500 text-[10px] leading-relaxed">استخدام واسع وذكي لتقنيات الذكاء الاصطناعي وبنك المخطوطات الصوتية لخدمة الفصول المدرسية.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
