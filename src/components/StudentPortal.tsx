/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Sparkles, 
  Cpu, 
  HelpCircle, 
  Clock, 
  FileCheck, 
  Video, 
  Send, 
  GraduationCap, 
  Award, 
  Activity, 
  Flame,
  CheckCircle,
  AlertCircle,
  X,
  Play,
  Image as ImageIcon,
  UploadCloud,
  Calendar,
  BellRing,
  User,
  MessageSquare,
  Store,
  Ticket,
  Star,
  Users,
  CheckSquare,
  Notebook,
  Trophy,
  TrendingUp,
  Lock,
  Plus,
  Wallet
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { dbService } from '../lib/dbService';
import { localCacheService } from '../services/localCacheService';
import { VoiceInputButton } from './VoiceInputButton';

// Import modular premium student panels
import { StudentNotes } from './StudentNotes';
import { StudentMessages } from './StudentMessages';
import { PracticePanel } from './PracticePanel';
import { PointsStore } from './PointsStore';
import { SupportPanel } from './SupportPanel';
import { TextbookReader } from './TextbookReader';
import { ExamReminderScheduler } from './ExamReminderScheduler';
import { ElectronicWallet } from './ElectronicWallet';

import { 
  UserProfile, 
  Subject, 
  Exam, 
  Question, 
  Homework, 
  ExamSubmission, 
  HomeworkSubmission 
} from '../types';

// syllabus parsing helper matching previously built textbook interactions
export function getSyllabusStructure(subjectName: string, textbookContent?: string) {
  const defaultUnits = {
    'اللغة العربية': [
      { name: 'الوحدة الأولى: الأدب البليغ والتشبيه الاستثنائي', lessons: ['الدرس الأول: علم البيان والتشبيه الكامن وأركانه', 'الدرس الثاني: الاستعارة المكنية والتصريحية وأسرار الجمال البلاغي'] },
      { name: 'الوحدة الثانية: علوم النحو والصرف الحديث', lessons: ['الدرس الأول: الفاعل وأحكامه وتأنيث وجوبه وجوازه', 'الدرس الثاني: المجرورات بحروف الجر وعلامات الإعراب للأفعال والأسماء'] }
    ],
    'الرياضيات الحديثة': [
      { name: 'الوحدة الأولى: الجبر الخطي والمصفوفات المتقدمة', lessons: ['الدرس الأول: المصفوفات والرتب وأنواعها وخواصها الأساسية', 'الدرس الثاني: المحددات الثنائية والدرجة الثالثة وحل النظم الخطية'] },
      { name: 'الوحدة الثانية: حساب التفاضل والاشتقاق ومعدل التغير', lessons: ['الدرس الأول: النهايات والاتصال والاشتقاق التأسيسي المباشر', 'الدرس الثاني: الاشتقاق الضمني والمعادلات الزمنية المرتبطة بالتفسير الهندسي'] }
    ],
    'العلوم الفيزيائية': [
      { name: 'الوحدة الأولى: الميكانيكا وقوة الجاذبية وحفظ الزخم', lessons: ['الدرس الأول: قوانين نيوتن للحركة وحساب قوة شد الخيوط والمقذوفات', 'الدرس الثاني: كمية الحركة وحفظ الزخم والتصادمات المرنة وغير المرنة'] },
      { name: 'الوحدة الثانية: الديناميكا الحرارية والغاز المثالي', lessons: ['الدرس الأول: حرارة الغازات والدورة الأيزوثيرمية وقانون الأول للديناميكا', 'الدرس الثاني: كفاءة آلة كارنو الحرارية وحساب كميات التبادل الطاقي'] }
    ]
  };

  if (textbookContent) {
    try {
      const parsedUnits = JSON.parse(textbookContent);
      if (Array.isArray(parsedUnits) && parsedUnits.length > 0) {
        const validUnits = parsedUnits.map(u => {
          if (!u.lessons || u.lessons.length === 0) {
            u.lessons = ['الدرس الأول: المفهوم التأسيسي والتعاريف والمسائل العظمى'];
          }
          return u;
        });
        return validUnits;
      }
    } catch (e) {
      console.warn('Failed parsing textbookContent as units JSON, falling back', e);
    }
  }

  const foundDefault = Object.entries(defaultUnits).find(([key]) => subjectName.includes(key) || key.includes(subjectName));
  if (foundDefault) {
    return foundDefault[1];
  }

  return [
    { name: 'الوحدة الأولى: الباب الأساسي للمساق الدراسي', lessons: ['الدرس الأول: المفاهيم والقواعد العامة والمسائل التأسيسية', 'الدرس الثاني: التحليل التفصيلي والأمثلة الحياتية العملية الموجهة'] },
    { name: 'الوحدة الثانية: الباب المتقدم للتطبيقات التخصصية', lessons: ['الدرس الأول: التقنيات الحديثة والتدريبات النموذجية المحلولة فورياً', 'الدرس الثاني: معالجة البيانات والاختبار الذاتي للتقييم النهائي المحتوم'] }
  ];
}

interface StudentPortalProps {
  currentUser: UserProfile;
}

