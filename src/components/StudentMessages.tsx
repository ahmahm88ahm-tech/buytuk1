import React, { useState, useEffect } from 'react';
import { Send, CheckCircle2, User, HelpCircle } from 'lucide-react';

interface Msg {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: 'student' | 'teacher';
  text: string;
  timestamp: string;
}

export function StudentMessages({ studentId, studentName }: { studentId: string; studentName: string }) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [teachers, setTeachers] = useState<{ id: string; name: string; subject: string; unread: boolean }[]>([
    { id: 't1', name: 'أ. عماد الدين رشيد', subject: 'البرمجة الحاسوبية', unread: true },
    { id: 't2', name: 'أ. معين حلمي', subject: 'اللغة العربية', unread: false },
    { id: 't3', name: 'أ. أحمد الشافعي', subject: 'العلوم الفيزيائية', unread: false }
  ]);
  const [selectedTeacherId, setSelectedTeacherId] = useState('t1');
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    const cached = localStorage.getItem(`edu_messages_${studentId}`);
    if (cached) {
      setMessages(JSON.parse(cached));
    } else {
      // Seed initial messages
      const initialMsgs: Msg[] = [
        {
          id: 'm1',
          senderId: 't1',
          senderName: 'أ. عماد الدين رشيد',
          senderRole: 'teacher',
          text: 'أهلاً بك يا بطل، يسعدني التجاوب مع أسئلتك بخصوص واجب لغة Python أو مشاكل الكائنات والوراثة. تفضل بطرح سؤالك هنا.',
          timestamp: new Date(Date.now() - 3600000 * 4).toISOString()
        },
        {
          id: 'm2',
          senderId: 't2',
          senderName: 'أ. معين حلمي',
          senderRole: 'teacher',
          text: 'بارك الله في همتك يا بني، واصل تفوقك في أسئلة البلاغة والبيان، علامتك الأخيرة ممتازة.',
          timestamp: new Date(Date.now() - 3600000 * 24).toISOString()
        }
      ];
      setMessages(initialMsgs);
      localStorage.setItem(`edu_messages_${studentId}`, JSON.stringify(initialMsgs));
    }
  }, [studentId]);

  const saveMsgs = (updated: Msg[]) => {
    setMessages(updated);
    localStorage.setItem(`edu_messages_${studentId}`, JSON.stringify(updated));
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const activeTeacher = teachers.find(t => t.id === selectedTeacherId);
    if (!activeTeacher) return;

    const newMsg: Msg = {
      id: `msg-${Date.now()}`,
      senderId: studentId,
      senderName: studentName,
      senderRole: 'student',
      text: inputText.trim(),
      timestamp: new Date().toISOString()
    };

    const updated = [...messages, newMsg];
    saveMsgs(updated);
    setInputText('');

    // Simulate teacher typing and response!
    setIsTyping(true);
    setTimeout(() => {
      const answers: Record<string, string[]> = {
        't1': [
          'رسالة رائعة يا بني، بخصوص استفسارك عن قواعد الكود، يمكنك دائماً مراجعته في قسم "تدريب على الأسئلة"، وسأناقشها في البث المباشر القادم أيضاً.',
          'ممتاز جداً، قم بمراجعة دوال بايثون وواصل المحاولة، كودك سليم بالعموم!'
        ],
        't2': [
          'أهلاً بك يا بطل. مراجعة الاستعارة المكنية والتشبيه ميسرة جداً بالاستعانة بالتوأم الذكي في المكتبة الرقمية.',
          'الهمة العالية تُثمر دائماً تفوقاً. واصل الدراسة.'
        ],
        't3': [
          'سؤال فيزيائي ممتاز! قوانين نيوتن والجاذبية ممتعة وتحتاج فقط لربطها بالواقع والمشاهدات الرياضية.'
        ]
      };

      const defaultAns = ['لقد استلمت رسالتك بوجوب الاهتمام الأكاديمي، وسأقوم بتقييم ذلك بعناية في الحصة القادمة إن شاء الله.'];
      const teacherAnswers = answers[selectedTeacherId] || defaultAns;
      const chosenText = teacherAnswers[Math.floor(Math.random() * teacherAnswers.length)];

      const teacherRepliedMsg: Msg = {
        id: `msg-${Date.now() + 1}`,
        senderId: selectedTeacherId,
        senderName: activeTeacher.name,
        senderRole: 'teacher',
        text: chosenText,
        timestamp: new Date().toISOString()
      };

      saveMsgs([...updated, teacherRepliedMsg]);
      setIsTyping(false);
    }, 1800);
  };

  const currentTeacher = teachers.find(t => t.id === selectedTeacherId) || teachers[0];
  const teacherMessages = messages.filter(m => 
    (m.senderId === studentId && m.senderId !== m.receiverId) || // Simple logic to get conversation
    m.senderId === selectedTeacherId || 
    (m.senderRole === 'student' && m.id) // Fallback list
  ).filter(m => {
    if (m.senderRole === 'teacher') {
      return m.senderId === selectedTeacherId;
    }
    return true; // Student messages we assume are sent to current active teacher
  });

  const handleSelectTeacher = (id: string) => {
    setSelectedTeacherId(id);
    setTeachers(prev => prev.map(t => t.id === id ? { ...t, unread: false } : t));
  };

  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden" dir="rtl">
      <div className="grid grid-cols-1 md:grid-cols-4 min-h-[500px] text-right">
        
        {/* Teachers List Sidebar */}
        <div className="bg-slate-50 border-l border-gray-100 p-4 space-y-3">
          <span className="text-xs font-bold text-gray-500 block mb-2 px-1">صندوق المحادثات النشطة 📚</span>
          <div className="space-y-1">
            {teachers.map(t => {
              const isSelected = t.id === selectedTeacherId;
              return (
                <button
                  key={t.id}
                  onClick={() => handleSelectTeacher(t.id)}
                  className={`w-full text-right p-3 rounded-xl flex flex-col justify-start transition cursor-pointer border ${isSelected ? 'bg-teal-600/10 border-teal-200 text-teal-950 font-bold' : 'bg-white hover:bg-teal-50/50 border-transparent text-gray-700'}`}
                >
                  <div className="flex justify-between items-center w-full">
                    <span className="text-xs font-bold">{t.name}</span>
                    {t.unread && (
                      <span className="w-2.5 h-2.5 bg-red-600 rounded-full animate-pulse" />
                    )}
                  </div>
                  <span className="text-[10px] text-gray-400 mt-1 block font-medium">{t.subject}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Chat Conversation Area */}
        <div className="col-span-3 flex flex-col justify-between bg-white">
          {/* Header */}
          <div className="p-4 border-b border-gray-100 bg-gray-50/40 flex justify-between items-center">
            <div>
              <strong className="text-gray-900 text-xs block font-bold">{currentTeacher.name}</strong>
              <span className="text-[10px] text-teal-600 font-semibold">{currentTeacher.subject} • نشط الآن بالإدارة</span>
            </div>
            <span className="bg-teal-55/80 text-teal-800 text-[10px] px-2.5 py-1 rounded-xl border border-teal-200 font-bold flex items-center gap-1">
              <CheckCircle2 size={12} className="text-teal-600" /> اتصال مشفر آمن
            </span>
          </div>

          {/* Messages container */}
          <div className="flex-1 p-5 overflow-y-auto space-y-3 max-h-[350px]">
            {teacherMessages.length === 0 ? (
              <div className="text-center py-20 text-gray-400 text-xs">
                لا توجد رسائل سابقة مع {currentTeacher.name}. أرسل استفسارك الأول الحاصل الآن!
              </div>
            ) : (
              teacherMessages.map(msg => {
                const isMe = msg.senderRole === 'student';
                return (
                  <div key={msg.id} className={`flex ${isMe ? 'justify-start' : 'justify-end'}`}>
                    <div className={`p-3.5 rounded-2xl max-w-sm text-xs leading-relaxed shadow-sm ${isMe ? 'bg-teal-700 text-white rounded-tr-none' : 'bg-gray-100 text-gray-800 rounded-tl-none'}`}>
                      <span className="text-[9px] font-bold block mb-1 opacity-70">
                        {isMe ? 'أنا' : msg.senderName}
                      </span>
                      <p className="whitespace-pre-line text-[11px]">{msg.text}</p>
                      <span className="text-[8px] opacity-50 block mt-2 text-left font-mono">
                        {new Date(msg.timestamp).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                );
              })
            )}

            {isTyping && (
              <div className="flex justify-end">
                <div className="p-3 bg-gray-50 border text-gray-400 rounded-2xl text-[10px] italic flex items-center gap-1.5 animate-pulse">
                  <span>جاري كتابة الرد من الأستاذ...</span>
                </div>
              </div>
            )}
          </div>

          {/* Input Sender bar */}
          <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-150 flex gap-2 items-center bg-gray-50/50">
            <input
              type="text"
              required
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              placeholder={`اكتب رسالة إلى ${currentTeacher.name} هنا...`}
              className="flex-1 bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-xs focus:outline-teal-600 text-right shadow-inner"
            />
            <button
              type="submit"
              disabled={isTyping || !inputText.trim()}
              className="bg-teal-700 hover:bg-teal-800 disabled:opacity-40 text-white p-2.5 rounded-xl shadow-md transition flex items-center justify-center cursor-pointer"
            >
              <Send size={15} />
            </button>
          </form>

        </div>

      </div>
    </div>
  );
}
