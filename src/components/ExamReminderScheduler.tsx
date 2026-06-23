/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  BellRing, 
  Clock, 
  Calendar, 
  AlertCircle, 
  CheckCircle, 
  Play, 
  X, 
  Plus, 
  Volume2, 
  Trash, 
  Sparkles, 
  Check, 
  ArrowRight,
  Flame
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Exam, Subject, UserProfile } from '../types';

interface ExamReminder {
  id: string;
  examId: string | 'custom';
  examTitle: string;
  examSubject: string;
  examDate: string; // YYYY-MM-DD
  examTime: string; // HH:MM (24-hour)
  leadTimeMinutes: number; // e.g. 10, 60 (1 hr), 1440 (1 day), 0 (at time)
  isActive: boolean;
  isTriggered: boolean;
  alertType: 'chime' | 'speech' | 'both';
  customHint?: string;
  createdAt: string;
}

interface ExamReminderSchedulerProps {
  currentUser: UserProfile;
  exams: Exam[];
  subjects: Subject[];
  onSetTab?: (tab: string) => void;
}

export function ExamReminderScheduler({ currentUser, exams, subjects, onSetTab }: ExamReminderSchedulerProps) {
  // Reminders state loaded from localStorage
  const [reminders, setReminders] = useState<ExamReminder[]>(() => {
    const saved = localStorage.getItem(`edu_exam_reminders_${currentUser.id}`);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse reminders from localStorage', e);
      }
    }
    
    // Default system seed reminders matching the official calendar
    return [
      {
        id: 'seed-1',
        examId: 'arabic-1',
        examTitle: 'امتحان اللغة العربية الفني الأول',
        examSubject: 'اللغة العربية',
        examDate: '2026-06-25',
        examTime: '09:00',
        leadTimeMinutes: 60, // 1 hour before
        isActive: true,
        isTriggered: false,
        alertType: 'both',
        customHint: 'تأكد من مراجعة قصائد البلاغة والتشبيه والاستعارة المكنية خصوصاً.',
        createdAt: new Date().toISOString()
      },
      {
        id: 'seed-2',
        examId: 'python-1',
        examTitle: 'كويز مهارات البرمجة بالـ Python',
        examSubject: 'البرمجة الحاسوبية',
        examDate: '2026-06-29',
        examTime: '11:00',
        leadTimeMinutes: 1440, // 1 day before
        isActive: true,
        isTriggered: false,
        alertType: 'both',
        customHint: 'مراجعة المجموعات والقوائم وبنى التكرار والشرط البرمجية.',
        createdAt: new Date().toISOString()
      },
      {
        id: 'seed-3',
        examId: 'physics-2',
        examTitle: 'اختبار الفيزياء والميكانيكا الدوري الثاني',
        examSubject: 'العلوم الفيزيائية',
        examDate: '2026-07-02',
        examTime: '08:00',
        leadTimeMinutes: 180, // 3 hours before
        isActive: true,
        isTriggered: false,
        alertType: 'both',
        customHint: 'التركيز على ديناميكا نيوتن، وحساب شد الحبال، وصيغ حفظ الميكانيكا.',
        createdAt: new Date().toISOString()
      }
    ];
  });

  // Modal alert state for triggered alarms
  const [activeAlert, setActiveAlert] = useState<ExamReminder | null>(null);

  // Form states to create custom alerts
  const [formExamTitle, setFormExamTitle] = useState('');
  const [formExamSubject, setFormExamSubject] = useState('');
  const [formExamDate, setFormExamDate] = useState('');
  const [formExamTime, setFormExamTime] = useState('');
  const [formLeadTime, setFormLeadTime] = useState(60); // default 60 minutes
  const [formAlertType, setFormAlertType] = useState<'chime' | 'speech' | 'both'>('both');
  const [formCustomHint, setFormCustomHint] = useState('');
  const [formMessageDetail, setFormMessageDetail] = useState<string | null>(null);

  // Ref to prevent double voice chimes if triggering simultaneously
  const triggeredIdsRef = useRef<Set<string>>(new Set());

  // Save reminders on state change
  useEffect(() => {
    localStorage.setItem(`edu_exam_reminders_${currentUser.id}`, JSON.stringify(reminders));
  }, [reminders, currentUser.id]);

  // Synthesize a beautiful digital warning sound
  const playSynthesizedChime = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      
      const ctx = new AudioCtx();
      
      // Tone 1
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      gain1.gain.setValueAtTime(0.2, ctx.currentTime);
      gain1.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
      
      // Tone 2 with slight delay
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(659.25, ctx.currentTime + 0.15); // E5
      gain2.gain.setValueAtTime(0.2, ctx.currentTime + 0.15);
      gain2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.55);

      // Tone 3
      const osc3 = ctx.createOscillator();
      const gain3 = ctx.createGain();
      osc3.connect(gain3);
      gain3.connect(ctx.destination);
      osc3.type = 'sine';
      osc3.frequency.setValueAtTime(783.99, ctx.currentTime + 0.3); // G5
      gain3.gain.setValueAtTime(0.2, ctx.currentTime + 0.3);
      gain3.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.82);

      osc1.start();
      osc1.stop(ctx.currentTime + 0.5);
      
      osc2.start(ctx.currentTime + 0.15);
      osc2.stop(ctx.currentTime + 0.6);

      osc3.start(ctx.currentTime + 0.3);
      osc3.stop(ctx.currentTime + 0.9);
    } catch (e) {
      console.warn('Web Audio Playback blocked or failed:', e);
    }
  };

  // Convert warning text to spoken audio using Arabic speech synthesis
  const speakArabicReminder = (examTitle: string) => {
    if ('speechSynthesis' in window) {
      const msg = new SpeechSynthesisUtterance();
      msg.text = `انتبه يا بطل، حان وقت التذكير بالاستعداد لاختبار: ${examTitle}. يرجى الشروع في المذاكرة وتحقيق التميز.`;
      msg.lang = 'ar-SA';
      msg.volume = 1;
      msg.rate = 0.9;
      window.speechSynthesis.speak(msg);
    }
  };

  // Run alert trigger checks every second based on local time
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      
      reminders.forEach((rem) => {
        if (!rem.isActive || rem.isTriggered) return;

        // Parse exam date time
        const [year, month, day] = rem.examDate.split('-').map(Number);
        const [hour, min] = rem.examTime.split(':').map(Number);
        
        const examDateTime = new Date(year, month - 1, day, hour, min);
        // Calculate target alarm trigger time
        const alertTriggerTime = new Date(examDateTime.getTime() - rem.leadTimeMinutes * 60 * 1005);

        if (now.getTime() >= alertTriggerTime.getTime()) {
          // Double guard
          if (triggeredIdsRef.current.has(rem.id)) return;
          triggeredIdsRef.current.add(rem.id);

          // Trigger Alert
          setReminders(prev => prev.map(r => r.id === rem.id ? { ...r, isTriggered: true } : r));
          
          // Play Alert Chime & Sound
          if (rem.alertType === 'chime' || rem.alertType === 'both') {
            playSynthesizedChime();
          }
          if (rem.alertType === 'speech' || rem.alertType === 'both') {
            speakArabicReminder(rem.examTitle);
          }
          
          setActiveAlert(rem);
        }
      });
    }, 2500);

    return () => clearInterval(interval);
  }, [reminders]);

  // Handle adding exam reminder form
  const handleAddNewReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formExamTitle.trim() || !formExamDate || !formExamTime) {
      setFormMessageDetail('الرجاء تعبئة بيانات الاختبار كاملة من عنوان وتاريخ وتوقيت.');
      return;
    }

    const newRem: ExamReminder = {
      id: 'custom-' + Math.random().toString(36).substring(2, 9),
      examId: 'custom',
      examTitle: formExamTitle,
      examSubject: formExamSubject || 'مادة عامة',
      examDate: formExamDate,
      examTime: formExamTime,
      leadTimeMinutes: formLeadTime,
      isActive: true,
      isTriggered: false,
      alertType: formAlertType,
      customHint: formCustomHint.trim() || undefined,
      createdAt: new Date().toISOString()
    };

    setReminders(prev => [newRem, ...prev]);
    setFormExamTitle('');
    setFormExamSubject('');
    setFormExamDate('');
    setFormExamTime('');
    setFormCustomHint('');
    setFormMessageDetail(null);

    // Quick notification
    playSynthesizedChime();
  };

  // Quick setup reminder directly linked to existing courses/exams
  const handleAddFromExistingExam = (vExam: Exam, vSubject?: string) => {
    const todayStr = new Date();
    // Preseed the date 3 days in the future for simulation
    todayStr.setDate(todayStr.getDate() + 3);
    const dateFormatted = todayStr.toISOString().split('T')[0];

    const newRem: ExamReminder = {
      id: 'exam-link-' + vExam.id,
      examId: vExam.id,
      examTitle: vExam.title,
      examSubject: vSubject || 'مادة عامة',
      examDate: dateFormatted,
      examTime: '10:00',
      leadTimeMinutes: 60,
      isActive: true,
      isTriggered: false,
      alertType: 'both',
      customHint: 'لاختبار محاكي المعلم المتاح باللوحة مباشرة.',
      createdAt: new Date().toISOString()
    };

    // Prevent duplicate entries for same exam
    if (reminders.some(r => r.examId === vExam.id)) {
      alert('هذا الاختبار مجدول مسبقاً في مفكرة التذكيرات.');
      return;
    }

    setReminders(prev => [newRem, ...prev]);
    playSynthesizedChime();
  };

  // Delete reminder
  const handleDeleteReminder = (idStr: string) => {
    setReminders(prev => prev.filter(r => r.id !== idStr));
    triggeredIdsRef.current.delete(idStr);
  };

  // Toggle Reminder state (Active / Inactive)
  const handleToggleActive = (idStr: string) => {
    setReminders(prev => 
      prev.map(r => r.id === idStr ? { ...r, isActive: !r.isActive, isTriggered: false } : r)
    );
  };

  // Simulate Trigger immediately for testing
  const handleSimulateTrigger = (rem: ExamReminder) => {
    playSynthesizedChime();
    speakArabicReminder(rem.examTitle);
    setActiveAlert(rem);
  };

  // Find the absolute nearest upcoming reminder and calculate time remaining
  const getNearestReminder = () => {
    const activeUpcoming = reminders.filter(r => r.isActive && !r.isTriggered);
    if (activeUpcoming.length === 0) return null;

    let nearest: { rem: ExamReminder; triggerTime: Date; msRemaining: number } | null = null;

    activeUpcoming.forEach(r => {
      const [year, month, day] = r.examDate.split('-').map(Number);
      const [hour, min] = r.examTime.split(':').map(Number);
      const examDateTime = new Date(year, month - 1, day, hour, min);
      const triggerTime = new Date(examDateTime.getTime() - r.leadTimeMinutes * 60 * 1000);
      const diff = triggerTime.getTime() - Date.now();

      if (diff > 0) {
        if (!nearest || diff < nearest.msRemaining) {
          nearest = { rem: r, triggerTime, msRemaining: diff };
        }
      }
    });

    return nearest;
  };

  const nearestObj = getNearestReminder();

  // Helper function to render human readable countdown text in Arabic
  const renderReadableDiff = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) {
      return `${days} يوم و ${hours % 24} ساعة`;
    }
    if (hours > 0) {
      return `${hours} ساعة و ${minutes % 60} دقيقة`;
    }
    if (minutes > 0) {
      return `${minutes} دقيقة و ${seconds % 60} ثانية`;
    }
    return `${seconds} ثانية دقيقة`;
  };

  // Format date helper
  const renderArabicDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('ar-SA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  return (
    <div id="exam-reminder-scheduler" className="space-y-6 text-right font-sans" dir="rtl">
      
      {/* 🚨 Dynamic System Alert Ticker Banner */}
      <AnimatePresence>
        {nearestObj && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-indigo-50 border border-indigo-150 p-4 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs shadow-sm"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600/10 text-indigo-700 rounded-xl flex items-center justify-center animate-pulse">
                <BellRing size={20} className="text-indigo-700" />
              </div>
              <div>
                <span className="text-[10px] text-indigo-500 font-bold block">🚨 التذكير المبرمج الأقرب اقتراباً:</span>
                <strong className="text-gray-900 font-extrabold text-sm block">
                  {nearestObj.rem.examTitle} ({nearestObj.rem.examSubject})
                </strong>
                <p className="text-gray-500 text-[10px] mt-0.5">
                  موعد التنبيه: {nearestObj.rem.examTime} {renderArabicDate(nearestObj.rem.examDate)} (قبل الاختبار بـ {nearestObj.rem.leadTimeMinutes} دقيقة)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 self-stretch md:self-auto justify-between border-t md:border-t-0 pt-2.5 md:pt-0">
              <div className="text-right">
                <span className="text-indigo-600 font-extrabold text-[11px] block text-left">متبقي على إطلاق التنبيه:</span>
                <strong className="font-mono text-indigo-900 font-black text-xs block">{renderReadableDiff(nearestObj.msRemaining)}</strong>
              </div>
              <button
                onClick={() => handleSimulateTrigger(nearestObj.rem)}
                className="bg-indigo-600 hover:bg-indigo-750 text-white font-black text-[10px] px-3.5 py-2 rounded-lg cursor-pointer transition flex items-center gap-1"
                title="قم باختبار جرس التنبيه وتجربة الصوت بشكل حي وفوري الآن"
              >
                <Play size={11} /> تجربة محاكاة التنبيه 🔔
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-6">
        
        {/* Right side: Scheduled reminders list */}
        <div className="space-y-4">
          <div className="flex justify-between items-center border-b pb-2">
            <div>
              <h3 className="font-extrabold text-teal-900 text-base flex items-center gap-2">
                📅 مفكرة ومؤشرات تنبيه الاستعداد للاختبارات
              </h3>
              <p className="text-gray-500 text-[11px]">جدولة التنبيهات مع ميزات ذكية للمحاكاة الصوتية والخطط الدراسية.</p>
            </div>
            <span className="bg-teal-55 text-teal-800 text-[10px] font-black px-3 py-1 rounded-full border border-teal-100">
              {reminders.length} تنبيهات مسجلة
            </span>
          </div>

          {reminders.length === 0 ? (
            <div className="bg-white border text-center p-12 text-gray-400 text-xs rounded-2xl">
              لا توجد حالياً أي تنبيهات اختبارات مجدولة لدراستك. استخدم النموذج الجانبي لإضافة أحد التنبيهات فوراً.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reminders.map((rem) => {
                const isCustom = rem.examId === 'custom';
                return (
                  <div 
                    key={rem.id} 
                    className={`bg-white border rounded-2xl p-4.5 space-y-3.5 shadow-sm hover:shadow-md transition flex flex-col justify-between ${
                      !rem.isActive ? 'opacity-60 bg-gray-50/50' : 'border-gray-200'
                    }`}
                  >
                    <div>
                      {/* Badge / Status row */}
                      <div className="flex justify-between items-center">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-black ${
                          isCustom ? 'bg-amber-100/70 text-amber-800' : 'bg-teal-50 text-teal-800 border border-teal-150'
                        }`}>
                          {isCustom ? '⭐ تنبيه مخصص' : '📚 اختبار منهجي'}
                        </span>
                        
                        <div className="flex items-center gap-1.5">
                          {rem.isTriggered && (
                            <span className="bg-rose-50 border border-rose-150 text-rose-700 text-[9px] px-2 py-0.5 rounded font-black blink">
                              🔴 تم التذكير
                            </span>
                          )}
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input 
                              type="checkbox" 
                              checked={rem.isActive} 
                              onChange={() => handleToggleActive(rem.id)}
                              className="sr-only peer"
                            />
                            <div className="w-7 h-4 bg-gray-250 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-teal-600"></div>
                            <span className="mr-1.5 text-[10px] text-gray-500 font-bold">{rem.isActive ? 'نشط' : 'معطل'}</span>
                          </label>
                        </div>
                      </div>

                      {/* Header title */}
                      <h4 className="font-extrabold text-teal-950 mt-2 text-sm leading-snug">{rem.examTitle}</h4>
                      <span className="text-gray-400 text-[10px] font-bold block mt-0.5">المادة: {rem.examSubject}</span>
                      
                      {/* Schedule info */}
                      <div className="grid grid-cols-2 gap-2 mt-3 bg-gray-50 p-2.5 rounded-xl border border-gray-150">
                        <div>
                          <span className="text-[9px] text-gray-400 block font-bold">تاريخ الاختبار:</span>
                          <strong className="text-[11px] text-gray-900 font-mono block mt-0.5">{rem.examDate}</strong>
                        </div>
                        <div>
                          <span className="text-[9px] text-gray-400 block font-bold">زمن البداية:</span>
                          <strong className="text-[11px] text-gray-900 font-mono block mt-0.5">{rem.examTime}</strong>
                        </div>
                      </div>

                      <div className="mt-2.5 text-[10px] text-gray-500 flex items-center gap-1.5">
                        <Clock size={12} className="text-teal-600" />
                        <span>موعد التنبيه القائل: <strong>قبل الموعد بـ {rem.leadTimeMinutes} دقيقة</strong></span>
                      </div>

                      {rem.customHint && (
                        <p className="mt-2.5 bg-indigo-50/50 text-indigo-900 p-2.5 rounded-xl text-[10px] leading-relaxed border border-indigo-100">
                          💡 <strong>توجيه دراسي:</strong> {rem.customHint}
                        </p>
                      )}
                    </div>

                    {/* Footer Controls */}
                    <div className="border-t pt-3 mt-1 flex items-center justify-between gap-2.5">
                      <button
                        onClick={() => handleSimulateTrigger(rem)}
                        className="bg-teal-50 hover:bg-teal-100 text-teal-800 text-[10px] font-black px-2.5 py-1.5 rounded-lg border border-teal-150 flex items-center gap-1 transition cursor-pointer"
                        title="اختبر تنبيه الطالب مباشرة لرؤية الإشعار المنبعث"
                      >
                        <Volume2 size={12} /> محاكاة التنبيه 🔔
                      </button>

                      <button
                        onClick={() => handleDeleteReminder(rem.id)}
                        className="text-red-500 hover:text-red-750 hover:bg-red-50 p-1.5 rounded-lg transition"
                        title="إزالة وتطهير هذا التنبيه من السجل"
                      >
                        <Trash size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Connect Reminder module directly to exams registered in system */}
          {exams.length > 0 && (
            <div className="bg-slate-50 border border-gray-200 rounded-2xl p-4 mt-6">
              <h4 className="font-extrabold text-xs text-gray-800 border-b pb-2 mb-3">
                🎯 ربط التنبيه والجدولة بالاختبارات المسجلة في خادمك الدراسي:
              </h4>
              <p className="text-gray-500 text-[10px] mb-3 leading-relaxed">
                إن هذه الاختبارات ملقاة وتتم تغذيتها مباشرة من واجهة المعلم، يمكنك الضغط على أي اختبار أدناه لعمل جدولة آلية وتنبيه استباقي له مباشرة:
              </p>
              <div className="flex flex-wrap gap-2">
                {exams.map(valEx => {
                  const correlatedSubject = subjects.find(s => s.id === valEx.subjectId)?.name || 'مقرر علمي';
                  const isScheduled = reminders.some(r => r.examId === valEx.id);

                  return (
                    <button
                      key={valEx.id}
                      onClick={() => handleAddFromExistingExam(valEx, correlatedSubject)}
                      disabled={isScheduled}
                      className={`text-[10px] px-3 py-2 rounded-xl border flex items-center gap-1.5 transition font-bold ${
                        isScheduled 
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-150 cursor-not-allowed opacity-80' 
                          : 'bg-white hover:bg-teal-50 border-gray-200 text-teal-800 cursor-pointer shadow-xs'
                      }`}
                    >
                      {isScheduled ? <Check size={11} className="text-emerald-600" /> : <Plus size={11} />}
                      <span>{valEx.title} ({correlatedSubject})</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Left side: Scheduler builder Form */}
        <div className="bg-slate-50 border border-gray-200 rounded-3xl p-5 self-start space-y-4">
          <div className="border-b pb-2 mb-2">
            <h3 className="font-black text-xs text-gray-850 flex items-center gap-1.5">
              <Plus size={15} className="text-teal-700" /> جدولة اختبار جديد وتنبيه مخصص
            </h3>
            <p className="text-gray-450 text-[10px] mt-0.5">صياغة وتخطيط منبه دراسي لأي تاريخ لتنبيهك بالاستذكار الفعّال.</p>
          </div>

          {formMessageDetail && (
            <div className="bg-red-50 border border-red-150 text-red-700 p-2.5 rounded-xl text-[10px] font-bold">
              {formMessageDetail}
            </div>
          )}

          <form onSubmit={handleAddNewReminder} className="space-y-3.5 text-xs">
            <div>
              <label className="block text-gray-700 font-bold mb-1">عنوان الاختبار العلمي:</label>
              <input
                type="text"
                required
                value={formExamTitle}
                onChange={e => setFormExamTitle(e.target.value)}
                placeholder="مثال: مراجعة نهائية في علم البيان"
                className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs focus:outline-teal-600"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-bold mb-1">المادة الأكاديمية للدراسة:</label>
              <select
                value={formExamSubject}
                onChange={e => setFormExamSubject(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs focus:outline-teal-600 cursor-pointer"
              >
                <option value="">-- اختر المساق العلمي --</option>
                {subjects.map(s => (
                  <option key={s.id} value={s.name}>{s.name}</option>
                ))}
                <option value="اللغة العربية">اللغة العربية</option>
                <option value="الرياضيات الحديثة">الرياضيات الحديثة</option>
                <option value="العلوم الفيزيائية">العلوم الفيزيائية</option>
                <option value="تنبيه دراسي عام">تنبيه دراسي عام</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-gray-700 font-bold mb-1">تاريخ الاختبار:</label>
                <input
                  type="date"
                  required
                  value={formExamDate}
                  onChange={e => setFormExamDate(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs focus:outline-teal-600 font-mono"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-bold mb-1">موعد اختبارك (HH:MM):</label>
                <input
                  type="time"
                  required
                  value={formExamTime}
                  onChange={e => setFormExamTime(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs focus:outline-teal-600 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-700 font-bold mb-1">موعد التنبيه المسبق:</label>
              <select
                value={formLeadTime}
                onChange={e => setFormLeadTime(Number(e.target.value))}
                className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs focus:outline-teal-600 cursor-pointer"
              >
                <option value={0}>في نفس توقيت الاختبار تماماً ⏱️</option>
                <option value={5}>قبل الاختبار بـ 5 دقائق</option>
                <option value={10}>قبل الاختبار بـ 10 دقائق</option>
                <option value={30}>قبل الاختبار بـ 30 دقيقة</option>
                <option value={60}>قبل الاختبار بـ 1 ساعة</option>
                <option value={180}>قبل الاختبار بـ 3 ساعات</option>
                <option value={1440}>قبل الاختبار بـ 1 يوم (24 ساعة)</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-700 font-bold mb-1">صيغة ونوع التنبيه المنبعث:</label>
              <select
                value={formAlertType}
                onChange={e => setFormAlertType(e.target.value as any)}
                className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs focus:outline-teal-600 cursor-pointer"
              >
                <option value="both">جرس صوتي بوزن رنان وقراءة منطوقة معاً 🎧</option>
                <option value="chime">رنين وجرس صوتي نقي فقط 🔔</option>
                <option value="speech">قراءة منطوقة باللغة العربية الفصحى 🔊</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-700 font-bold mb-1">ملاحظة أو تذكير مخصص (اختياري):</label>
              <textarea
                rows={2}
                value={formCustomHint}
                onChange={e => setFormCustomHint(e.target.value)}
                placeholder="مثال: مراجعة شروط المعادلة التفاضلية لسرعة فائقة"
                className="w-full bg-white border border-gray-300 rounded-xl p-3 text-xs focus:outline-teal-600 text-right"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-teal-700 hover:bg-teal-850 text-white font-extrabold text-xs py-2.5 rounded-xl cursor-pointer transition shadow shadow-teal-750/10 flex items-center justify-center gap-1.5"
            >
              <Plus size={14} /> جدولة وحفظ التذكير بالمتصفح
            </button>
          </form>
        </div>

      </div>

      {/* 🔔 Full Screen triggered Notification Modal / Toast Popup */}
      <AnimatePresence>
        {activeAlert && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-[9999] animate-fade-in">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border-t-8 border-teal-700 rounded-3xl p-6 shadow-2xl space-y-5 text-center max-w-sm w-full"
            >
              {/* Animated icon */}
              <div className="w-16 h-16 bg-red-50 text-rose-650 border border-red-200 rounded-full flex items-center justify-center mx-auto relative">
                <BellRing size={28} className="animate-bounce text-rose-600" />
                <span className="absolute top-0 right-0 w-3 h-3 bg-red-650 rounded-full animate-ping" />
              </div>

              <div className="space-y-2">
                <span className="text-[10px] bg-red-100 text-red-800 font-black px-2 py-0.5 rounded-md">
                  تنبيه استذكار واقتراب موعد الاختبار ⏱️
                </span>
                <h3 className="font-extrabold text-gray-900 text-base">{activeAlert.examTitle}</h3>
                <span className="text-gray-400 font-bold block text-xs">مقرر: {activeAlert.examSubject}</span>
              </div>

              {/* Information */}
              <div className="bg-slate-50 border border-gray-150 p-4 rounded-xl text-xs space-y-1">
                <div className="flex justify-between font-bold text-gray-700">
                  <span>موعد الاختبار:</span>
                  <span className="font-mono">{activeAlert.examTime} {activeAlert.examDate}</span>
                </div>
                {activeAlert.customHint && (
                  <p className="text-right text-gray-600 leading-relaxed text-[10px] pt-2 border-t mt-1.5">
                    💡 <strong>توجيه المذاكرة:</strong> {activeAlert.customHint}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                {/* Simulated testing tip */}
                <p className="text-[10px] text-gray-400">
                  لقد أطلق المنبه تنبيهاً ذكياً بموجب جدولك. استعد وركز في دراستك لتحقيق المركز الأول بقسم شارات التميز الأكاديمية!
                </p>
                
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      if (onSetTab) {
                        onSetTab('exams');
                      }
                      setActiveAlert(null);
                    }}
                    className="flex-1 bg-teal-700 hover:bg-teal-850 text-white text-xs font-black py-2.5 rounded-xl cursor-pointer shadow transition"
                  >
                    الانتقال للاختبارات الكلية 📝
                  </button>
                  <button
                    onClick={() => setActiveAlert(null)}
                    className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer transition"
                  >
                    حسناً، بدأت الآن 📚
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