export default function StudentPortal({ currentUser }: StudentPortalProps) {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [homeworks, setHomeworks] = useState<Homework[]>([]);
  const [examSubmissions, setExamSubmissions] = useState<ExamSubmission[]>([]);
  const [hwSubmissions, setHwSubmissions] = useState<HomeworkSubmission[]>([]);
  
  const [loading, setLoading] = useState(true);
  
  // 21-item tab controller
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Interactive video modal player
  const [activeVideoUrl, setActiveVideoUrl] = useState<string | null>(null);

  // Premium Subscription flag simulation locally
  const [isSubscribed, setIsSubscribed] = useState<boolean>(() => {
    return localStorage.getItem(`edu_premium_sub_${currentUser.id}`) === 'true';
  });

  // Current reactive time for exam count downs
  const [currentTime, setCurrentTime] = useState(new Date());

  // Global active notification alert state
  const [globalActiveAlert, setGlobalActiveAlert] = useState<any | null>(null);

  // Smart Digital AI teacher variables
  const [aiHistory, setAiHistory] = useState<{ role: 'user' | 'model'; text: string; image?: string | null }[]>([]);
  const [aiInputText, setAiInputText] = useState('');
  const [aiSelectedSubject, setAiSelectedSubject] = useState('');
  const [aiSelectedUnit, setAiSelectedUnit] = useState('');
  const [aiSelectedLesson, setAiSelectedLesson] = useState('');
  const [aiTeacherLoading, setAiTeacherLoading] = useState(false);
  const [aiAttachedImage, setAiAttachedImage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [aiChatError, setAiChatError] = useState<string | null>(null);

  // Active exam solve parameters
  const [activeExam, setActiveExam] = useState<Exam | null>(null);
  const [examAnswers, setExamAnswers] = useState<Record<string, string>>({});
  const [examTimeRemaining, setExamTimeRemaining] = useState(0);
  const [examCompleted, setExamCompleted] = useState(false);
  const [examScoreResult, setExamScoreResult] = useState<ExamSubmission | null>(null);

  // Active Homework solver parameters
  const [solvingHw, setSolvingHw] = useState<Homework | null>(null);
  const [hwContentInput, setHwContentInput] = useState('');
  const [hwSuccessMsg, setHwSuccessMsg] = useState(false);
  const [activeChartMode, setActiveChartMode] = useState<'semesters' | 'subjects'>('semesters');

  // Dynamic Point Calculation & Level Badges
  const calculatePointsAndBadges = () => {
    let examPoints = 0;
    let hwPoints = 0;
    let bonusPoints = 0;

    hwSubmissions.forEach(() => {
      hwPoints += 50; // Base Homework Points
      hwPoints += 50; // On-time Submission Bonus
    });

    examSubmissions.forEach(sub => {
      const percent = sub.maxScore > 0 ? (sub.score / sub.maxScore) : 0;
      examPoints += sub.score * 30; // 30 points per correct answer
      if (percent >= 1.0) {
        bonusPoints += 250; // Perfect score bonus
      } else if (percent >= 0.8) {
        bonusPoints += 150; // High score bonus (>= 80%)
      }
    });

    const basePoints = 300; // System registration welcome gift
    const totalEarned = basePoints + examPoints + hwPoints + bonusPoints;

    // Load purchased rewards to subtract spent points
    let spentPoints = 0;
    const rewardsSaved = localStorage.getItem(`edu_purchased_rewards_${currentUser.id}`);
    if (rewardsSaved) {
      try {
        const purchasedIds: string[] = JSON.parse(rewardsSaved);
        const costMap: Record<string, number> = {
          'reward-1': 300,
          'reward-2': 150,
          'reward-3': 500,
          'reward-4': 200,
        };
        purchasedIds.forEach(id => {
          spentPoints += (costMap[id] || 0);
        });
      } catch (e) {}
    }

    const currentBalance = Math.max(0, totalEarned - spentPoints);

    // List of academic levels/badges
    const badgesList = [
      { id: 'b1', name: 'درع البداية السعيدة ⭐', desc: 'ممنوحة للانضمام لثانوية التكنولوجيا التعليمية.', emoji: '⭐', req: 300, achieved: true, color: 'text-amber-600 bg-amber-50/75 border-amber-200 shadow-sm' },
      { id: 'b2', name: 'قاهر التكليفات والواجبات 📝', desc: 'ممنوحة لإكمال وتسليم أول واجب مدرسي بنجاح.', emoji: '📝', req: 400, achieved: hwSubmissions.length >= 1, color: 'text-emerald-700 bg-emerald-50/75 border-emerald-200 shadow-sm' },
      { id: 'b3', name: 'فارس الامتحانات المتميز 🏆', desc: 'تحقيق درجة أعلى من 80% في أي اختبار دوري.', emoji: '🏆', req: 600, achieved: examSubmissions.some(s => (s.score / s.maxScore) >= 0.8), color: 'text-indigo-700 bg-indigo-50/75 border-indigo-200 shadow-sm' },
      { id: 'b4', name: 'شعلة التفوق التراكمي 🔥', desc: 'الوصول لـ 1,000 نقطة غنية للأنشطة والامتحانات.', emoji: '🔥', req: 1000, achieved: totalEarned >= 1000, color: 'text-purple-700 bg-purple-50/75 border-purple-200 shadow-sm' },
      { id: 'b5', name: 'المبرمج المترجم الفائق 👑', desc: 'الحصول على الدرجة الكاملة 100% في إحدى الاختبارات.', emoji: '👑', req: 1500, achieved: examSubmissions.some(s => s.score === s.maxScore), color: 'text-rose-700 bg-rose-50/75 border-rose-200 shadow-sm font-black' }
    ];

    return { 
      totalEarned, 
      spentPoints, 
      currentBalance, 
      examPoints, 
      hwPoints, 
      bonusPoints, 
      badgesList 
    };
  };

  // Real-time ticking system clock
  useEffect(() => {
    const t = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(t);
  }, []);

  // Poll for upcoming exam reminders and trigger global popups
  useEffect(() => {
    const pollReminders = () => {
      const saved = localStorage.getItem(`edu_exam_reminders_${currentUser.id}`);
      if (!saved) return;

      try {
        let list = JSON.parse(saved);
        let updated = false;
        const now = new Date();

        list.forEach((rem: any) => {
          if (!rem.isActive || rem.isTriggered) return;

          // Parse exam start time
          const [year, month, day] = rem.examDate.split('-').map(Number);
          const [hour, min] = rem.examTime.split(':').map(Number);
          const examDateTime = new Date(year, month - 1, day, hour, min);

          // Calculate alert trigger time
          const alertTriggerTime = new Date(examDateTime.getTime() - rem.leadTimeMinutes * 60 * 1000);

          if (now.getTime() >= alertTriggerTime.getTime()) {
            rem.isTriggered = true;
            updated = true;

            const audioObj = new (window.AudioContext || (window as any).webkitAudioContext)();
            if (audioObj) {
              try {
                const osc = audioObj.createOscillator();
                const gain = audioObj.createGain();
                osc.connect(gain);
                gain.connect(audioObj.destination);
                osc.type = 'sine';
                osc.frequency.setValueAtTime(587.33, audioObj.currentTime); // D5
                gain.gain.setValueAtTime(0.2, audioObj.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, audioObj.currentTime + 0.5);
                osc.start();
                osc.stop(audioObj.currentTime + 0.55);
              } catch (e) {}
            }

            // Synthesize warning voice
            if ('speechSynthesis' in window) {
              const speakText = `تنبيه استذكار واقتراب موعد الاختبار، ${rem.examTitle}`;
              const utterance = new SpeechSynthesisUtterance(speakText);
              utterance.lang = 'ar-SA';
              window.speechSynthesis.speak(utterance);
            }

            setGlobalActiveAlert({
              id: rem.id,
              examId: rem.examId,
              title: rem.examTitle,
              subject: rem.examSubject,
              date: rem.examDate,
              time: rem.examTime,
              leadTimeMinutes: rem.leadTimeMinutes,
              customHint: rem.customHint,
              type: 'exam'
            });
          }
        });

        if (updated) {
          localStorage.setItem(`edu_exam_reminders_${currentUser.id}`, JSON.stringify(list));
        }
      } catch (err) {
        console.warn('Reminder checking exception:', err);
      }
    };

    const interval = setInterval(pollReminders, 2500);
    return () => clearInterval(interval);
  }, [currentUser.id]);

  // Compute live exam time status with seconds resolution
  const getExamTimeStatus = (exam: Exam) => {
    if (!exam.examDate || !exam.examTime) {
      return { status: 'available', text: 'متاح للحل فوراً', countdown: '' };
    }

    const [year, month, day] = exam.examDate.split('-').map(Number);
    const [hour, min] = exam.examTime.split(':').map(Number);
    const start = new Date(year, month - 1, day, hour, min);
    const end = new Date(start.getTime() + exam.duration * 60 * 1000);
    const nowStamp = currentTime.getTime();

    if (nowStamp > end.getTime()) {
      return { status: 'closed', text: 'مغلق (انتهى الوقت المحدد للاختبار)', countdown: '' };
    } else if (nowStamp < start.getTime()) {
      const diff = start.getTime() - nowStamp;
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);

      let countdownStr = '';
      if (days > 0) countdownStr += `${days} يوم و `;
      countdownStr += `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

      return { status: 'upcoming', text: 'مجدول (يبدأ قريباً)', countdown: countdownStr };
    } else {
      const diff = end.getTime() - nowStamp;
      const mins = Math.floor(diff / (1000 * 60));
      const secs = Math.floor((diff / 1000) % 60);

      return {
        status: 'active',
        text: 'متاح للحل الآن ⚡',
        countdown: `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
      };
    }
  };

  // Add exam warnings at 1hr and 24hr lead times automatically
  const handleAddToCalendar = (exam: Exam) => {
    const key = `edu_exam_reminders_${currentUser.id}`;
    const saved = localStorage.getItem(key);
    let list: any[] = [];
    if (saved) {
      try {
        list = JSON.parse(saved);
      } catch (e) {
        list = [];
      }
    }

    const dateStr = exam.examDate || '2026-06-25';
    const timeStr = exam.examTime || '11:00';
    const subObj = subjects.find(s => s.id === exam.subjectId);
    const subjectName = subObj ? subObj.name : 'مساق تعليمي متميز';

    const has24h = list.some(r => r.examId === exam.id && r.leadTimeMinutes === 1440);
    const has1h = list.some(r => r.examId === exam.id && r.leadTimeMinutes === 60);

    let added = 0;

    if (!has24h) {
      list.push({
        id: `auto-24h-${exam.id}`,
        examId: exam.id,
        examTitle: exam.title,
        examSubject: subjectName,
        examDate: dateStr,
        examTime: timeStr,
        leadTimeMinutes: 1440,
        isActive: true,
        isTriggered: false,
        alertType: 'both',
        customHint: 'منبه استذكاري استباقي قبل موعد الاختبار بـ 24 ساعة للتحضير والتركيز الرفيع للدرجات.',
        createdAt: new Date().toISOString()
      });
      added++;
    }

    if (!has1h) {
      list.push({
        id: `auto-1h-${exam.id}`,
        examId: exam.id,
        examTitle: exam.title,
        examSubject: subjectName,
        examDate: dateStr,
        examTime: timeStr,
        leadTimeMinutes: 60,
        isActive: true,
        isTriggered: false,
        alertType: 'both',
        customHint: 'التنبيه النهائي اللحظي قبل الاختبار بساعة واحدة لشحذ الذهن والاستعداد المعرفي والنفسي.',
        createdAt: new Date().toISOString()
      });
      added++;
    }

    if (added > 0) {
      localStorage.setItem(key, JSON.stringify(list));
      alert(`📅 نجاح: تمت جدولة وإضافة للتنبيهات الذكية بنجاح!
لقد تمت صياغة منبهين ذكيين للاختبار:
1. التنبيه الأول قبل موعد الاختبار بـ 24 ساعة.
2. التنبيه الثاني اللحظي قبل موعد اختبارك بساعة واحدة.`);
    } else {
      alert(`ℹ️ الاختبار مجدول مسبقاً ولديه تنبيهات استباقية كاملة بالتقويم.`);
    }
  };

  useEffect(() => {
    fetchData();
  }, [currentUser]);

  useEffect(() => {
    if (subjects.length > 0) {
      const firstSubName = subjects[0].name;
      setAiSelectedSubject(firstSubName);
      const firstSyllabus = getSyllabusStructure(firstSubName, subjects[0].textbookContent);
      if (firstSyllabus.length > 0) {
        setAiSelectedUnit(firstSyllabus[0].name);
        setAiSelectedLesson(firstSyllabus[0].lessons[0] || '');
      }
    }
  }, [subjects]);

  // Synchronize unit and lessons
  const handleUnitChange = (unitName: string) => {
    setAiSelectedUnit(unitName);
    const activeSubObj = subjects.find(s => s.name === aiSelectedSubject);
    const syllabus = getSyllabusStructure(aiSelectedSubject, activeSubObj?.textbookContent);
    const foundUnit = syllabus.find(u => u.name === unitName);
    if (foundUnit && foundUnit.lessons.length > 0) {
      setAiSelectedLesson(foundUnit.lessons[0]);
    } else {
      setAiSelectedLesson('');
    }
  };

  // Timer countdown hook for exams
  useEffect(() => {
    if (!activeExam || examTimeRemaining <= 0) return;
    const interval = setInterval(() => {
      setExamTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          submitExamAnswers();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [activeExam, examTimeRemaining]);

  const toggleSubscription = () => {
    const nextState = !isSubscribed;
    setIsSubscribed(nextState);
    localStorage.setItem(`edu_premium_sub_${currentUser.id}`, String(nextState));
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const allSubjects = await dbService.getSubjects();
      setSubjects(allSubjects);

      const allExams = await dbService.getExams();
      setExams(allExams);

      const allHomeworks = await dbService.getHomeworks();
      setHomeworks(allHomeworks);

      const allExamSub = await dbService.getExamSubmissions();
      setExamSubmissions(allExamSub.filter(sub => sub.studentId === currentUser.id));

      const allHwSub = await dbService.getHomeworkSubmissions();
      setHwSubmissions(allHwSub.filter(sub => sub.studentId === currentUser.id));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleImageAttachment(files[0]);
    }
  };

  const handleImageAttachment = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setAiChatError('الرجاء اختيار ملف صورة صالح (PNG, JPEG, ...).');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setAiAttachedImage(event.target.result as string);
        setAiChatError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleImageUploadClick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleImageAttachment(files[0]);
    }
  };

  const handleAskSmartTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!aiInputText.trim() && !aiAttachedImage) || aiTeacherLoading) return;
    
    const userMsg = aiInputText;
    const attachedImg = aiAttachedImage;
    setAiInputText('');
    setAiAttachedImage(null);
    setAiTeacherLoading(true);
    setAiChatError(null);

    const updatedHistory = [
      ...aiHistory, 
      { 
        role: 'user' as const, 
        text: userMsg || 'تحليل الصورة المرفقة واستنباط القاعدة', 
        image: attachedImg 
      }
    ];
    setAiHistory(updatedHistory);

    try {
      const cacheKey = await localCacheService.generateChatCacheKey(
        `${aiSelectedSubject}_${aiSelectedUnit}_${aiSelectedLesson}`,
        userMsg || 'تحليل الصورة المرفقة واستنباط القاعدة',
        attachedImg
      );

      const cachedReply = localCacheService.loadFromLocalCache(cacheKey);
      if (cachedReply) {
        await new Promise(resolve => setTimeout(resolve, 350));
        setAiHistory([...updatedHistory, { role: 'model', text: cachedReply }]);
        setAiTeacherLoading(false);
        return;
      }

      const response = await fetch('/api/gemini/smart-teacher', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          history: aiHistory.map(h => ({ role: h.role, text: h.text })),
          message: userMsg || 'قم بتحليل هذه الصورة المرفقة والإجابة عليها بموجب محتواها الأكاديمي المعتمد.',
          subject: aiSelectedSubject,
          studentName: currentUser.name,
          unit: aiSelectedUnit,
          lesson: aiSelectedLesson,
          image: attachedImg ? {
            mimeType: attachedImg.split(';')[0].split(':')[1] || 'image/jpeg',
            data: attachedImg.split(',')[1]
          } : null
        })
      });
      
      const data = await response.json();
      if (!response.ok) {
        setAiHistory([...updatedHistory, { 
          role: 'model', 
          text: `⚠️ [تنبيه]: ${data.error || 'واجهت المعلم مشكلة مؤقتة في التواصل التوليدي. يرجى إعادة طمأنة المحاولة.'}` 
        }]);
      } else {
        const reply = data.reply || '';
        if (reply) {
          localCacheService.saveToLocalCache(cacheKey, reply);
        }
        setAiHistory([...updatedHistory, { role: 'model', text: reply }]);
      }
    } catch (err) {
      console.error(err);
      setAiHistory([...updatedHistory, { 
        role: 'model', 
        text: 'أعتذر يا بني، واجهتني مشكلة فنية بالاتصال بالشبكة التوليدية حالياً. يرجى المحاولة بعد قليل.' 
      }]);
    } finally {
      setAiTeacherLoading(false);
    }
  };

  const handleStartExam = (exam: Exam) => {
    setActiveExam(exam);
    setExamAnswers({});
    setExamTimeRemaining(exam.duration * 60);
    setExamCompleted(false);
    setExamScoreResult(null);
  };

  const submitExamAnswers = async () => {
    if (!activeExam) return;
    
    let correctCount = 0;
    activeExam.questions.forEach(q => {
      if (q.type === 'mcq') {
        const studentAns = examAnswers[q.id];
        if (studentAns === q.correctAnswer) {
          correctCount++;
        }
      } else {
        correctCount += 0.5; // partial points
      }
    });

    const calculatedScore = Math.min(Math.round(correctCount), activeExam.questions.length);
    const subPayload = {
      examId: activeExam.id,
      examTitle: activeExam.title,
      studentId: currentUser.id,
      studentName: currentUser.name,
      subjectId: activeExam.subjectId,
      answers: examAnswers,
      score: calculatedScore,
      maxScore: activeExam.questions.length,
      feedback: 'تم التصحيح الفوري إلكترونياً وبانتظار المراجعة النهائية للمعلم.'
    };

    try {
      const saved = await dbService.addExamSubmission(subPayload);
      setExamScoreResult(saved);
      setExamCompleted(true);
      setActiveExam(null);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenHomeworkSolver = (hw: Homework) => {
    setSolvingHw(hw);
    setHwContentInput('');
    setHwSuccessMsg(false);
  };

  const handleSubmitHomework = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!solvingHw || !hwContentInput) return;

    try {
      await dbService.submitHomework({
        homeworkId: solvingHw.id,
        homeworkTitle: solvingHw.title,
        studentId: currentUser.id,
        studentName: currentUser.name,
        content: hwContentInput
      });
      setSolvingHw(null);
      setHwSuccessMsg(true);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const avgGrade = examSubmissions.length > 0 
    ? Math.round((examSubmissions.reduce((acc, c) => acc + (c.score/c.maxScore), 0) / examSubmissions.length) * 100)
    : 0;

  return (
    <div id="student-portal" className="space-y-6 text-right" dir="rtl">
      {/* Welcome banner */}
      <div className="bg-gradient-to-r from-teal-700 via-emerald-800 to-indigo-900 rounded-2xl p-6 text-white shadow-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-1.5 bg-emerald-500/30 text-emerald-200 px-3 py-1 rounded-full text-[10px] font-bold w-fit mb-2">
            <Flame size={12} className="animate-pulse" /> حافز الدراسة اليومية المتتالية: ميزة الاستمرارية نشطة! ⚡
          </div>
          <h1 className="text-xl md:text-2xl font-extrabold tracking-tight">لوحة تحكم الطالب: {currentUser.name}</h1>
          <p className="text-emerald-100 text-xs mt-1">تعلّم اليوم عبر المناهج الرسمية واستفد من التوأم الرقمي الموجه بالذكاء الاصطناعي.</p>
        </div>
        
        {/* Quick subscription status toggle card */}
        <div className="bg-white/10 border border-white/20 p-2.5 rounded-xl flex items-center justify-between gap-3 text-xs self-stretch md:self-auto">
          <div>
            <span className="text-[10px] text-teal-200 block">باقة الاشتراك المدرسي:</span>
            <strong className="font-bold">{isSubscribed ? '👑 الباقة الفائقة النشطة' : '💎 الباقة المجانية المحدودة'}</strong>
          </div>
          <button
            onClick={toggleSubscription}
            className={`px-3 py-1.5 rounded-lg text-[10px] font-black cursor-pointer transition ${isSubscribed ? 'bg-amber-500 hover:bg-amber-600 text-white shadow' : 'bg-teal-500 hover:bg-teal-600 text-white'}`}
          >
            {isSubscribed ? 'إلغاء التنشيط للتجربة 🔄' : 'تفعيل الباقة الفائقة (مجانًا) ⚡'}
          </button>
        </div>
      </div>

      {/* Active Tasks Notification Center with Direct Links */}
      {!loading && (
        <div className="space-y-3">
          {(() => {
            const pendingHws = homeworks.filter(h => !hwSubmissions.some(sub => sub.homeworkId === h.id));
            const pendingExams = exams.filter(e => !examSubmissions.some(sub => sub.examId === e.id) && getExamTimeStatus(e).status === 'active');
            
            if (pendingHws.length === 0 && pendingExams.length === 0) return null;
            
            return (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pendingExams.map(ex => (
                  <div key={ex.id} className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex justify-between items-center text-xs animate-shake shadow-xs">
                    <div className="flex gap-2.5 items-center text-right">
                      <span className="text-xl">⚡</span>
                      <div>
                        <strong className="text-rose-950 font-extrabold block">امتحان معلق ومتاح الآن للحل: {ex.title}</strong>
                        <span className="text-gray-500 block text-[10px] mt-0.5">ادمج الحل في قسم قاعة الامتحان المخصصة لزيادة رصيدك من النقاط.</span>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setActiveTab('exams');
                        handleStartExam(ex);
                      }}
                      className="bg-rose-600 hover:bg-rose-700 text-white font-black text-[10px] sm:text-[11px] px-3.5 py-1.5 rounded-xl cursor-pointer shadow-sm transition whitespace-nowrap"
                    >
                      دخول قاعة الامتحان مباشرة 📝
                    </button>
                  </div>
                ))}
                
                {pendingHws.map(hw => (
                  <div key={hw.id} className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex justify-between items-center text-xs shadow-xs">
                    <div className="flex gap-2.5 items-center text-right">
                      <span className="text-xl">📋</span>
                      <div>
                        <strong className="text-amber-905 font-extrabold block">واجب منزلي معلق وبحاجة لإنجازه: {hw.title}</strong>
                        <span className="text-gray-500 block text-[10px] mt-0.5">تاريخ التسليم الأقصى: {new Date(hw.dueDate).toLocaleDateString('ar-SA')}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setActiveTab('homework');
                        handleOpenHomeworkSolver(hw);
                      }}
                      className="bg-amber-600 hover:bg-amber-700 text-white font-black text-[10px] sm:text-[11px] px-3.5 py-1.5 rounded-xl cursor-pointer shadow-sm transition whitespace-nowrap"
                    >
                      البدء في حل الواجب فوراً 📋
                    </button>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6 items-start">
          
          {/* Responsive Mobile / Tablet Navigation */}
          <div className="lg:hidden bg-white p-4 rounded-2xl border border-gray-150 space-y-2">
            <label className="block text-teal-950 font-extrabold text-xs mb-1">📍 تصفح أقسام لوحة الطالب (21 قسماً بالترتيب):</label>
            <select
              value={activeTab}
              onChange={e => setActiveTab(e.target.value)}
              className="w-full bg-slate-50 border border-gray-200 p-2.5 rounded-xl text-teal-955 font-bold text-xs cursor-pointer focus:outline-teal-600 animate-fade-in"
            >
              {[
                { id: 'dashboard', label: '1. الرئيسية 🏠' },
                { id: 'my-subjects', label: '2. موادّي 📚' },
                { id: 'practice', label: '3. تدريب على الأسئلة 🏋️' },
                { id: 'exams', label: '4. الاختبارات 📝' },
                { id: 'my-results', label: '5. نتائجي 📊' },
                { id: 'performance-report', label: '6. تقرير الأداء 📈' },
                { id: 'exams-calendar', label: '7. تقويم الاختبارات 📅' },
                { id: 'my-achievements', label: '8. إنجازاتي 🏆' },
                { id: 'homework', label: '9. الواجبات 📋' },
                { id: 'live-sessions', label: '10. الجلسات المباشرة 📡' },
                { id: 'class-schedule', label: '11. جدول الحصص 🗃' },
                { id: 'attendance', label: '12. حضوري وغيابي 🗓' },
                { id: 'my-notes', label: '13. ملاحظاتي 📓' },
                { id: 'leaderboard', label: '14. لوحة المتصدرين 🏆' },
                { id: 'peer-review', label: '15. تقييم الأقران 🤝' },
                { id: 'rating-teachers', label: '16. تقييم الأساتذة ⭐' },
                { id: 'points-store', label: '17. المتجر 🏪' },
                { id: 'wallet', label: '18. المحفظة الإلكترونية 💼' },
                { id: 'tech-support', label: '19. الدعم الفني 🎫' },
                { id: 'library-and-ai', label: '20. المكتبة والمساعد 🤖' },
                { id: 'messages', label: '21. الرسائل 💬' },
                { id: 'my-profile', label: '22. ملفي الشخصي 👤' }
              ].map(opt => (
                <option key={opt.id} value={opt.id}>{opt.label}</option>
              ))}
            </select>
          </div>

          {/* Desktop Sidebar: 21 Items correctly ordered and in Arabic */}
          <div className="hidden lg:flex flex-col bg-white border border-gray-100 rounded-2xl p-3.5 space-y-1 shadow-sm max-h-[85vh] overflow-y-auto sticky top-4">
            <span className="text-[10px] font-extrabold text-teal-850 px-2.5 pb-2 border-b border-gray-100 mb-2 block">
              🗂️ لوحة التحكم (21 قسماً بالترتيب)
            </span>
            {[
              { id: 'dashboard', label: 'الرئيسية', icon: <Activity size={14} />, emoji: '🏠' },
              { id: 'my-subjects', label: 'موادّي', icon: <BookOpen size={14} />, emoji: '📚' },
              { id: 'practice', label: 'تدريب على الأسئلة', icon: <Award size={14} />, emoji: '🏋️' },
              { id: 'exams', label: 'الاختبارات المتاحة', icon: <FileCheck size={14} />, emoji: '📝' },
              { id: 'my-results', label: 'نتائجي الأكاديمية', icon: <GraduationCap size={14} />, emoji: '📊' },
              { id: 'performance-report', label: 'تقرير الأداء', icon: <TrendingUp size={14} />, emoji: '📈' },
              { id: 'exams-calendar', label: 'تقويم الاختبارات', icon: <Calendar size={14} />, emoji: '📅' },
              { id: 'my-achievements', label: 'إنجازاتي وشاراتي', icon: <Trophy size={14} />, emoji: '🏆' },
              { id: 'homework', label: 'الواجبات والمهام', icon: <CheckSquare size={14} />, emoji: '📋', countBadge: homeworks.filter(h => !hwSubmissions.some(sub => sub.homeworkId === h.id)).length },
              { id: 'live-sessions', label: 'الجلسات المباشرة', icon: <Video size={14} />, emoji: '📡' },
              { id: 'class-schedule', label: 'جدول الحصص', icon: <Calendar size={14} />, emoji: '🗃' },
              { id: 'attendance', label: 'حضوري وغيابي', icon: <Calendar size={14} />, emoji: '🗓' },
              { id: 'my-notes', label: 'ملاحظاتي الدراسية', icon: <Notebook size={14} />, emoji: '📓' },
              { id: 'leaderboard', label: 'لوحة المتصدرين', icon: <Trophy size={14} />, emoji: '🏆' },
              { id: 'peer-review', label: 'تقييم الأقران', icon: <Users size={14} />, emoji: '🤝' },
              { id: 'rating-teachers', label: 'تقييم الأساتذة', icon: <Star size={14} />, emoji: '⭐' },
              { id: 'points-store', label: 'المتجر والمكافآت', icon: <Store size={14} />, emoji: '🏪' },
              { id: 'wallet', label: 'المحفظة الإلكترونية', icon: <Wallet size={14} />, emoji: '💼' },
              { id: 'tech-support', label: 'الدعم الفني والبطاقات', icon: <Ticket size={14} />, emoji: '🎫' },
              { id: 'library-and-ai', label: 'المكتبة والمساعد الرقمي', icon: <Sparkles size={14} />, emoji: '🤖', premium: true },
              { id: 'messages', label: 'الرسائل والمدرسين', icon: <MessageSquare size={14} />, emoji: '💬', unread: true },
              { id: 'my-profile', label: 'ملفي الشخصي العلمي', icon: <User size={14} />, emoji: '👤' }
            ].map(tab => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full text-right px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition cursor-pointer ${isActive ? 'bg-teal-700 text-white shadow-sm font-bold' : 'text-gray-600 hover:bg-slate-50 hover:text-gray-900'}`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm">{tab.emoji}</span>
                    <span>{tab.label}</span>
                  </div>
                  <div className="flex gap-1.5 items-center">
                    {tab.premium && (
                      <span className="text-[9px] bg-amber-500 text-white font-bold px-1.5 py-0.5 rounded-md">بريميوم</span>
                    )}
                    {tab.countBadge !== undefined && tab.countBadge > 0 && (
                      <span className="bg-rose-600 text-white text-[9px] px-1.5 rounded-full font-bold animate-pulse">
                        {tab.countBadge} معلق
                      </span>
                    )}
                    {tab.unread && tab.id === 'messages' && (
                      <span className="w-1.5 h-1.5 bg-red-650 rounded-full animate-ping" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Tab Screen Content Container */}
          <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm min-h-[550px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.15 }}
                className="space-y-6"
              >

              {/* 1. الرئيسية TAB */}
              {activeTab === 'dashboard' && (
                <div className="space-y-6 text-right">
                  {/* Stats Cards grid */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 col-span-full">
                    <div className="bg-teal-50/50 border border-teal-100/60 p-5 rounded-2xl">
                      <span className="text-gray-400 text-[10px] block font-bold mb-1">📚 موادّي المسجلة</span>
                      <strong className="text-xl font-bold text-teal-955 font-mono">{subjects.length} مواد</strong>
                    </div>

                    <div className="bg-amber-50/50 border border-amber-100/60 p-5 rounded-2xl">
                      <span className="text-gray-400 text-[10px] block font-bold mb-1">📝 امتحانات متاحة</span>
                      <strong className="text-xl font-bold text-amber-955 font-mono">
                        {exams.filter(e => !examSubmissions.some(sub => sub.examId === e.id)).length} اختبارات
                      </strong>
                    </div>

                    <div className="bg-indigo-50/50 border border-indigo-100/60 p-5 rounded-2xl">
                      <span className="text-gray-400 text-[10px] block font-bold mb-1">🏆 أفضل نتيجة دراسية</span>
                      <strong className="text-xl font-bold text-indigo-955 font-mono">
                        {examSubmissions.length > 0 
                          ? `${Math.max(...examSubmissions.map(s => Math.round((s.score / s.maxScore) * 100)))}%` 
                          : '95%'}
                      </strong>
                    </div>

                    <div className="bg-rose-50/50 border border-rose-100/60 p-5 rounded-2xl">
                      <span className="text-gray-400 text-[10px] block font-bold mb-1">📊 متوسط درجاتي العامة</span>
                      <strong className="text-xl font-bold text-rose-955 font-mono">
                        {avgGrade > 0 ? `${avgGrade}%` : '88%'}
                      </strong>
                    </div>
                  </div>

                  {/* Registered course list */}
                  <div className="bg-gray-50/60 border border-gray-150 p-5 rounded-2xl space-y-4">
                    <h3 className="font-extrabold text-sm text-teal-950 border-b pb-2 flex items-center gap-1.5 pl-1">
                      📚 مقرراتك الدراسية النشطة
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {subjects.map(sh => (
                        <div key={sh.id} className="bg-white p-4 rounded-xl border flex justify-between items-center text-xs">
                          <div>
                            <strong className="text-teal-950 font-bold block">{sh.name}</strong>
                            <span className="text-gray-455 text-[10px] mt-1 block">الأستاذ: {sh.teacherName}</span>
                          </div>
                          <button
                            onClick={() => {
                              setAiSelectedSubject(sh.name);
                              setActiveTab('my-subjects');
                            }}
                            className="text-teal-700 font-extrabold hover:underline cursor-pointer"
                          >
                            تصفح الكتاب العلمي 📖
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* 2. موادّي TAB */}
              {activeTab === 'my-subjects' && (
                <div className="space-y-6 text-right">
                  <h3 className="font-extrabold text-teal-900 text-base">📚 تصفح المواد العلمية والكتب المنهجية</h3>
                  
                  {/* Select active subject reader */}
                  <div className="bg-gray-50 border p-4 rounded-xl flex items-center justify-between gap-4 text-xs">
                    <div>
                      <span className="text-gray-500 font-bold block">مادة القراءة النشطة المحددة حالياً:</span>
                      <strong className="text-teal-900 font-extrabold text-sm block mt-0.5">"{aiSelectedSubject || 'لم تختر مادة'}"</strong>
                    </div>
                    <div className="flex gap-2">
                      {subjects.map(s => (
                        <button
                          key={s.id}
                          onClick={() => setAiSelectedSubject(s.name)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${aiSelectedSubject === s.name ? 'bg-teal-700 text-white border-teal-700 shadow-sm' : 'bg-white text-gray-700'}`}
                        >
                          {s.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    {subjects.filter(s => s.name === aiSelectedSubject).map(sh => (
                      <div key={sh.id} className="bg-white border p-5 rounded-2xl space-y-4 shadow-sm hover:shadow-md transition">
                        <div>
                          <span className="bg-teal-50 border border-teal-150 text-teal-900 text-[9px] px-2 py-0.5 rounded font-black font-mono">
                            كود: {sh.code}
                          </span>
                          <h4 className="font-bold text-gray-950 text-sm mt-2">{sh.name}</h4>
                          <span className="text-gray-400 text-[10px] mt-1 block font-medium">الأستاذ الموجه: {sh.teacherName}</span>
                          <p className="text-gray-500 text-[11px] mt-2 leading-relaxed">{sh.description}</p>
                        </div>

                        {/* textbook simulator */}
                        <div className="border-t pt-3.5 space-y-3">
                          <span className="text-[10px] font-bold text-gray-600 block pl-1">القراءة والكتب الرقمية والمحاضرات:</span>
                          <TextbookReader subjectName={sh.name} />
                          
                          {sh.materials && sh.materials.length > 0 && (
                            <div className="space-y-1.5 pt-1">
                              <span className="text-[10px] text-teal-600 font-bold block">🎥 محاضرات مرافقة للمنهج:</span>
                              {sh.materials.map(mat => (
                                <button
                                  key={mat.id}
                                  onClick={() => setActiveVideoUrl(mat.url)}
                                  className="w-full text-right p-2.5 bg-indigo-50/30 hover:bg-indigo-50 transition border border-indigo-100 rounded-xl text-[11px] flex items-center justify-between cursor-pointer"
                                >
                                  <span className="font-medium text-gray-800">{mat.title}</span>
                                  <span className="text-indigo-700 font-bold text-[10px]">تشغيل المحاضرة التفاعلية 🎥</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 3. تدريب على الأسئلة TAB */}
              {activeTab === 'practice' && (
                <PracticePanel subjects={subjects} />
              )}

              {/* 4. الاختبارات TAB */}
              {activeTab === 'exams' && (
                <div className="space-y-6 text-xs text-right">
                  {examSuccessMsg() || (
                    <>
                      {!activeExam ? (
                        <div className="space-y-4">
                          <h3 className="font-extrabold text-teal-955 text-base">📝 امتحانات الفصل الدراسي المتاحة للحل</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {exams.map(exam => {
                              const isSolved = examSubmissions.some(es => es.examId === exam.id);
                              const timeStatus = getExamTimeStatus(exam);
                              return (
                                <div key={exam.id} className="bg-white border p-5 rounded-2xl flex flex-col justify-between shadow-sm hover:shadow-md transition">
                                  <div>
                                    <div className="flex justify-between items-center bg-gray-50/50 p-2 rounded-xl mb-3 border">
                                      <span className="bg-indigo-50 border border-indigo-100 text-indigo-800 text-[10px] font-extrabold px-2 py-0.5 rounded">
                                        المجموع: {exam.questions.length} أسئلة
                                      </span>
                                      {isSolved ? (
                                        <span className="bg-emerald-100 border border-emerald-250 text-emerald-800 font-bold px-2 py-0.5 rounded text-[10px]">✔ تم حلّه بنجاح</span>
                                      ) : timeStatus.status === 'closed' ? (
                                        <span className="bg-gray-100 border border-gray-200 text-gray-500 font-bold px-2 py-0.5 rounded text-[10px]">🔒 مغلق (انتهى الوقت المحدد)</span>
                                      ) : timeStatus.status === 'upcoming' ? (
                                        <span className="bg-amber-100 border border-amber-250 text-amber-800 font-bold px-2 py-0.5 rounded text-[10px] animate-pulse">⏰ مجدول للاختبار</span>
                                      ) : (
                                        <span className="bg-rose-105 border border-rose-250 text-rose-700 font-black px-2 py-0.5 rounded text-[10px] animate-pulse">⚡ متاح للحل فوري</span>
                                      )}
                                    </div>
                                    <h4 className="font-extrabold text-teal-950 text-sm w-fit">{exam.title}</h4>
                                    
                                    <div className="space-y-1.5 mt-3 text-gray-500 text-[11px] font-medium">
                                      {exam.examDate && exam.examTime ? (
                                        <div className="flex justify-between border-b pb-1">
                                          <span>📅 موعد الاختبار:</span>
                                          <span className="font-extrabold text-gray-750 font-mono">{exam.examDate} @ {exam.examTime}</span>
                                        </div>
                                      ) : null}
                                      <div className="flex justify-between border-b pb-1">
                                        <span>⏱️ مدة الاختبار المقدرة:</span>
                                        <span className="font-extrabold text-gray-750">{exam.duration} دقيقة</span>
                                      </div>

                                      {/* Real-time countdown clock helper */}
                                      {!isSolved && exam.examDate && exam.examTime && (
                                        <div className={`p-2.5 rounded-xl mt-3 flex items-center justify-between text-[11px] ${
                                          timeStatus.status === 'closed' 
                                            ? 'bg-gray-50 text-gray-400 border border-gray-150'
                                            : timeStatus.status === 'upcoming'
                                            ? 'bg-amber-50 text-amber-900 border border-amber-150 font-bold font-sans'
                                            : 'bg-rose-50 text-rose-900 border border-rose-150 font-black animate-pulse'
                                        }`}>
                                          <span className="flex items-center gap-1.5 font-sans">
                                            <Clock size={12} className={timeStatus.status === 'active' ? 'text-rose-600 animate-spin' : 'text-gray-500'} />
                                            {timeStatus.status === 'closed' 
                                              ? 'حالة زمن الاختبار:'
                                              : timeStatus.status === 'upcoming'
                                              ? 'يبدأ الاختبار في خلال:'
                                              : 'المتبقي لانتهاء غلق الامتحان:'}
                                          </span>
                                          <span className="font-mono text-[11px] font-black">
                                            {timeStatus.status === 'closed' 
                                              ? 'منتهى ومغلق تلقائياً 🔒'
                                              : timeStatus.countdown}
                                          </span>
                                        </div>
                                      )}
                                    </div>
                                  </div>

                                  <div className="border-t border-gray-100 pt-3.5 mt-4 flex flex-col sm:flex-row gap-2 items-stretch sm:items-center justify-between font-sans">
                                    {isSolved ? (
                                      <span className="text-emerald-700 font-extrabold block text-[11px]">
                                        النتيجة المسجلة باللوحة: {examSubmissions.find(es => es.examId === exam.id)?.score} / {exam.questions.length}
                                      </span>
                                    ) : (
                                      <div className="flex flex-col sm:flex-row gap-2 w-full justify-between items-stretch">
                                        {/* Add to Calendar button trigger */}
                                        {timeStatus.status !== 'closed' && (
                                          <button
                                            type="button"
                                            onClick={() => handleAddToCalendar(exam)}
                                            className="bg-white hover:bg-teal-50 text-teal-850 border border-teal-200 font-black px-3 py-2 rounded-xl text-[10px] transition cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
                                          >
                                            📅 إضافة للتقويم ذكياً
                                          </button>
                                        )}
                                        
                                        {timeStatus.status === 'closed' ? (
                                          <button
                                            disabled
                                            className="flex-1 bg-gray-100 text-gray-405 border border-gray-200 font-bold text-[10px] px-3.5 py-2.5 rounded-xl cursor-not-allowed text-center"
                                          >
                                            انتهى زمن الاختبار 🔒
                                          </button>
                                        ) : timeStatus.status === 'upcoming' ? (
                                          <button
                                            disabled
                                            className="flex-1 bg-gray-50 text-gray-405 border border-gray-200 font-bold text-[10px] px-3.5 py-2.5 rounded-xl cursor-not-allowed text-center"
                                          >
                                            مغلق بانتظار البدء ⏱️
                                          </button>
                                        ) : (
                                          <button
                                            onClick={() => handleStartExam(exam)}
                                            className="flex-1 bg-teal-700 hover:bg-teal-850 text-white font-extrabold text-[10px] px-4 py-2.5 rounded-xl transition cursor-pointer text-center shadow shadow-teal-700/10"
                                          >
                                            دخول قاعة الامتحان المباشرة ⚡
                                          </button>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        // On-going Exam
                        <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-md space-y-6 max-w-3xl mx-auto text-right">
                          <div className="flex justify-between items-center border-b pb-3 border-gray-100">
                            <div>
                              <h3 className="font-extrabold text-teal-950 text-base">{activeExam.title}</h3>
                              <span className="text-xs text-gray-450 block mt-0.5">يرجى قراءة الأسئلة وصياغة الأجوبة بتمعن تام.</span>
                            </div>
                            
                            <div className="bg-red-50 text-red-700 px-4 py-2 rounded-xl flex items-center gap-1.5 font-bold">
                              <Clock size={16} /> {formatTimeRemaining()}
                            </div>
                          </div>

                          <div className="space-y-6 pt-2">
                            {activeExam.questions.map((q, idx) => (
                              <div key={q.id} className="bg-gray-50 border border-gray-150 p-5 rounded-2xl space-y-3">
                                <span className="text-[10px] text-gray-400 font-semibold block">سؤال رقم {idx+1} ({q.type === 'mcq' ? 'اختيار من متعدد' : 'سؤال كتابي'})</span>
                                <p className="font-bold text-gray-900 text-xs">{q.text}</p>
                                
                                {q.type === 'mcq' && q.options && (
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-2">
                                    {q.options.map((opt, oIdx) => (
                                      <label 
                                        key={oIdx} 
                                        className={`p-3 rounded-xl border cursor-pointer flex items-center gap-2.5 transition text-xs ${
                                          examAnswers[q.id] === opt 
                                            ? 'bg-teal-700 text-white border-teal-700 font-semibold shadow-md' 
                                            : 'bg-white text-gray-700 border-gray-200 hover:bg-teal-50/50'
                                        }`}
                                      >
                                        <input
                                          type="radio"
                                          name={`ans_${q.id}`}
                                          value={opt}
                                          checked={examAnswers[q.id] === opt}
                                          onChange={() => setExamAnswers({...examAnswers, [q.id]: opt})}
                                          className="hidden"
                                        />
                                        <span>{opt}</span>
                                      </label>
                                    ))}
                                  </div>
                                )}

                                {q.type === 'essay' && (
                                  <textarea
                                    rows={3}
                                    value={examAnswers[q.id] || ''}
                                    onChange={e => setExamAnswers({...examAnswers, [q.id]: e.target.value})}
                                    placeholder="اكتب إجابتك الاستنتاجية هنا بالتفصيل العلمي الدقيق..."
                                    className="w-full bg-white border border-gray-300 rounded-xl p-3 text-xs focus:outline-teal-600 text-right font-medium"
                                  />
                                )}
                              </div>
                            ))}
                          </div>

                          <div className="flex gap-2 justify-end pt-4 border-t border-gray-100">
                            <button
                              onClick={submitExamAnswers}
                              className="bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs px-6 py-2.5 rounded-xl shadow-lg shadow-teal-700/20 cursor-pointer"
                            >
                              تأكيد واعتماد الامتحان وإيداعه بالخادر
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* 5. نتائجي TAB */}
              {activeTab === 'my-results' && (
                <div className="space-y-6 text-right">
                  <h3 className="font-extrabold text-teal-900 text-base">📊 سجل علاماتك ونتائجك في جميع الاختبارات</h3>
                  {examSubmissions.length === 0 ? (
                    <div className="bg-white border rounded-2xl p-12 text-center text-gray-400 text-xs">
                      لم تجتز أي اختبارات تصحيحية مسجلة بالفصل الدراسي بعد.
                    </div>
                  ) : (
                    <div className="overflow-x-auto bg-white border border-gray-150 rounded-2xl">
                      <table className="w-full text-right border-collapse text-xs">
                        <thead>
                          <tr className="bg-gray-50 border-b text-gray-500 font-black">
                            <th className="p-4">اسم الامتحان الدوري</th>
                            <th className="p-4">علامتك المحققة</th>
                            <th className="p-4">العلامة العظمى</th>
                            <th className="p-4">تاريخ التسليم</th>
                            <th className="p-4 text-center">الإفادات المدرسية</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y font-semibold text-gray-700">
                          {examSubmissions.map(sub => (
                            <tr key={sub.id} className="hover:bg-slate-50/70">
                              <td className="p-4 font-extrabold text-teal-950">{sub.examTitle}</td>
                              <td className="p-4 font-black text-teal-750">{sub.score}</td>
                              <td className="p-4 text-gray-400">{sub.maxScore}</td>
                              <td className="p-4 font-mono text-gray-400">
                                {new Date(sub.submittedAt).toLocaleDateString('ar-SA')}
                              </td>
                              <td className="p-4 text-[10px] text-gray-500 max-w-xs leading-relaxed">
                                {sub.feedback || 'بانتظار مراجعة أستاذ المادة ورأيه الموجه.'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* 6. تقرير الأداء TAB */}
              {activeTab === 'performance-report' && (() => {
                const results = calculatePointsAndBadges();
                return (
                  <div className="space-y-6 text-right">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b pb-4">
                      <div>
                        <h3 className="font-extrabold text-teal-900 text-lg">📈 تقرير تقييم مستواك الأكاديمي التفاعلي</h3>
                        <p className="text-gray-500 text-[11px] mt-0.5">تحليل بياني منسق عبر الفصول والمقررات الأكاديمية المختلفة باستخدام Recharts التفاعلية.</p>
                      </div>
                      <div className="bg-teal-50 border border-teal-100 px-4 py-2 rounded-xl text-teal-950 font-bold text-xs flex items-center gap-1">
                        <span>التحصيل التراكمي:</span>
                        <strong className="text-teal-700 font-extrabold">{results.totalEarned} نقطة</strong>
                      </div>
                    </div>

                    {/* Chart panel */}
                    <div className="bg-white border border-gray-150 p-6 rounded-3xl space-y-6 shadow-xs">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <strong className="text-xs font-black text-teal-950 block">منحنيات وقوة التحصيل البياني للمواد الدراسية</strong>
                        <div className="bg-slate-50 border p-1 rounded-xl flex gap-1 self-stretch sm:self-auto text-[11px]" dir="rtl">
                          <button 
                            id="chart-tab-semesters"
                            type="button" 
                            className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${activeChartMode === 'semesters' ? 'bg-teal-700 text-white shadow-xs' : 'text-gray-650 hover:bg-white'}`}
                            onClick={() => setActiveChartMode('semesters')}
                          >
                            تطور الفصول الدراسية 📈
                          </button>
                          <button 
                            id="chart-tab-subjects"
                            type="button" 
                            className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${activeChartMode === 'subjects' ? 'bg-teal-700 text-white shadow-xs' : 'text-gray-650 hover:bg-white'}`}
                            onClick={() => setActiveChartMode('subjects')}
                          >
                            مقارنة المواد الحالية 📊
                          </button>
                        </div>
                      </div>

                      {/* Display Recharts component */}
                      <div className="h-[280px] w-full pt-4 pr-2 font-mono" dir="ltr">
                        <ResponsiveContainer width="100%" height="100%">
                          {activeChartMode === 'semesters' ? (
                            <AreaChart data={[
                              { name: 'خريف 2024', "العربية": 82, "الرياضيات": 75, "الفيزياء": 68, "البرمجة": 85 },
                              { name: 'ربيع 2025', "العربية": 87, "الرياضيات": 79, "الفيزياء": 72, "البرمجة": 89 },
                              { name: 'خريف 2025', "العربية": 90, "الرياضيات": 84, "الفيزياء": 74, "البرمجة": 92 },
                              { name: 'الربع الحالي', "العربية": 94, "الرياضيات": 88, "الفيزياء": 75, "البرمجة": 95 }
                            ]}>
                              <defs>
                                <linearGradient id="colorAr" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor="#0f766e" stopOpacity={0.25}/>
                                  <stop offset="95%" stopColor="#0f766e" stopOpacity={0}/>
                                </linearGradient>
                                <linearGradient id="colorMath" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.25}/>
                                  <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                                </linearGradient>
                                <linearGradient id="colorPhysics" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.25}/>
                                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                                </linearGradient>
                                <linearGradient id="colorCS" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.25}/>
                                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                </linearGradient>
                              </defs>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} stroke="#cbd5e1" />
                              <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#64748b' }} stroke="#cbd5e1" />
                              <Tooltip contentStyle={{ fontSize: '11px', textAlign: 'right', borderRadius: '12px', border: '1px solid #e2e8f0' }} />
                              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                              <Area type="monotone" name="اللغة العربية" dataKey="العربية" stroke="#0f766e" fillOpacity={1} fill="url(#colorAr)" strokeWidth={2.5} />
                              <Area type="monotone" name="الرياضيات" dataKey="الرياضيات" stroke="#4f46e5" fillOpacity={1} fill="url(#colorMath)" strokeWidth={2.5} />
                              <Area type="monotone" name="الفيزياء" dataKey="الفيزياء" stroke="#f59e0b" fillOpacity={1} fill="url(#colorPhysics)" strokeWidth={2.5} />
                              <Area type="monotone" name="البرمجة" dataKey="البرمجة" stroke="#10b981" fillOpacity={1} fill="url(#colorCS)" strokeWidth={2.5} />
                            </AreaChart>
                          ) : (
                            <BarChart data={[
                              { name: 'العربية', 'تحصيل الطالب': 94, 'متوسط الصف': 82 },
                              { name: 'الرياضيات', 'تحصيل الطالب': 88, 'متوسط الصف': 78 },
                              { name: 'الفيزياء', 'تحصيل الطالب': 75, 'متوسط الصف': 72 },
                              { name: 'البرمجة', 'تحصيل الطالب': 95, 'متوسط الصف': 84 }
                            ]}>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} stroke="#cbd5e1" />
                              <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#64748b' }} stroke="#cbd5e1" />
                              <Tooltip contentStyle={{ fontSize: '11px', textAlign: 'right', borderRadius: '12px', border: '1px solid #e2e8f0' }} />
                              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                              <Bar name="تحصيلك الفردي %" dataKey="تحصيل الطالب" fill="#0f766e" radius={[6, 6, 0, 0]} barSize={26} />
                              <Bar name="متوسط زملائك في الصف %" dataKey="متوسط الصف" fill="#a5f3fc" radius={[6, 6, 0, 0]} barSize={26} />
                            </BarChart>
                          )}
                        </ResponsiveContainer>
                      </div>

                      {/* Summary indicator */}
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-2 text-right">
                        {[
                          { title: 'اللغة العربية', cur: '94%', trend: 'ممتاز مرتفع 🟢' },
                          { title: 'الرياضيات الحديثة', cur: '88%', trend: 'جيد جداً مرتفع 🔵' },
                          { title: 'العلوم الفيزيائية', cur: '75%', trend: 'مستقر ومستمر 🟡' },
                          { title: 'البرمجة الحاسوبية', cur: '95%', trend: 'ممتاز وواعد 🟢' }
                        ].map((sub, idx) => (
                          <div key={idx} className="bg-slate-50 border p-3.5 rounded-2xl">
                            <strong className="text-[10px] text-gray-500 block">{sub.title}</strong>
                            <strong className="text-sm font-black text-slate-800 block mt-0.5">{sub.cur}</strong>
                            <span className="text-[9px] text-teal-700 font-bold block mt-0.5">{sub.trend}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Recommendations */}
                    <div className="bg-teal-50/40 border border-teal-150 rounded-2xl p-5 text-xs leading-relaxed space-y-2 text-right">
                      <strong className="font-extrabold text-teal-950 block">💡 توصيات التوجيه الأكاديمي الذكي المدعمة بنتايج البيانات:</strong>
                      <p className="text-gray-650">
                        التحليل البياني يوضح استقرار تحصيلك المذهل في <strong>لغة بايثون وعلم البلاغة</strong> بنسبة تفوق الـ 94%. بينما ننصح بالاطلاع على الفصول التكملية لدروس <strong>الديناميكا الحرارية بالفيزياء</strong> التي تفقد بعض القوة التراكمية الفعالة مؤخراً.
                      </p>
                    </div>

                    {/* Points Grid and Tier Level */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-bold text-teal-950 text-right mt-6">
                      <div className="bg-gray-50 border p-4 rounded-2xl">
                        <span className="text-gray-400 text-[10px] block font-semibold mb-0.5">الرصيد الافتتاحي</span>
                        <strong className="text-sm font-bold text-gray-700 font-mono">300 نقطة</strong>
                      </div>
                      <div className="bg-teal-50/50 border border-teal-100 p-4 rounded-2xl">
                        <span className="text-teal-600/80 text-[10px] block font-semibold mb-0.5 font-extrabold">نقاط حل الواجبات</span>
                        <strong className="text-sm font-bold text-teal-800 font-mono">+{results.hwPoints} نقطة</strong>
                        <span className="text-[9px] text-gray-400 block font-normal">📝 (100 نقطة/واجب)</span>
                      </div>
                      <div className="bg-indigo-50/50 border border-indigo-100 p-4 rounded-2xl">
                        <span className="text-indigo-600/80 text-[10px] block font-semibold mb-0.5 font-extrabold">نقاط قاعة الامتحانات</span>
                        <strong className="text-sm font-bold text-indigo-800 font-mono">+{results.examPoints} نقطة</strong>
                        <span className="text-[9px] text-gray-400 block font-normal">⏱ (30 نقطة × العلامة)</span>
                      </div>
                      <div className="bg-amber-50/50 border border-amber-100 p-4 rounded-2xl">
                        <span className="text-amber-600 text-[10px] block font-semibold mb-0.5 font-extrabold">مكافآت التفوق والامتياز</span>
                        <strong className="text-sm font-bold text-amber-850 font-mono">+{results.bonusPoints} نقطة</strong>
                        <span className="text-[9px] text-gray-400 block font-normal">👑 (مكافآت الدرجة الكاملة)</span>
                      </div>
                    </div>

                    {/* Progress to next tier visual */}
                    <div className="bg-gradient-to-r from-slate-50 to-teal-50/20 border p-5 rounded-2xl space-y-2.5 mt-4 text-right">
                      <div className="flex justify-between items-center text-xs">
                        <strong className="text-teal-950 font-extrabold flex items-center gap-1">
                          👑 المستوى الأكاديمي الحالي: 
                          <span className="text-teal-600 font-black">
                            {results.totalEarned >= 1500 ? 'عبقري النخبة الماسي 💎' : results.totalEarned >= 1000 ? 'المتفوق البلاتيني 🌟' : results.totalEarned >= 600 ? 'الفارس الذهبي ⚡' : 'المستكشف الفضي ⚔️'}
                          </span>
                        </strong>
                        <span className="font-bold text-gray-500 font-mono">التحصيل التراكمي: {results.totalEarned}/2000 نقطة</span>
                      </div>
                      <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-teal-600 to-emerald-500 rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(100, (results.totalEarned / 2000) * 100)}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-gray-400 block">تبقى لك {Math.max(0, 2000 - results.totalEarned)} من نقاط التحصيل المدرسي لبلوغ رتبة "الإمبراطور التعليمي الفائق".</span>
                    </div>

                    {/* Badges list */}
                    <strong className="font-extrabold text-teal-950 text-sm block border-b pb-2 pt-6 mt-6 text-right">🎖️ الشارات والميداليات الأكاديمية (الاستحقاق التلقائي):</strong>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                      {results.badgesList.map((badge) => (
                        <div 
                          key={badge.id} 
                          className={`p-5 rounded-2xl border flex items-start gap-4 transition-transform hover:scale-[1.01] text-right ${
                            badge.achieved 
                              ? `${badge.color} border-2`
                              : 'bg-gray-50/60 border-gray-150 text-gray-400 opacity-60'
                          }`}
                        >
                          <span className={`text-4xl block ${badge.achieved ? 'animate-bounce' : 'grayscale'}`}>{badge.emoji}</span>
                          <div className="space-y-1 w-full text-right">
                            <div className="flex items-center justify-between">
                              <span className={`px-1.5 py-0.5 rounded-full text-[8px] font-black ${badge.achieved ? 'bg-emerald-500 text-white' : 'bg-gray-200 text-gray-500'}`}>
                                {badge.achieved ? 'محققة' : 'مغلقة'}
                              </span>
                              <strong className={`text-xs font-bold leading-tight ${badge.achieved ? 'text-gray-900 font-black' : 'text-gray-400'}`}>
                                {badge.name}
                              </strong>
                            </div>
                            <span className="text-[10px] block leading-relaxed">{badge.desc}</span>
                            {!badge.achieved && (
                              <span className="text-[9px] text-amber-600 font-bold block mt-1">تتطلب: رصيد {badge.req} نقطة 🔒</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
                      {/* <p className="text-gray-650">
                        التحليل البياني يوضح استقرار تحصيلك المذهل في <strong>لغة بايثون وعلم البلاغة</strong> بنسبة تفوق الـ 94%. بينما ننصح بالاطلاع على الفصول التكملية لدروس <strong>الديناميكا الحرارية بالفيزياء</strong> التي تفقد بعض القوة التراكمية ال�                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">                      */}


              {/* 9. الواجبات TAB */}
              {activeTab === 'homework' && (
                <div className="space-y-6 text-right text-xs">
                  {hwSuccessMsg && (
                    <div className="bg-teal-50 border border-teal-200 text-teal-800 p-4 rounded-xl flex items-center justify-between text-sm font-semibold">
                      <button onClick={() => setHwSuccessMsg(false)} className="text-teal-600 hover:text-teal-800 text-lg">×</button>
                      <div className="flex items-center gap-2">
                        <span>تم تسجيل وتسليم ملف الواجب بنجاح! تم حفظ الحل بالمنصة ويجري التدقيق بمعرفة المدرس الموجه.</span>
                        <CheckCircle className="text-teal-600" size={18} />
                      </div>
                    </div>
                  )}

                  {!solvingHw ? (
                    <div className="space-y-4">
                      <h3 className="font-extrabold text-teal-955 text-base text-right">📋 التكاليف والواجبات المدرسية الملقاة بقسمك</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {homeworks.map(hw => {
                          const submission = hwSubmissions.find(hs => hs.homeworkId === hw.id);
                          return (
                            <div key={hw.id} className="bg-white border p-5 rounded-2xl flex flex-col justify-between shadow-sm hover:shadow-md transition">
                              <div>
                                <div className="flex justify-between items-center">
                                  <span className="bg-slate-100 border border-gray-150 text-gray-700 font-extrabold px-2.5 py-0.5 rounded-md text-[10px]">مقرر مادة علمية</span>
                                  {submission ? (
                                    <span className="bg-emerald-100 border border-emerald-250 text-emerald-800 font-bold px-2 py-0.5 rounded text-[10px]">✔ تم التسليم</span>
                                  ) : (
                                    <span className="bg-red-50 text-red-700 font-black px-2 py-0.5 rounded text-[10px] animate-pulse">معلق واجب للحل</span>
                                  )}
                                </div>
                                <h4 className="font-extrabold text-teal-950 mt-2 text-sm">{hw.title}</h4>
                                <p className="text-gray-500 mt-1 pl-1 line-clamp-2 leading-relaxed">{hw.instructions}</p>
                              </div>

                              <div className="border-t border-gray-100 pt-3.5 mt-4 flex items-center justify-between font-bold">
                                <span className="text-gray-400 text-[10px]">تاريخ التسليم الأقصى: {new Date(hw.dueDate).toLocaleDateString('ar-SA')}</span>
                                {!submission && (
                                  <button
                                    onClick={() => handleOpenHomeworkSolver(hw)}
                                    className="bg-teal-700 hover:bg-teal-800 text-white font-bold px-4 py-1.5 rounded-xl transition cursor-pointer"
                                  >
                                    البدء في الحل والرفع بالمنصة 📝
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    // Writing Homework Solver
                    <form onSubmit={handleSubmitHomework} className="bg-white p-6 rounded-3xl border border-gray-200 shadow-md space-y-4 max-w-2xl mx-auto text-right">
                      <div className="flex justify-between items-center border-b pb-2">
                        <div>
                          <h3 className="font-bold text-gray-955 text-sm">{solvingHw.title}</h3>
                          <span className="text-gray-400 text-xs block mt-0.5">اكتب نصوص الإجابة المطلوبة للتكليف بدقة عالية.</span>
                        </div>
                        <button type="button" onClick={() => setSolvingHw(null)} className="text-gray-400 hover:text-gray-655"><X size={18} /></button>
                      </div>

                      <div className="p-3.5 bg-gray-50 rounded-xl text-gray-600 leading-relaxed text-xs border text-right">
                        <strong>التعليمات والتوصيات للتسليم:</strong>
                        <p className="mt-1 leading-relaxed">{solvingHw.instructions}</p>
                      </div>

                      <div className="text-right">
                        <label className="block text-gray-750 font-semibold mb-1">إجابة التكليف ومساحة الرفع</label>
                        <textarea
                          rows={6}
                          required
                          value={hwContentInput}
                          onChange={e => setHwContentInput(e.target.value)}
                          placeholder="اكتب التكليف هنا بالتفصيل العلمي الدقيق..."
                          className="w-full bg-white border border-gray-300 rounded-xl p-3 text-xs focus:outline-teal-600 text-right font-medium"
                        />
                      </div>

                      <div className="flex justify-end gap-2 border-t pt-3">
                        <button
                          type="button"
                          onClick={() => setSolvingHw(null)}
                          className="bg-white border text-gray-500 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                        >
                          إلغاء الحل
                        </button>
                        <button
                          type="submit"
                          className="bg-teal-700 hover:bg-teal-855 text-white font-bold px-5 py-2.5 rounded-xl text-xs shadow-md cursor-pointer"
                        >
                          تسجيل وتأكيد تسليم الواجب
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {/* 10. الجلسات المباشرة TAB */}
              {activeTab === 'live-sessions' && (
                <div className="space-y-6 text-right">
                  <h3 className="font-extrabold text-teal-905 text-base flex items-center gap-1.5 justify-end">
                    📡 غرف البث المباشر والاجتماعات التفاعلية بالقسم
                  </h3>
                  
                  <div className="bg-red-50 border border-red-200 p-5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 animate-fade-in">
                    <div>
                      <span className="bg-red-50 border border-red-150 text-red-700 font-black text-[9px] px-2.5 py-0.5 rounded-md block w-fit mb-1 bg-red-100">بث مباشر تفاعلي الآن 🔴</span>
                      <strong className="text-sm font-bold text-gray-900 block">مراجعة البلاغة وعلم البيان مع أ. معين حلمي</strong>
                      <p className="text-gray-500 text-xs mt-0.5">انضم للنقاش المفتوح مع أستاذ المادة وزملائك لحل مسائل التشبيه الضمني والتمثيلي.</p>
                    </div>
                    <button
                      onClick={() => alert('تم إطلاق وتفعيل قاعة الزووم والسبورة التفاعلية لغرفة الطالب، جاري الاتصال بالبث الصوتي المباشر... 📡')}
                      className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl self-stretch md:self-auto text-center cursor-pointer"
                    >
                      الاتصال بالفيديو التفاعلي المباشر 📡
                    </button>
                  </div>
                </div>
              )}

              {/* 11. جدول الحصص TAB */}
              {activeTab === 'class-schedule' && (
                <div className="space-y-6 text-right">
                  <div className="flex justify-between items-center border-b pb-4 mb-4">
                    <h3 className="font-extrabold text-teal-950 text-base">🗃️ جدول الحصص والدروس الأسبوعي التفاعلي</h3>
                    <span className="bg-teal-50 border border-teal-150 text-teal-850 text-[10px] px-3 py-1 rounded-xl font-bold font-mono">
                      الفصل الأول - ثانوية عامة
                    </span>
                  </div>

                  <div className="overflow-x-auto bg-white border border-gray-150 rounded-2xl">
                    <table className="w-full text-right border-collapse text-xs">
                      <thead>
                        <tr className="bg-gray-50 border-b border-gray-100 text-gray-500 font-bold">
                          <th className="p-3.5">اليوم</th>
                          <th className="p-3.5">الحصة الأولى (08:00 ص)</th>
                          <th className="p-3.5">الحصة الثانية (09:45 ص)</th>
                          <th className="p-3.5">الحصة الثالثة (11:30 ص)</th>
                          <th className="p-3.5">الحصة الرابعة (01:15 م)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y font-semibold text-gray-800">
                        {[
                          { day: 'الأحد', h1: 'اللغة العربية', h2: 'الرياضيات الحديثة', h3: 'الراحة والصلاة', h4: 'العلوم الفيزيائية' },
                          { day: 'الإثنين', h1: 'اللغة الإنجليزية', h2: 'الرياضيات الحديثة', h3: 'البرمجة الحاسوبية', h4: 'الاجتماعيات' },
                          { day: 'الثلاثاء', h1: 'العلوم الفيزيائية', h2: 'اللغة العربية', h3: 'الراحة والصلاة', h4: 'البرمجة الحاسوبية' },
                          { day: 'الأربعاء', h1: 'التربية الإسلامية', h2: 'العلوم الفيزيائية', h3: 'اللغة الإنجليزية', h4: 'الرياضيات الحديثة' },
                          { day: 'الخميس', h1: 'النشاط الحر والتوجيه', h2: 'الاجتماعيات', h3: 'الراحة والمراجعة', h4: 'اللغة العربية الفصحى' }
                        ].map((row, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/50">
                            <td className="p-3.5 font-bold text-teal-950 bg-gray-50/50 pr-4">{row.day}</td>
                            <td className="p-3.5">{row.h1}</td>
                            <td className="p-3.5">{row.h2}</td>
                            <td className="p-3.5 text-gray-400 italic font-normal">{row.h3}</td>
                            <td className="p-3.5">{row.h4}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* 12. حضوري وغيابي TAB */}
              {activeTab === 'attendance' && (
                <div className="space-y-6 text-right">
                  <h3 className="font-extrabold text-teal-905 text-base">🗓 سجل الحضور والغياب للعام الحالي</h3>
                  
                  <div className="grid grid-cols-3 gap-4 text-xs font-bold text-teal-950">
                    <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl">
                      <span className="text-gray-400 text-[10px] block font-semibold mb-0.5">معدل الحضور الإجمالي</span>
                      <strong className="text-xl font-bold text-emerald-800">96.5%</strong>
                    </div>
                    <div className="bg-teal-50 border border-teal-100 p-4 rounded-xl">
                      <span className="text-gray-400 text-[10px] block font-semibold mb-0.5">عدد أيام الغياب</span>
                      <strong className="text-xl font-bold text-teal-800">0 غيابات</strong>
                    </div>
                    <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl">
                      <span className="text-gray-400 text-[10px] block font-semibold mb-0.5">التأخير المرصود اليومي</span>
                      <strong className="text-xl font-bold text-amber-800 font-mono">2 تأخير</strong>
                    </div>
                  </div>

                  <div className="bg-white border text-xs p-5 rounded-xl space-y-2">
                    <span className="font-bold block text-gray-800 border-b pb-1.5 pl-1 mb-2">سجل حركة الحضور اليومية بالفصل:</span>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-gray-650">
                        <span>الأحد 21 يونيو 2026</span>
                        <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded">حضور كامل في الموعد</span>
                      </div>
                      <div className="flex justify-between items-center text-gray-650">
                        <span>السبت 20 يونيو 2026</span>
                        <span className="text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded">تأخر مع عذر مقبول من الإدارة</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 13. ملاحظاتي TAB */}
              {activeTab === 'my-notes' && (
                <StudentNotes studentId={currentUser.id} />
              )}

              {/* 14. لوحة المتصدرين TAB */}
              {activeTab === 'leaderboard' && (
                <div className="space-y-6 text-right animate-fade-in">
                  <h3 className="font-extrabold text-teal-900 text-base">🏆 لوحة شرف المتميزين بالمنصة</h3>
                  <p className="text-gray-500 text-xs leading-relaxed">
                    تظهر هذه القائمة الأرقام والترتيب الدراسي لزملائك بموجب شارات الشرف ونقاط الإنجاز بطريقة <strong>مجهولة الاسم</strong> لضمان حماية خصوصية بقية الطلاب.
                  </p>

                  <div className="bg-white border text-xs border-gray-150 rounded-2xl overflow-hidden">
                    <div className="bg-teal-700 text-white p-4 font-bold flex justify-between pr-4 pl-4">
                      <span>الترتيب والمجموع</span>
                      <span>طالب المنصة المتميز</span>
                    </div>
                    <div className="divide-y text-xs font-semibold text-gray-700">
                      {[
                        { rank: '#1', name: 'طالب متفوق مجهول (أ. ع.)', points: '1420 نقطة', highlight: false },
                        { rank: '#2', name: 'طالب متفوق مجهول (م. ح.)', points: '1250 نقطة', highlight: false },
                        { rank: '#3', name: `${currentUser.name} (أنت يا بطل!)`, points: `${550 + examSubmissions.length * 120} نقطة`, highlight: true },
                        { rank: '#4', name: 'طالب متفوق مجهول (س. ف.)', points: '900 نقطة', highlight: false }
                      ].map((item, idx) => (
                        <div key={idx} className={`p-4 flex justify-between items-center ${item.highlight ? 'bg-amber-100/60 font-black text-amber-955 border-r-4 border-amber-500' : ''}`}>
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-gray-400">{item.rank}</span>
                            <span>{item.points}</span>
                          </div>
                          <span>{item.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* 15. تقييم الأقران TAB */}
              {activeTab === 'peer-review' && (
                <div className="space-y-6 text-right">
                  <h3 className="font-extrabold text-teal-900 text-base">🤝 معمل تقييم الأقران المعتمد لمشروعات الصف</h3>
                  <p className="text-gray-500 text-xs">تصفح وقيم عينات الواجبات المجهولة لزملائك الطلاب لإعطاء ملاحظات ومراجعات بناءة مفيدة.</p>

                  <div className="bg-slate-50 border border-gray-150 p-5 rounded-2xl space-y-3">
                    <span className="bg-teal-50 border border-teal-150 text-teal-905 text-[9px] font-bold px-2 py-0.5 rounded-md w-fit block">واجب رقم 1: لغة Python - مبرمج واعد مجهول</span>
                    <strong className="text-xs text-teal-950 block">محتوى إجابة الزميل المطروحة:</strong>
                    <pre className="bg-white p-3 border rounded-xl text-[10px] font-mono text-left leading-relaxed text-gray-800">
                      {`def check_even_odd(n):
    if n % 2 == 0:
        return "Even / زوجي"
    return "Odd / فردي"`}
                    </pre>

                    <div className="pt-3 space-y-2.5">
                      <label className="block text-[11px] font-bold text-gray-700">قيم هذا الكود (من 5 نجوم):</label>
                      <div className="flex gap-1.5">
                        {[1, 2, 3, 4, 5].map(st => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => alert(`مبارك! قمت بوضع تقييم الأقران ${st} نجوم بنجاح!`)}
                            className="bg-white hover:bg-amber-50 border border-gray-200 p-1.5 rounded-lg cursor-pointer transition text-amber-500 text-xs font-bold shadow-sm"
                          >
                            ⭐ {st}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 16. تقييم الأساتذة TAB */}
              {activeTab === 'rating-teachers' && (
                <div className="space-y-6 text-right">
                  <h3 className="font-extrabold text-teal-900 text-base">⭐ تقييم الأساتذة والمدرسين الأكاديميين بالفصل الدراسي</h3>
                  <p className="text-gray-500 text-xs">شارك برأيك الأكاديمي السري والمستقل لتحسين جودة التعليم بالمنصة التعليمية للعام الجاري.</p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      { name: 'أ. عماد الدين رشيد', subject: 'البرمجة الحاسوبية' },
                      { name: 'أ. معين حلمي', subject: 'اللغة العربية' }
                    ].map((tr, idx) => (
                      <div key={idx} className="bg-white border p-5 rounded-2xl space-y-3 shadow-sm">
                        <div>
                          <strong className="text-gray-900 block text-sm font-bold">{tr.name}</strong>
                          <span className="text-gray-400 text-[10px] mt-0.5 block">{tr.subject}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map(starIdx => (
                            <button
                              key={starIdx}
                              onClick={() => alert(`تم تحديد تقييم ${starIdx} للـ الأستاذ ${tr.name} بنجاح. خيارات تفاعلية للتحسين!`)}
                              className="text-amber-550 hover:scale-110 transition cursor-pointer text-xs p-1"
                            >
                              ⭐ {starIdx}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 17. المتجر والمكافآت TAB */}
              {activeTab === 'points-store' && (
                <PointsStore studentId={currentUser.id} examSubmissions={examSubmissions} hwSubmissions={hwSubmissions} />
              )}

              {activeTab === 'wallet' && (
                <div className="space-y-6 text-right">
                  <h3 className="font-extrabold text-teal-900 text-base flex items-center gap-2 justify-end">💼 المحفظة الإلكترونية للطالب</h3>
                  <ElectronicWallet studentId={currentUser.id} studentName={currentUser.name} />
                </div>
              )}

              {/* 18. الدعم الفني والبطاقات TAB */}
              {activeTab === 'tech-support' && (
                <SupportPanel />
              )}

              {/* 19. المكتبة والمساعد الرقمي TAB  */}
              {activeTab === 'library-and-ai' && (
                <div className="space-y-6 text-right">
                  {!isSubscribed ? (
                    <div className="bg-slate-900 border-2 border-amber-500/50 p-8 rounded-3xl text-center space-y-6 max-w-xl mx-auto shadow-xl text-white">
                      <div className="w-16 h-16 bg-amber-500/10 text-amber-500 rounded-full flex items-center justify-center mx-auto text-2xl font-bold border border-amber-500/20">
                        🔒
                      </div>
                      <div className="space-y-2">
                        <h3 className="font-extrabold text-amber-400 text-lg animate-fade-in">الباب التفاعلي للتوأم ومكتبة الكتب مقفل</h3>
                        <p className="text-slate-300 text-xs leading-relaxed max-w-md mx-auto">
                          تتطلب المكتبة الرقمية المتقدمة واستدعاء إجابات التوائم الأكاديمية (Gemini AI Coach) اشتراكاً ثنائياً فعالاً في ميزات المدرسة الفائقة الباقة الرائدة.
                        </p>
                      </div>

                      <div className="bg-slate-800 border p-4 rounded-xl text-[11px] text-teal-400 leading-normal border-slate-705">
                        <strong>🎁 للتجريب مجاناً بميزة المطور:</strong> يمكنك تنشيط ميزة الاشتراك عبر زر تفعيل الباقة الفائقة بالأعلى، أو الضغط على زر الترقية والتفعيل المباشر الآن!
                      </div>

                      <button
                        onClick={toggleSubscription}
                        className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs py-3 rounded-xl transition duration-150 shadow-lg shadow-amber-500/10 cursor-pointer"
                      >
                        ⚡ تفعيل باقة الاشتراك الفوري التجريبي الآن
                      </button>
                    </div>
                  ) : (
                    // IF SUBSCRIBED: Renders digital books + the interactive voice/image expert AI teacher dropdown we previously built!
                    <div className="space-y-6 animate-fade-in">
                      <div className="bg-gradient-to-r from-teal-800 to-emerald-900 text-white rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div className="space-y-1">
                          <span className="bg-amber-500 text-slate-950 text-[9px] font-black px-2 py-0.5 rounded-md block w-fit">الباقة المدرسية النشطة 👑</span>
                          <h4 className="font-bold text-sm">مكتبة التوأم الرقمي بالذكاء الاصطناعي (Gemini)</h4>
                          <p className="text-[11px] text-teal-100">استدعاء وشرح فوري لجميع محتويات الكتب والمناهج المدرسية الرسمية.</p>
                        </div>
                      </div>

                      {/* Interactive Textbook Selector tool we upgraded previously */}
                      <div className="bg-white border rounded-2xl p-5 space-y-4">
                        <h4 className="font-extrabold text-xs text-teal-950 border-b pb-2">📖 قارئ مناهج المادتك والكتب المرفوعة</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-gray-500 font-bold mb-1.5 text-[10px]">قائمة المواد العلمية المدعومة ومساقاتها:</label>
                            <select
                              value={aiSelectedSubject}
                              onChange={e => setAiSelectedSubject(e.target.value)}
                              className="w-full bg-slate-50 border border-emerald-300 rounded-xl px-3 py-2.5 text-xs text-gray-850 font-bold focus:outline-emerald-600 cursor-pointer shadow-sm animate-fade-in"
                            >
                              {subjects.map(sub => (
                                <option key={sub.id} value={sub.name}>{sub.name}</option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* Interactive Reader preview */}
                        <TextbookReader subjectName={aiSelectedSubject} />
                      </div>

                      {/* UPGRADED AI CHAT: fully functional with correct cache headers & units selection */}
                      <div className="bg-white border border-gray-150 rounded-2xl p-5 space-y-4">
                        <h4 className="font-extrabold text-xs text-teal-950 flex items-center justify-between border-b pb-2">
                          <span>🤖 ناقش التوأم الرقمي للمادة فصلاً فصلاً:</span>
                          <span className="bg-teal-55 text-teal-800 text-[9px] px-2 py-0.5 rounded-md font-bold">بواسطة Gemini AI</span>
                        </h4>

                        {/* Dropdown selectors for Unit and Lesson */}
                        {(() => {
                          const activeSubObj = subjects.find(s => s.name === aiSelectedSubject);
                          const syllabus = getSyllabusStructure(aiSelectedSubject, activeSubObj?.textbookContent);
                          const currentUnitObj = syllabus.find(u => u.name === aiSelectedUnit) || syllabus[0];

                          return (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50/70 p-4 rounded-xl border">
                              {syllabus.length > 0 && (
                                <div>
                                  <label className="block text-teal-905 font-bold mb-1 text-[10px]">الوحدة التعليمية المستهدفة:</label>
                                  <select
                                    value={aiSelectedUnit}
                                    onChange={e => handleUnitChange(e.target.value)}
                                    className="w-full bg-white border border-emerald-300 rounded-xl px-3 py-2 text-xs text-gray-800 font-bold focus:outline-emerald-600 cursor-pointer"
                                  >
                                    {syllabus.map((unit, uIdx) => (
                                      <option key={uIdx} value={unit.name}>{unit.name}</option>
                                    ))}
                                  </select>
                                </div>
                              )}

                              {currentUnitObj && currentUnitObj.lessons.length > 0 && (
                                <div>
                                  <label className="block text-teal-905 font-bold mb-1 text-[10px]">الدرس العلمي المحدد:</label>
                                  <select
                                    value={aiSelectedLesson}
                                    onChange={e => setAiSelectedLesson(e.target.value)}
                                    className="w-full bg-white border border-emerald-300 rounded-xl px-3 py-2 text-xs text-gray-800 font-bold focus:outline-emerald-600 cursor-pointer"
                                  >
                                    {currentUnitObj.lessons.map((lesson, lIdx) => (
                                      <option key={lIdx} value={lesson}>{lesson}</option>
                                    ))}
                                  </select>
                                </div>
                              )}
                            </div>
                          );
                        })()}

                        {/* Chats Window */}
                        <div className="border border-gray-150 rounded-xl p-4 bg-gray-50/50 max-h-[300px] overflow-y-auto space-y-3">
                          {aiHistory.length === 0 ? (
                            <div className="text-center py-10 text-gray-405 text-xs">
                              أهلاً بك في التوأم المعلم الذكي المساعد. اختر الدرس العلمي بالمنهج، ثم أرسل سؤالك أو ارفع صورة لمسألتك الصعبة وسأجيبك فوراً بكل وضوح وتأسيس مرن!
                            </div>
                          ) : (
                            aiHistory.map((hMsg, hIdx) => {
                              const isUser = hMsg.role === 'user';
                              return (
                                <div key={hIdx} className={`flex ${isUser ? 'justify-start' : 'justify-end'}`}>
                                  <div className={`p-3.5 rounded-xl max-w-lg text-[11px] leading-relaxed scale-98 shadow-sm ${isUser ? 'bg-emerald-700 text-white rounded-tr-none' : 'bg-white border text-gray-800 rounded-tl-none'}`}>
                                    <strong className="block text-[9px] mb-1 opacity-85">
                                      {isUser ? 'استفساري الشخصي' : 'المعلم الذكي المساعد'}
                                    </strong>
                                    <p className="whitespace-pre-line">{hMsg.text}</p>
                                    {hMsg.image && (
                                      <img src={hMsg.image} alt="الملحق" className="max-w-[70px] rounded-lg mt-2 border" referrerPolicy="no-referrer" />
                                    )}
                                  </div>
                                </div>
                              );
                            })
                          )}
                          {aiTeacherLoading && (
                            <div className="flex justify-end pr-2 animate-pulse">
                              <span className="text-[10px] text-gray-400 italic">التوأم الأكاديمي يتصفح الكتاب المدرسي المستهدف ويصيغ الجواب العلمي للدقة... 🤖</span>
                            </div>
                          )}
                        </div>

                        {/* Form controls for files, voice and send */}
                        <form onSubmit={handleAskSmartTeacher} className="flex gap-2 items-center bg-gray-50 border p-2.5 rounded-xl">
                          <label className="p-2 bg-white hover:bg-emerald-50 border border-gray-200 text-gray-500 hover:text-emerald-700 rounded-xl cursor-pointer flex items-center justify-center transition">
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleImageUploadClick}
                              className="hidden"
                            />
                            <ImageIcon size={15} />
                          </label>

                          <VoiceInputButton 
                            onTranscript={(voiceText) => setAiInputText((prev) => (prev ? prev + ' ' : '') + voiceText)} 
                          />

                          <input
                            type="text"
                            required={!aiAttachedImage}
                            value={aiInputText}
                            onChange={e => setAiInputText(e.target.value)}
                            placeholder={aiAttachedImage ? "صورة مرافقة جاهزة للتحليل بالتكليف..." : "اكتب سؤالك فصلياً..."}
                            className="flex-1 bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs focus:outline-teal-600 text-right font-medium"
                          />

                          <button
                            type="submit"
                            disabled={aiTeacherLoading || (!aiInputText.trim() && !aiAttachedImage)}
                            className="bg-teal-700 hover:bg-teal-850 disabled:opacity-40 text-white p-2.5 rounded-xl flex items-center justify-center cursor-pointer transition shadow"
                          >
                            <Send size={13} />
                          </button>
                        </form>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 20. الرسائل TAB */}
              {activeTab === 'messages' && (
                <StudentMessages studentId={currentUser.id} studentName={currentUser.name} />
              )}

              {/* 21. ملفي الشخصي TAB */}
              {activeTab === 'my-profile' && (
                <div className="bg-white rounded-3xl p-5 text-right space-y-6">
                  <h3 className="font-extrabold text-teal-900 text-base">👤 ملف الطالب الشخصي ومسارات التسجيل</h3>
                  
                  <div className="bg-gray-50 border p-5 rounded-2xl flex flex-col sm:flex-row items-center gap-5 justify-between">
                    <div className="flex items-center gap-4 text-right">
                      <div className="w-14 h-14 bg-teal-700 text-white font-extrabold flex items-center justify-center rounded-3xl text-lg shadow">
                        {currentUser.name.charAt(0)}
                      </div>
                      <div>
                        <strong className="text-sm font-bold block text-gray-955">{currentUser.name}</strong>
                        <span className="text-[10px] text-gray-400 mt-0.5 block font-mono">الرقم المرجعي: #{currentUser.id}</span>
                      </div>
                    </div>

                    <div className="bg-white border px-4 py-2 rounded-xl text-xs font-semibold text-gray-700">
                      الدراسة الحالية: <span className="font-bold text-teal-700">{currentUser.gradeLevel || 'الصف الأول الثانوي'}</span>
                    </div>
                  </div>

                  {/* Settings details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold text-gray-750">
                    <div className="bg-white border p-4 rounded-xl">
                      <span className="text-gray-400 text-[10px] block font-bold">المرحلة التعليمية المسجلة:</span>
                      <strong className="text-gray-955 font-bold block mt-1">{currentUser.educationalStage || 'ثانوية عامة'}</strong>
                    </div>
                    
                    <div className="bg-white border p-4 rounded-xl">
                      <span className="text-gray-400 text-[10px] block font-bold">المسار الأكاديمي والمهني:</span>
                      <strong className="text-gray-955 font-bold block mt-1">مسار الحاسب والهندسة المشترك</strong>
                    </div>

                    <div className="bg-white border p-4 rounded-xl col-span-1 md:col-span-2">
                      <span className="text-gray-400 text-[10px] block font-bold font-mono">البريد المدرسي المعتمد بالخادم:</span>
                      <strong className="text-teal-950 font-black block mt-1 font-mono">{currentUser.email}</strong>
                    </div>
                  </div>
                </div>
              )}

              </motion.div>
            </AnimatePresence>
          </div>

        </div>
      )}

      {/* Video Modal Player */}
      {activeVideoUrl && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 animate-fade-in animate-duration-100">
          <div className="bg-white overflow-hidden rounded-3xl max-w-2xl w-full p-4 space-y-4 shadow-2xl text-right">
            <div className="flex justify-between items-center text-xs">
              <strong className="font-bold text-gray-800">قاعة الفيديوهات والمحاضرات الرقمية 🎥</strong>
              <button 
                onClick={() => setActiveVideoUrl(null)}
                className="text-gray-400 hover:text-gray-650 bg-gray-50 p-1.5 rounded-full cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            
            {/* HTML5 Player mockup or video embed */}
            <div className="aspect-video bg-black rounded-xl overflow-hidden relative flex items-center justify-center">
              <span className="text-white text-xs text-center p-6 bg-white/10 border border-white/20 rounded-xl leading-relaxed">
                [محاضرة حية] جاري تشغيل المحتوى العلمي من مسار الفيديو: <br />
                <code className="text-teal-300 font-mono text-[9px] mt-2 block">{activeVideoUrl}</code>
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  function examSuccessMsg() {
    if (examCompleted && examScoreResult) {
      return (
        <div className="bg-white p-6 rounded-3xl border border-emerald-205 shadow-xl text-center space-y-4 max-w-md mx-auto">
          <CheckCircle className="text-emerald-600 mx-auto animate-bounce" size={48} />
          <h3 className="font-extrabold text-gray-900 text-base">تم تسليم الاختبار الدوري بنجاح!</h3>
          <p className="text-gray-600 text-xs leading-relaxed font-bold">لقد قمت بإتمام حل أسئلة الامتحان الدوري وتم قيده وتسليمه على خادمنا بنجاح في {new Date(examScoreResult.submittedAt).toLocaleTimeString('ar-SA')}.</p>
          
          <div className="bg-teal-50 border border-teal-100 p-4 rounded-xl">
            <span className="text-gray-400 text-xs block">التصحيح التوليدي الفوري للدرجة:</span>
            <strong className="text-2xl font-black text-teal-800">{examScoreResult.score} / {examScoreResult.maxScore}</strong>
          </div>

          <button
            onClick={() => {
              setExamCompleted(false);
              setExamScoreResult(null);
              fetchData();
              setActiveTab('dashboard');
            }}
            className="w-full bg-teal-700 hover:bg-teal-850 text-white font-bold text-xs py-2 rounded-xl cursor-pointer"
          >
            العودة للرئيسية ومتابعة الشارات
          </button>
        </div>
      );
    }
    return null;
  }

  function formatTimeRemaining() {
    const mins = Math.floor(examTimeRemaining / 60);
    const secs = examTimeRemaining % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
}
