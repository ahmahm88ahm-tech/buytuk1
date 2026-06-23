import React, { useState, useRef, useEffect } from 'react';
import { Mic, Volume2, Play, Square, Trash2, BookOpen, AlertCircle, Sparkles, Send, CheckCircle, HelpCircle } from 'lucide-react';

interface VoiceClip {
  id: string;
  title: string;
  duration: string;
  date: string;
  url?: string;
  audioBlob?: Blob;
}

interface StudentQuestion {
  id: string;
  studentName: string;
  avatarSeed: string;
  title: string;
  body: string;
  subjectName: string;
  date: string;
  isResolved: boolean;
  replyText?: string;
  replyVoiceUrl?: string;
}

interface TeacherVoiceQAProps {
  subjects: Array<{ id: string; name: string; code: string }>;
}

export default function TeacherVoiceQA({ subjects }: TeacherVoiceQAProps) {
  // --- Tab 12: Audio Explanations States ---
  const [audioClips, setAudioClips] = useState<VoiceClip[]>([
    { id: '1', title: 'مقدمة في الجدولة والترابط الشبكي', duration: '0:15', date: '2026-06-18' },
    { id: '2', title: 'شرح فكرة الـ Feedforward في الشبكات التلاففية', duration: '0:45', date: '2026-06-20' },
  ]);

  const [recording, setRecording] = useState(false);
  const [recordTimer, setRecordTimer] = useState(0);
  const [activePlaybackId, setActivePlaybackId] = useState<string | null>(null);
  const [recordingTitle, setRecordingTitle] = useState('');
  const [selectedSubjectForAudio, setSelectedSubjectForAudio] = useState(subjects[0]?.name || 'عام');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<any>(null);

  // --- Tab 14: Student QA Panel States ---
  const [questions, setQuestions] = useState<StudentQuestion[]>([
    {
      id: 'q-1',
      studentName: 'ريان السهلي',
      avatarSeed: 'rayan',
      title: 'ما هي معمارية النموذج Transformer؟',
      body: 'أستاذ عماد، لم أفهم بشكل جيد كيف تبسط طبقة الـ Self-Attention معالجة المدخلات بشكل متوازي مقارنة بـ RNN الكلاسيكية. هل يمكن تفصيلها؟',
      subjectName: 'الذكاء الاصطناعي والتوليد الذكي',
      date: 'منذ ساعتين',
      isResolved: false
    },
    {
      id: 'q-2',
      studentName: 'فيصل الحربي',
      avatarSeed: 'faisal',
      title: 'توضيح بخصوص تاريخ تسليم مشروع الويب',
      body: 'السلام عليكم يا أستاذ، بخصوص مشروع تصميم موقع مدرسة ذكي، هل يجوز إعداد الواجهة الأمامية بالـ Tailwind أم يفضّل لغات الويب البسيطة؟ وشكراً.',
      subjectName: 'تطوير تطبيقات الويب',
      date: 'منذ يوم',
      isResolved: true,
      replyText: 'وعليكم السلام يا فيصل، بالطبع يفضّل وبشدة استخدام Tailwind CSS لتنسيق الواجهات لجعلها عصرية ومناسبة لجميع الشاشات ونال استحسان لجنة التحكيم.'
    }
  ]);

  const [activeQAId, setActiveQAId] = useState<string | null>(null);
  const [replyInput, setReplyInput] = useState('');

  // Recording timer logic
  useEffect(() => {
    if (recording) {
      timerIntervalRef.current = setInterval(() => {
        setRecordTimer(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(timerIntervalRef.current);
      setRecordTimer(0);
    }
    return () => clearInterval(timerIntervalRef.current);
  }, [recording]);

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Start real or fallback browser recording
  const startRecording = async () => {
    audioChunksRef.current = [];
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;

        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };

        mediaRecorder.onstop = () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/mp3' });
          const audioUrl = URL.createObjectURL(audioBlob);
          const durationFormatted = formatTimer(recordTimer || 5);
          
          const newClip: VoiceClip = {
            id: 'v-' + Math.random().toString(36).substring(2, 9),
            title: recordingTitle.trim() || `شرح صوتي مسموع - ${selectedSubjectForAudio}`,
            duration: durationFormatted,
            date: new Date().toISOString().split('T')[0],
            url: audioUrl,
            audioBlob: audioBlob
          };

          setAudioClips(prev => [newClip, ...prev]);
          setRecordingTitle('');
        };

        mediaRecorder.start();
        setRecording(true);
      } else {
        // Fallback simulated recording
        setRecording(true);
      }
    } catch (err) {
      console.warn('Microphone permission blocked or unavailable. Running premium simulation recorder...', err);
      setRecording(true);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      setRecording(false);
    } else if (recording) {
      // Fallback compilation
      setRecording(false);
      const randSecs = Math.floor(Math.random() * 20) + 10;
      const newClip: VoiceClip = {
        id: 'v-' + Math.random().toString(36).substring(2, 9),
        title: recordingTitle.trim() || `شرح صوتي مسموع - ${selectedSubjectForAudio}`,
        duration: `0:${randSecs}`,
        date: new Date().toISOString().split('T')[0],
      };
      setAudioClips(prev => [newClip, ...prev]);
      setRecordingTitle('');
    }
  };

  const deleteClip = (id: string) => {
    setAudioClips(audioClips.filter(c => c.id !== id));
  };

  const playClip = (clip: VoiceClip) => {
    if (clip.url) {
      const audio = new Audio(clip.url);
      audio.onplay = () => setActivePlaybackId(clip.id);
      audio.onended = () => setActivePlaybackId(null);
      audio.play();
    } else {
      // Simulated playback effect
      setActivePlaybackId(clip.id);
      setTimeout(() => {
        setActivePlaybackId(null);
      }, 3000);
    }
  };

  // Submit Answer to Doubt
  const handleSubmitReply = (qid: string) => {
    if (!replyInput.trim()) return;
    setQuestions(questions.map(q => {
      if (q.id === qid) {
        return {
          ...q,
          isResolved: true,
          replyText: replyInput
        };
      }
      return q;
    }));
    setReplyInput('');
    setActiveQAId(null);
  };

  return (
    <div className="space-y-8">
      {/* SECTION 12: 🎙 VOICE RECORDINGS */}
      <div id="voice-explains-section" className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
        <div className="flex justify-between items-center border-b pb-4">
          <div>
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <span className="text-xl">🎙</span> الشروحات الصوتية ومكبّر الصوت
            </h3>
            <p className="text-gray-500 text-xs mt-0.5">قم بتسجيل وتخزين شروحات وملاحظات مسموعة لرفعها لطلابك وتوطيد تفاعلهم.</p>
          </div>
          <span className="bg-emerald-50 text-emerald-800 text-[10px] font-extrabold px-2.5 py-1 rounded-full flex items-center gap-1 border border-emerald-150">
            <Sparkles size={11} className="animate-spin" /> نظام التسجيل السحابي مفعّل
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Audio Console Interface */}
          <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 rounded-2xl p-6 text-white space-y-5 shadow-lg flex flex-col justify-between md:col-span-1">
            <div className="space-y-4">
              <h4 className="font-bold text-sm tracking-wide text-emerald-300">أشرطة التحكم والتسجيل</h4>
              <div>
                <label className="block text-[10px] text-gray-300 mb-1.5 font-semibold">موضوع الشرح المروى</label>
                <input
                  type="text"
                  value={recordingTitle}
                  onChange={e => setRecordingTitle(e.target.value)}
                  placeholder="مثال: فكرة نموذج Transformer العصبي"
                  disabled={recording}
                  className="w-full bg-white/10 border border-white/25 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-400 focus:outline-none placeholder-gray-400 text-white"
                />
              </div>

              <div>
                <label className="block text-[10px] text-gray-300 mb-1.5 font-semibold">المقرر المرتبط</label>
                <select
                  value={selectedSubjectForAudio}
                  onChange={e => setSelectedSubjectForAudio(e.target.value)}
                  disabled={recording}
                  className="w-full bg-white/10 border border-white/25 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-400 text-emerald-100"
                >
                  {subjects.map(s => <option key={s.id} value={s.name} className="text-gray-800">{s.name}</option>)}
                </select>
              </div>
            </div>

            {/* Recorder Action */}
            <div className="flex flex-col items-center justify-center p-4 bg-white/5 border border-white/10 rounded-2xl space-y-3 mt-4">
              {recording ? (
                <>
                  <div className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-650 animate-ping"></span>
                    <span className="text-xs text-red-400 font-mono font-bold">جاري التسجيل : {formatTimer(recordTimer)}</span>
                  </div>
                  {/* Wave simulation */}
                  <div className="flex items-end justify-center gap-1.5 h-10 w-full px-6">
                    <div className="w-1.5 bg-emerald-400 rounded-full animate-[bounce_0.8s_infinite_100ms] h-6"></div>
                    <div className="w-1.5 bg-emerald-400 rounded-full animate-[bounce_0.8s_infinite_200ms] h-10"></div>
                    <div className="w-1.5 bg-emerald-400 rounded-full animate-[bounce_0.8s_infinite_300ms] h-4"></div>
                    <div className="w-1.5 bg-emerald-400 rounded-full animate-[bounce_0.8s_infinite_150ms] h-8"></div>
                    <div className="w-1.5 bg-emerald-400 rounded-full animate-[bounce_0.8s_infinite_250ms] h-7"></div>
                  </div>
                  <button
                    onClick={stopRecording}
                    className="bg-red-650 hover:bg-red-700 text-white font-bold text-xs px-6 py-2.5 rounded-xl shadow flex items-center gap-1.5"
                  >
                    <Square size={12} /> إنهاء وحفظ المقطع
                  </button>
                </>
              ) : (
                <>
                  <Mic size={36} className="text-gray-400 hover:text-emerald-400 transition" />
                  <span className="text-[11px] text-gray-300">انقر للبدء بتلاوة الشرح</span>
                  <button
                    onClick={startRecording}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-6 py-2.5 rounded-xl shadow-lg shadow-emerald-500/20 flex items-center gap-1.5 transition"
                  >
                    <Mic size={12} /> بدء التسجيل الحي 🎙
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Audio Explanations List */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="font-bold text-xs text-gray-700">شروحات البودكاست الصوتية المرفوعة للمنصة:</h4>
            
            {audioClips.map(clip => (
              <div key={clip.id} className="bg-slate-50 border p-4 rounded-xl flex justify-between items-center transition hover:shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-50 text-emerald-700 rounded-xl flex items-center justify-center">
                    <Volume2 size={18} />
                  </div>
                  <div>
                    <span className="font-bold text-gray-800 text-xs block">{clip.title}</span>
                    <span className="text-[10px] text-gray-400 mt-0.5 block">المدة: {clip.duration} ثانية | رُفع بتاريخ: {clip.date}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => playClip(clip)}
                    className={`text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 ${
                      activePlaybackId === clip.id
                        ? 'bg-emerald-600 text-white animate-pulse'
                        : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                    }`}
                  >
                    <Play size={10} /> {activePlaybackId === clip.id ? 'يشتغل حالياً...' : 'استماع للشرح'}
                  </button>
                  <button
                    onClick={() => deleteClip(clip.id)}
                    className="text-red-500 hover:text-red-700 p-2 rounded-lg"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SECTION 14: ❓ STUDENT INQUIRIES forum */}
      <div id="student-questions-section" className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
        <div>
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <span className="text-xl">❓</span> منتدى وأسئلة الطلاب المفتوحة
          </h3>
          <p className="text-gray-500 text-xs mt-0.5">شواغل وغموض الطلاب بخصوص الدروس التعليمية - قدّم إجابتك لتوضيح الفكرة وحل التحدي.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Questions Stream */}
          <div className="lg:col-span-2 space-y-4">
            {questions.map(q => (
              <div key={q.id} className="bg-white border rounded-2xl p-5 space-y-4 shadow-sm relative transition hover:border-gray-300">
                <span className={`absolute top-4 left-4 text-[9px] font-bold px-2.5 py-0.5 rounded-full ${
                  q.isResolved ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800 animate-pulse'
                }`}>
                  {q.isResolved ? '✓ تمت إجابتها' : '● معلقة - بانتظارك'}
                </span>

                <div className="flex items-center gap-2">
                  <span className="bg-indigo-50 text-indigo-700 text-[10px] font-bold px-2.5 py-0.5 rounded">
                    {q.subjectName}
                  </span>
                  <span className="text-[10px] text-gray-400">{q.date}</span>
                </div>

                <div>
                  <h4 className="font-extrabold text-xs text-gray-900 leading-snug">{q.title}</h4>
                  <p className="text-gray-600 text-[11px] leading-relaxed mt-1">{q.body}</p>
                </div>

                <div className="border-t border-gray-100 pt-3 flex justify-between items-center text-[10px] text-gray-400 font-bold">
                  <span>بواسطة الطالب: {q.studentName}</span>
                  {!q.isResolved ? (
                    <button
                      onClick={() => setActiveQAId(q.id)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg transition"
                    >
                      إضافة رد دقيق
                    </button>
                  ) : (
                    <span className="text-emerald-700 font-extrabold">مُعينة للحل</span>
                  )}
                </div>

                {/* Answer Bubble Display */}
                {q.isResolved && q.replyText && (
                  <div className="bg-emerald-55/45 border border-emerald-150 p-4 rounded-xl mt-2 space-y-1">
                    <span className="text-[9px] text-emerald-800 font-extrabold block">إجابتك للتوضيح المنهجي:</span>
                    <p className="text-[11px] text-gray-700 leading-relaxed font-semibold">{q.replyText}</p>
                  </div>
                )}

                {/* Composer drawer for responding */}
                {activeQAId === q.id && (
                  <div className="border-t border-gray-150 pt-3 space-y-2">
                    <textarea
                      rows={2}
                      value={replyInput}
                      onChange={e => setReplyInput(e.target.value)}
                      placeholder="اكتب توضيحك الهادف والمكتمل للطالب..."
                      className="w-full bg-slate-50 border rounded-xl p-3 text-xs focus:ring-1 focus:ring-emerald-600 focus:outline-none focus:bg-white text-gray-800"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => setActiveQAId(null)}
                        className="bg-white border text-gray-500 text-[10px] font-semibold px-3 py-1.5 rounded-lg"
                      >
                        إلغاء التراجع
                      </button>
                      <button
                        onClick={() => handleSubmitReply(q.id)}
                        className="bg-emerald-600 text-white text-[10px] font-bold px-4 py-1.5 rounded-lg shadow-sm"
                      >
                        اعتماد ونشر الرد للجميع
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Quick FAQ info panel */}
          <div className="bg-slate-50 p-5 rounded-2xl border space-y-4 h-fit md:col-span-1">
            <h4 className="font-extrabold text-xs text-gray-900 flex items-center gap-1.5">
              <HelpCircle size={15} className="text-emerald-600" /> توجيهات مفيدة للردود
            </h4>
            <ol className="list-decimal list-inside text-[11px] text-gray-500 space-y-2.5 leading-relaxed">
              <li>
                <strong className="text-gray-700">التوضيح والتبسيط</strong>: الطلاب يفضّلون الإجابات المدعمة بخطوات لولبية واضحة.
              </li>
              <li>
                <sub className="text-gray-700">توجيه لمصدر الملفات</sub>: يمكنك التوجيه لقراءة المواد والكتب المرفقة في قسم "موادي".
              </li>
              <li>
                <strong className="text-gray-700">التفاعل السريع</strong>: الردود السريعة والفعالة تنعكس إيجاباً على تقييمك التربوي في المنصة.
              </li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
