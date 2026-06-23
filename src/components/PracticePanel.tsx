import React, { useState } from 'react';
import { Subject } from '../types';
import { Award, CheckCircle, AlertCircle, PlayCircle, SkipForward } from 'lucide-react';

interface PracticeQuestion {
  id: string;
  text: string;
  options: string[];
  correct: string;
  explanation: string;
}

const RUN_DATA: Record<string, PracticeQuestion[]> = {
  'اللغة العربية': [
    {
      id: 'q-ar-1',
      text: 'ما هو سر المجاز في قوله تعالى: "وينزل لكم من السماء رزقاً"؟',
      options: ['مجاز مرسل علاقته المسببية', 'مجاز مرسل علاقته المحلية', 'تشبيه بليغ خالص', 'استعارة تصريحية مطلقة'],
      correct: 'مجاز مرسل علاقته المسببية',
      explanation: 'الرزق مسبّب عن المطر الذي ينزل من السماء، وعلاقة المجاز هنا المسببية لأنه ذكر المسبب (الرزق) وأراد السبب (المطر).'
    },
    {
      id: 'q-ar-2',
      text: 'ما حكم الفاعل إذا كان مؤنثاً مجازي التأنيث والفاعل ظاهر؟',
      options: ['يجوز تأنيث الفعل وتذكيره', 'يجب تأنيث الفعل مطلقاً', 'يمتنع تأنيث الفعل', 'يُبنى الفعل للمجهول وجوباً'],
      correct: 'يجوز تأنيث الفعل وتذكيره',
      explanation: 'يجوز تأنيث الفعل إذا كان الفاعل اسماً ظاهراً مجازي التأنيث مثل: "طلعت الشمس" و"طلع الشمس".'
    }
  ],
  'الرياضيات الحديثة': [
    {
      id: 'q-math-1',
      text: 'إذا كانت المصفوفة A من الرتبة 2x2 ومحددها يساوي 5، فما قيمة محدد المصفوفة 3A؟',
      options: ['45', '15', '30', '5'],
      correct: '45',
      explanation: 'قيمة محدد kA لـ مصفوفة من الرتبة nxn هو (k^n) * |A|. هنا 3^2 * 5 = 9 * 5 = 45.'
    },
    {
      id: 'q-math-2',
      text: 'ما قيمة نهاية (sin x / x) عندما تقترب x من الصفر؟',
      options: ['1', '0', 'غير معرفة', 'ما لا نهاية'],
      correct: '1',
      explanation: 'نهاية جيب الزاوية مقسوماً عليها عند الصفر هي نهاية تأسيسية شهيرة تساوي 1 دائماً بالراديان.'
    }
  ],
  'العلوم الفيزيائية': [
    {
      id: 'q-phys-1',
      text: 'أي من الأواني التالية تعبر عن القانون الأول للديناميكا الحرارية؟',
      options: ['التغير في الطاقة الداخلية = كمية الحرارة المضافة - الشغل المبذول', 'كفاءة الآلة الحرارية تبلغ دائماً 100%', 'ثبات الضغط المطلق عند تبريد الغاز للمطلق', 'انتقال الحرارة تلقائياً من البارد للساخن'],
      correct: 'التغير في الطاقة الداخلية = كمية الحرارة المضافة - الشغل المبذول',
      explanation: 'القانون الأول للديناميكا الحرارية هو صياغة لـ قانون حفظ الطاقة: ΔU = Q - W.'
    },
    {
      id: 'q-phys-2',
      text: 'ما هي كفاءة كارنو لآلة حرارية تعمل بين مستودع ساخن عند 500 كلفن وبارد عند 300 كلفن؟',
      options: ['40%', '60%', '20%', '100%'],
      correct: '40%',
      explanation: 'كفاءة كارنو = 1 - (Tc / Th) = 1 - (300/500) = 1 - 0.6 = 0.4 أي 40%.'
    }
  ]
};

