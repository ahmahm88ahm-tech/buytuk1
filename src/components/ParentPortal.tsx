/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  TrendingUp, 
  MessageSquare, 
  Clock, 
  Sparkles, 
  Award, 
  GraduationCap, 
  Activity, 
  Calendar,
  Layers,
  Send,
  UserCheck
} from 'lucide-react';
import { ElectronicWallet } from './ElectronicWallet';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip 
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { dbService } from '../lib/dbService';
import { 
  UserProfile, 
  Subject, 
  ExamSubmission, 
  HomeworkSubmission, 
  ChatMessage,
  UserRole
} from '../types';

interface ParentPortalProps {
  currentUser: UserProfile;
}

export default function ParentPortal({ currentUser }: ParentPortalProps) {
  const [children, setChildren] = useState<UserProfile[]>([]);
  const [examSubmissions, setExamSubmissions] = useState<ExamSubmission[]>([]);
  const [hwSubmissions, setHwSubmissions] = useState<HomeworkSubmission[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  
  const [loading, setLoading] = useState(true);
  
  // Tabs: 'dashboard' | 'attendance' | 'chats'
  const [activeTab, setActiveTab] = useState<'dashboard' | 'attendance' | 'chats'>('dashboard');
  const [selectedChildId, setSelectedChildId] = useState<string>('');

  // Messenger State
  const [chatTeachers, setChatTeachers] = useState<UserProfile[]>([]);
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>('');
  const [chats, setChats] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');

  useEffect(() => {
    fetchData();
  }, [currentUser]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const allUsers = await dbService.getUsers();
      // Filter children for this parent
      const parentChildren = allUsers.filter(u => currentUser.studentIds?.includes(u.id));
      setChildren(parentChildren);
      if (parentChildren.length > 0) {
        setSelectedChildId(parentChildren[0].id);
      }

      const allExamSub = await dbService.getExamSubmissions();
      setExamSubmissions(allExamSub);

      const allHwSub = await dbService.getHomeworkSubmissions();
      setHwSubmissions(allHwSub);

      const allSubjects = await dbService.getSubjects();
      setSubjects(allSubjects);

      // Chat teacher filter
      const allTeachers = allUsers.filter(u => u.role === UserRole.TEACHER);
      setChatTeachers(allTeachers);
      if (allTeachers.length > 0) {
        setSelectedTeacherId(allTeachers[0].id);
      }

      const allChats = await dbService.getChats();
      setChats(allChats);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !selectedTeacherId) return;
    try {
      const sent = await dbService.sendChatMessage(
        currentUser.id,
        currentUser.name,
        currentUser.role,
        selectedTeacherId,
        chatInput
      );
      setChats([...chats, sent]);
      setChatInput('');
    } catch (err) {
      console.error(err);
    }
  };

  // Filter children specific data
  const childExamSubs = examSubmissions.filter(es => es.studentId === selectedChildId);
  const childHwSubs = hwSubmissions.filter(hs => hs.studentId === selectedChildId);
  const selectedChild = children.find(ch => ch.id === selectedChildId);

  // Prepare chart progress data (e.g., student score evolution over exams)
  const childProgressChartData = childExamSubs.map((es, idx) => ({
    name: `اختبار ${idx+1}`,
    scorePercent: Math.round((es.score / es.maxScore) * 100),
    title: es.examTitle
  }));

  const activeChatMessages = chats.filter(
    c => (c.senderId === currentUser.id && c.receiverId === selectedTeacherId) ||
         (c.senderId === selectedTeacherId && c.receiverId === currentUser.id)
  );

  return (
    <div id="parent-portal" className="space-y-6">
      {/* Header Info */}
      <div className="bg-gradient-to-r from-teal-800 via-indigo-900 to-indigo-950 rounded-2xl p-6 text-white shadow-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-1.5 bg-indigo-500/30 text-indigo-200 px-3 py-1 rounded-full text-xs font-semibold w-fit mb-2">
            <Heart size={14} className="animate-pulse text-red-400" /> رعاية الأبناء والتعليم المتكامل
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">أهلاً بك الموقر، {currentUser.name}</h1>
          <p className="text-indigo-100 text-sm mt-1">توقع ومتابعة مستوى استيعاب الأبناء والتحاور مع المعلمين عن بعد.</p>
        </div>
        <div className="flex gap-2">
          <select
            value={selectedChildId}
            onChange={e => setSelectedChildId(e.target.value)}
            className="bg-white/10 hover:bg-white/20 text-white font-bold px-4 py-2 rounded-xl text-xs border border-white/20 focus:outline-none"
          >
            {children.map(ch => (
              <option key={ch.id} value={ch.id} className="text-gray-800 font-semibold">{ch.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Navigation Subtabs */}
      <div className="flex border-b border-gray-100 gap-1 bg-white p-1 rounded-xl shadow-sm overflow-x-auto relative">
        {[
          { id: 'dashboard', label: 'علامات وتقيير أداء الأبناء', icon: <Activity size={16} /> },
          { id: 'attendance', label: 'كشف الحضور والانضباط', icon: <Calendar size={16} /> },
          { id: 'chats', label: 'تواصل مع معلمي المدرسة', icon: <MessageSquare size={16} /> }
        ].map(tab => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold transition-colors duration-300 whitespace-nowrap relative overflow-hidden cursor-pointer"
              style={{ color: isActive ? '#0f766e' : '#6b7280' }}
            >
              {isActive && (
                <motion.div
                  layoutId="activeParentTabBg"
                  className="absolute inset-0 bg-teal-50 border-b-2 border-teal-600 -z-10"
                  transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                />
              )}
              {tab.icon}
              <span className="z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
          
          {/* TAB: DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              
              {/* Children metrics cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-gray-100 flex items-center gap-4">
                  <div className="bg-emerald-100 text-emerald-700 p-3.5 rounded-xl">
                    <TrendingUp size={24} />
                  </div>
                  <div>
                    <span className="text-gray-400 text-xs block">معدل الامتحانات الأخير</span>
                    <strong className="text-xl font-bold text-gray-800">
                      {childExamSubs.length > 0 
                        ? `${Math.round((childExamSubs.reduce((acc, c) => acc + (c.score/c.maxScore), 0) / childExamSubs.length) * 100)} %`
                        : 'حديث التسجيل'}
                    </strong>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-gray-100 flex items-center gap-4">
                  <div className="bg-blue-100 text-blue-700 p-3.5 rounded-xl">
                    <UserCheck size={24} />
                  </div>
                  <div>
                    <span className="text-gray-400 text-xs block">انضباط الحضور والمحاضرات</span>
                    <strong className="text-xl font-bold text-gray-800">98% ممتاز</strong>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-gray-100 flex items-center gap-4">
                  <div className="bg-amber-100 text-amber-700 p-3.5 rounded-xl">
                    <Award size={24} />
                  </div>
                  <div>
                    <span className="text-gray-400 text-xs block">الشهادات والرايات</span>
                    <strong className="text-xl font-bold text-gray-800">1 معتمد نموذجياً</strong>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-gray-100 rounded-3xl p-6">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div>
                    <h3 className="font-extrabold text-gray-900 text-sm">💼 المحفظة الإلكترونية للطالب</h3>
                    <p className="text-gray-500 text-xs mt-1">شاهد رصيد الطالب وسجل مدفوعاته السريعة.</p>
                  </div>
                  <span className="text-gray-400 text-[10px]">الطالب المحدد: {selectedChild?.name || 'غير محدد'}</span>
                </div>
                {selectedChild ? (
                  <ElectronicWallet studentId={selectedChild.id} studentName={selectedChild.name} />
                ) : (
                  <div className="text-gray-500 text-xs">لم يتم اختيار طالب بعد. اختر طالباً من القائمة أعلاه لعرض محفظته.</div>
                )}
              </div>

              {/* Progress chart & submission logs */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Visual score evolution progress */}
                <div className="bg-white p-6 rounded-2xl border border-gray-100">
                  <h3 className="font-extrabold text-gray-900 text-sm mb-4 flex items-center gap-1.5">
                    <TrendingUp size={16} className="text-indigo-600" /> منحنى تطور درجات الابن الأخير
                  </h3>
                  <div className="h-64">
                    {childProgressChartData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={childProgressChartData}>
                          <defs>
                            <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.4}/>
                              <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                          <XAxis dataKey="name" stroke="#9ca3af" fontSize={11} />
                          <YAxis stroke="#9ca3af" fontSize={11} unit="%" />
                          <Tooltip />
                          <Area type="monotone" dataKey="scorePercent" stroke="#4f46e5" strokeWidth={2.5} fillOpacity={1} fill="url(#colorScore)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="flex h-full items-center justify-center text-gray-400 text-xs border border-dashed rounded-xl">
                        لا توجد درجات مسجلة للاختبارات الحالية للابن.
                      </div>
                    )}
                  </div>
                </div>

                {/* Submissions & Teacher Feedback logs */}
                <div className="bg-white p-6 rounded-2xl border border-gray-100">
                  <h3 className="font-extrabold text-gray-950 text-sm mb-4 flex items-center gap-1.5">
                    <GraduationCap size={16} className="text-teal-600" /> رسائل وتصحيحات المعلم للامتحانات
                  </h3>
                  
                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {childExamSubs.map(cs => (
                      <div key={cs.id} className="bg-slate-50 border p-3.5 rounded-xl text-xs space-y-1.5 shadow-sm">
                        <div className="flex justify-between items-center">
                          <strong className="text-gray-900 font-bold">{cs.examTitle}</strong>
                          <span className="bg-emerald-150 text-emerald-800 font-black px-2 py-0.5 rounded text-[10px]">
                            {cs.score} / {cs.maxScore}
                          </span>
                        </div>
                        <p className="text-gray-400 text-[10px]">تاريخ التسليم: {new Date(cs.submittedAt).toLocaleDateString('ar-SA')}</p>
                        {cs.feedback && (
                          <div className="bg-emerald-50/50 p-2.5 rounded border border-emerald-100 text-emerald-900 text-[11px] leading-relaxed">
                            🙋‍♂️ <strong>توصية المعلم:</strong> {cs.feedback}
                          </div>
                        )}
                      </div>
                    ))}
                    
                    {childExamSubs.length === 0 && (
                      <div className="text-center py-12 text-gray-400 text-xs">
                        لا توجد تسليمات اختبارية حتى الساعة.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: ATTENDANCE TRACKER */}
          {activeTab === 'attendance' && (
            <div className="bg-white p-6 rounded-2xl border border-gray-100">
              <h3 className="font-extrabold text-gray-900 text-base mb-2">سجل حضور الأبناء للحصص والمحاضرات</h3>
              <p className="text-gray-400 text-xs mb-6">احصص المتابعة اليومية التي ترصدها إدارة المدارس بدقة تامة لتدارك الغياب والطلب.</p>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-gray-50 p-4 rounded-xl text-center">
                  <span className="text-gray-400 text-[10px] block font-bold">بثوث وحصص هذا الأسبوع</span>
                  <strong className="text-xl font-black text-gray-800 block mt-1">12 حصة</strong>
                </div>
                <div className="bg-emerald-50 p-4 rounded-xl text-center border border-emerald-200">
                  <span className="text-emerald-700 text-[10px] block font-bold">عدد أيام الحضور</span>
                  <strong className="text-xl font-black text-emerald-800 block mt-1">12 يوم</strong>
                </div>
                <div className="bg-red-50 p-4 rounded-xl text-center border border-red-100">
                  <span className="text-red-700 text-[10px] block font-bold">أيام غياب بعذر</span>
                  <strong className="text-xl font-black text-red-800 block mt-1">0 أيام</strong>
                </div>
                <div className="bg-orange-50 p-4 rounded-xl text-center border border-orange-100">
                  <span className="text-orange-700 text-[10px] block font-bold">تأخيرات مسجلة</span>
                  <strong className="text-xl font-black text-orange-800 block mt-1">0 مرات</strong>
                </div>
              </div>
            </div>
          )}

          {/* TAB: CHAT TO TEACHERS */}
          {activeTab === 'chats' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden h-[500px]">
              {/* Teacher list selection */}
              <div className="border-l border-gray-150 h-full overflow-y-auto bg-gray-50/50 p-4 space-y-2">
                <h4 className="font-extrabold text-gray-800 text-xs mb-3">تواصل مع معايير الفصل التربوية</h4>
                {chatTeachers.map(tch => (
                  <button
                    key={tch.id}
                    onClick={() => setSelectedTeacherId(tch.id)}
                    className={`w-full text-right p-3 rounded-xl block text-xs transition duration-150 ${
                      selectedTeacherId === tch.id ? 'bg-indigo-600 text-white font-bold animate-pulse-slow' : 'bg-white text-gray-700 hover:bg-indigo-50 border'
                    }`}
                  >
                    <span className="block font-bold">{tch.name}</span>
                    <span className={`block text-[9px] mt-0.5 ${selectedTeacherId === tch.id ? 'text-indigo-100' : 'text-gray-400'}`}>معلم مادة المنهج</span>
                  </button>
                ))}
              </div>

              {/* Chat screen pane */}
              <div className="md:col-span-2 flex flex-col justify-between h-full bg-white text-xs">
                {selectedTeacherId ? (
                  <>
                    <div className="p-4 border-b border-gray-100 bg-gray-50/20">
                      <strong className="text-gray-900 text-xs block font-bold">تحاور مدرسي خاص مع: {chatTeachers.find(t => t.id === selectedTeacherId)?.name}</strong>
                      <span className="text-[10px] text-gray-400">ناقش معلم المادة حول معايير سلوك الأبناء وتوجيهاتهم بنظام التعليم الذكي.</span>
                    </div>

                    <div className="flex-1 p-4 overflow-y-auto space-y-4">
                      {activeChatMessages.map(msg => (
                        <div
                          key={msg.id}
                          className={`flex flex-col max-w-[70%] rounded-2xl p-3.5 space-y-1 ${
                            msg.senderId === currentUser.id
                              ? 'bg-indigo-700 text-white rounded-tr-none mr-auto'
                              : 'bg-gray-100 text-gray-800 rounded-tl-none ml-auto border'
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
                        <div className="text-center py-24 text-gray-400">
                          اطرح أي تساؤل تربوي، وسيجيب المدرس رائد بخصوصية وأمان تامين.
                        </div>
                      )}
                    </div>

                    <form onSubmit={handleSendChatMessage} className="p-4 border-t border-gray-150 flex gap-2">
                      <input
                        type="text"
                        required
                        value={chatInput}
                        onChange={e => setChatInput(e.target.value)}
                        placeholder="اكتب استشارتك التربوية هنا للمدرس..."
                        className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-xs focus:outline-indigo-700"
                      />
                      <button
                        type="submit"
                        className="bg-indigo-750 hover:bg-indigo-800 text-white px-4 py-2"
                      >
                        إرسال الاستشارة
                      </button>
                    </form>
                  </>
                ) : (
                  <div className="flex h-full items-center justify-center text-gray-400">
                    أو اختر معلماً من القائمة أعلاه لبث الاستشارة التربوية المباشرة.
                  </div>
                )}
              </div>
            </div>
          )}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