const DEFAULT_QUESTIONS: PracticeQuestion[] = [
  {
    id: 'q-def-1',
    text: 'ما الفائدة التأسيسية من دراسة وحفظ المناهج وتطبيق أسئلتها؟',
    options: ['بناء البعد المعرفي الاستنتاجي وتقوية الذكاء', 'الحصول على شارات المتجر فقط', 'إرضاء المدرس فحسب', 'تخطي وقت الحصة دون بذل جهد'],
    correct: 'بناء البعد المعرفي الاستنتاجي وتقوية الذكاء',
    explanation: 'تساعد الممارسات الأكاديمية على تقوية خلايا التفكير المنطقي والتعمّق العملي في حل المشاكل الحياتية.'
  }
];

export function PracticePanel({ subjects }: { subjects: Subject[] }) {
  const [selectedSubject, setSelectedSubject] = useState(subjects[0]?.name || 'اللغة العربية');
  const [trainingStarted, setTrainingStarted] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [userScore, setUserScore] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const activeQuestions = RUN_DATA[selectedSubject] || DEFAULT_QUESTIONS;
  const currentQuestion = activeQuestions[currentIdx] || activeQuestions[0];

  const handleStart = () => {
    setTrainingStarted(true);
    setCurrentIdx(0);
    setSelectedAnswer(null);
    setUserScore(0);
    setIsSubmitted(false);
  };

  const handleSubmit = () => {
    if (!selectedAnswer) return;
    setIsSubmitted(true);
    if (selectedAnswer === currentQuestion.correct) {
      setUserScore(prev => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 < activeQuestions.length) {
      setCurrentIdx(prev => prev + 1);
      setSelectedAnswer(null);
      setIsSubmitted(false);
    } else {
      // Completed the training round!
      alert(`أحسنت يا بطل! أنهيت جولة التدريب بنجاح وحققت نتيجة ${userScore + (selectedAnswer === currentQuestion.correct && !isSubmitted ? 1 : 0)} من ${activeQuestions.length}`);
      setTrainingStarted(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm text-right space-y-6" dir="rtl">
      <div>
        <h3 className="font-extrabold text-teal-950 text-base flex items-center gap-2">
          🏋️ منصة التدريب الذاتي والأسئلة التفاعلية
        </h3>
        <p className="text-gray-500 text-xs mt-1">
          اختر المادة العلمية وتدرب بشكل لانهائي مع تفاصيل وشروحات ذكية وصحيحة فورية لعلامتك.
        </p>
      </div>

      {!trainingStarted ? (
        <div className="bg-gray-50 border p-6 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="space-y-1 w-full md:w-auto">
            <label className="block text-xs font-bold text-gray-700 mb-1.5">اختر المادة العلمية المستهدفة للتدريب</label>
            <select
              value={selectedSubject}
              onChange={e => setSelectedSubject(e.target.value)}
              className="w-full md:w-72 bg-white border rounded-xl px-4 py-3 text-xs text-gray-800 font-bold focus:outline-teal-600 block cursor-pointer shadow-sm"
            >
              {subjects.length > 0 ? (
                subjects.map(sh => (
                  <option key={sh.id} value={sh.name}>{sh.name}</option>
                ))
              ) : (
                <>
                  <option value="العلوم الفيزيائية">العلوم الفيزيائية</option>
                  <option value="اللغة العربية">اللغة العربية</option>
                  <option value="الرياضيات الحديثة">الرياضيات الحديثة</option>
                </>
              )}
            </select>
          </div>

          <button
            onClick={handleStart}
            className="bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs px-6 py-3.5 rounded-xl shadow-lg shadow-teal-700/20 flex items-center gap-2 transition cursor-pointer self-stretch md:self-auto justify-center"
          >
            <PlayCircle size={15} /> ابدأ جولة التدريب التفاعلي
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Header Stats */}
          <div className="flex justify-between items-center bg-teal-50/50 p-4 rounded-xl border border-teal-100 text-xs">
            <span className="font-bold text-teal-950">المادة المقررة: {selectedSubject}</span>
            <div className="flex gap-4">
              <span className="font-medium text-gray-600">سؤال رقم {currentIdx + 1} من {activeQuestions.length}</span>
              <strong className="text-teal-800 font-bold">الدرجة المقدرة: {userScore} / {activeQuestions.length}</strong>
            </div>
          </div>

          {/* Question Text */}
          <div className="bg-slate-50 border border-gray-150 p-6 rounded-2xl space-y-4">
            <span className="text-[10px] bg-white border text-gray-400 font-bold px-2 py-1 rounded w-fit block">سؤال خيارات متعددة</span>
            <p className="font-extrabold text-gray-950 text-xs leading-relaxed">{currentQuestion.text}</p>

            {/* Options */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3">
              {currentQuestion.options.map((opt, oIdx) => {
                const isSelected = selectedAnswer === opt;
                let optStyle = 'bg-white border-gray-200 text-gray-800 hover:bg-teal-50/55';
                
                if (isSubmitted) {
                  if (opt === currentQuestion.correct) {
                    optStyle = 'bg-emerald-100 border-emerald-300 text-emerald-950 font-bold';
                  } else if (isSelected) {
                    optStyle = 'bg-rose-150 border-rose-300 text-rose-950 line-through';
                  } else {
                    optStyle = 'bg-white border-gray-150 text-gray-400 opacity-60';
                  }
                } else if (isSelected) {
                  optStyle = 'bg-teal-700 border-teal-700 text-white font-bold shadow-md';
                }

                return (
                  <button
                    key={oIdx}
                    type="button"
                    disabled={isSubmitted}
                    onClick={() => setSelectedAnswer(opt)}
                    className={`w-full text-right p-4 rounded-xl border transition text-xs flex items-center gap-3 cursor-pointer ${optStyle}`}
                  >
                    <span className="w-5 h-5 rounded-full bg-black/5 flex items-center justify-center font-bold text-[10px] text-gray-600">
                      {String.fromCharCode(65 + oIdx)}
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive feedback & explain */}
          {isSubmitted && (
            <div className={`p-5 rounded-2xl border flex items-start gap-3 text-xs leading-relaxed ${selectedAnswer === currentQuestion.correct ? 'bg-emerald-50 border-emerald-150 text-emerald-950' : 'bg-rose-50 border-rose-150 text-rose-950'}`}>
              <div className="pt-0.5">
                {selectedAnswer === currentQuestion.correct ? <CheckCircle className="text-emerald-700" size={18} /> : <AlertCircle className="text-red-700" size={18} />}
              </div>
              <div className="space-y-1">
                <strong className="block font-bold">{selectedAnswer === currentQuestion.correct ? 'إجابة صحيحة ومثالية! بارك الله في تفكيرك.' : 'إجابة خاطئة للأسف، معوض في السؤال القادم!'}</strong>
                <p className="text-gray-600 mt-1 leading-relaxed">{currentQuestion.explanation}</p>
              </div>
            </div>
          )}

          {/* Action Footer */}
          <div className="flex justify-end gap-2 border-t pt-4">
            {!isSubmitted ? (
              <button
                type="button"
                disabled={!selectedAnswer}
                onClick={handleSubmit}
                className="bg-teal-700 hover:bg-teal-800 disabled:opacity-40 text-white font-bold text-xs px-6 py-2.5 rounded-xl shadow-md transition cursor-pointer"
              >
                تأكيد واعتماد الإجابة المحددة
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs px-6 py-2.5 rounded-xl shadow-md transition flex items-center gap-1.5 cursor-pointer"
              >
                السؤال التالي الكامن <SkipForward size={14} />
              </button>
            )}
            
            <button
              onClick={() => setTrainingStarted(false)}
              className="bg-white border text-gray-500 font-semibold text-xs px-4 py-2.5 rounded-xl hover:bg-gray-50 transition cursor-pointer"
            >
              إنهاء التدريب والعودة
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
