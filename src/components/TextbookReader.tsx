import React, { useState } from 'react';
import { BookOpen, Sparkles, BookMarked, ArrowLeft, ArrowRight } from 'lucide-react';

interface BookPage {
  chapter: string;
  title: string;
  text: string;
}

const SYLLABUS_PAGES: Record<string, BookPage[]> = {
  'اللغة العربية': [
    {
      chapter: 'الفصل الأول: البلاغة الحديثة',
      title: 'علم البيان والتشبيه الكامن',
      text: 'التشبيه هو مشاركة أمر لآخر في وصف أو معنى مشترك بأداة ملفوظة أو ملحوظة. وأركانه أربعة: المشبّه، المشبّه به، وجه الشبه، والأداة. فإذا حُذفت الأداة ووجه الشبه سمي "تشبيهاً بليغاً" وهو أعلى مراتب الجمال والوضوح الأكاديمي، كقولك: العلمُ نورٌ والجهلُ ظلامٌ.'
    },
    {
      chapter: 'الفصل الأول: البلاغة الحديثة',
      title: 'الاستعارة المكنية والتصريحية التفصيلية',
      text: 'الاستعارة في اللغة هي مجاز لغوي علاقته المشابهة. وهي تنقسم إلى استعارة تصريحية (حيث يُصرّح بلفظ المشبه به ويُحذف المشبه، مثل قولك: سار الأسد في البرلمان واقصد الخطيب الفصيح)، واستعارة مكنية (حيث يُحذف المشبه به ويُرمز إليه بشيء من لوازمه، مثل: ضحكت الشمس في صفحة السماء).'
    }
  ],
  'الرياضيات الحديثة': [
    {
      chapter: 'الفصل الأول: الجبر الخطي',
      title: 'مفهوم المصفوفات والمحددات في الفضاء',
      text: 'المصفوفة هي تنظيم مستطيل الشكل من الأرقام مرتبة في صفوف وأعمدة. ومحدد المصفوفة الثنائية A = [[a, b], [c, d]] يُقاس بالعلاقة الحتمية: ad - bc. ويُستعمل المحدد لحل المعادلات الخطية بطريقة كرامر الشهيرة، بحيث إذا كان المحدد مساوياً للصفر فليس لها حل وحيد.'
    },
    {
      chapter: 'الفصل الثاني: التفاضل والاشتقاق الضمني',
      title: 'قواعد النهايات والاتصال وتطبيقاتها الحيوية',
      text: 'النهاية هي القيمة التي تقترب منها الدالة عندما يقترب المتغير المستقل من نقطة معينة. وتكون الدالة متصلة عند نقطة إذا كانت نهايتها عندها تساوي قيمة الدالة الفعلية عند تلك النقطة بالتمام والكمال.'
    }
  ],
  'العلوم الفيزيائية': [
    {
      chapter: 'الفصل الأول: الميكانيكا الكلاسيكية',
      title: 'قوانين نيوتن وحفظ الزخم الخطى والتصادمات',
      text: 'ينص قانون نيوتن الثاني على أن القوة المحصلة المؤثرة على جسم تساوي المعدل الزمني لتغير كتلته مضروباً في عجلة تسارعه: F = ma. كما ينص مبدأ حفظ الزخم على أن الزخم الكلي لنظام معزول يظل ثابتاً لا يتغير مهما حدثت تصادمات داخلية فيه.'
    },
    {
      chapter: 'الفصل الثاني: الديناميكا الحرارية',
      title: 'مفهوم الغاز المثالي والعمليات الأيزوثيرمية',
      text: 'يخضع الغاز المثالي للمعادلة التأسيسية الشهيرة: PV = nRT، حيث P هو الضغط، V الحجم، T حرارة الغاز المطلقة بالكلفن، و R الثابت العام للغازات. والعملية الأيزوثيرمية هي التي تحدث تحت درجات حرارة ثابتة تماماً.'
    }
  ]
};

const MAIN_FALLBACK: BookPage[] = [
  {
    chapter: 'الوحدة التمهيدية الكامنة',
    title: 'مقدمة في بناء المناهج الدراسية التفاعلية بالذكاء الاصطناعي',
    text: 'هذا الكتاب يشتمل على الروافد النظرية والفصول التطبيقية التأسيسية للمناهج والواجبات. يرجى تصفح الأبواب والدروس بالتفصيل ومتابعة شروحات المعلم والتوأم الرقمي.'
  }
];

export function TextbookReader({ subjectName }: { subjectName: string }) {
  const [currentPageIdx, setCurrentPageIdx] = useState(0);

  const bookPages = SYLLABUS_PAGES[subjectName] || MAIN_FALLBACK;
  const page = bookPages[currentPageIdx] || bookPages[0];

  const handleNextPage = () => {
    if (currentPageIdx + 1 < bookPages.length) {
      setCurrentPageIdx(prev => prev + 1);
    }
  };

  const handlePrevPage = () => {
    if (currentPageIdx > 0) {
      setCurrentPageIdx(prev => prev - 1);
    }
  };

  return (
    <div className="bg-slate-50 border border-gray-150 rounded-2xl p-5 space-y-4 text-right animate-fade-in" dir="rtl">
      <div className="flex justify-between items-center border-b border-gray-200 pb-3">
        <div className="flex items-center gap-2">
          <BookMarked size={18} className="text-teal-700 font-bold" />
          <span className="text-xs font-bold text-gray-800">قارئ الكتاب الرقمي التفاعلي لمادة: "{subjectName}"</span>
        </div>
        <span className="bg-teal-50 border border-teal-150 text-teal-850 px-3 py-1 rounded-full text-[10px] font-bold">
          صفحة {currentPageIdx + 1} من {bookPages.length}
        </span>
      </div>

      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-3 min-h-[140px] relative overflow-hidden">
        {/* Decorative corner */}
        <div className="absolute top-0 left-0 bg-teal-50 text-[10px] text-teal-800 font-extrabold px-3 py-1 rounded-br-lg shadow-sm">
          {page.chapter}
        </div>
        
        <div className="pt-4">
          <h4 className="font-extrabold text-teal-950 text-sm mb-2 border-b pb-1 text-right">{page.title}</h4>
          <p className="text-gray-600 text-xs leading-relaxed text-right font-medium whitespace-pre-line">
            {page.text}
          </p>
        </div>
      </div>

      <div className="flex justify-between items-center pt-2">
        <button
          onClick={handlePrevPage}
          disabled={currentPageIdx === 0}
          className="bg-white border text-gray-500 hover:text-gray-800 disabled:opacity-30 disabled:hover:text-gray-500 font-semibold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 transition cursor-pointer"
        >
          <ArrowRight size={14} /> الصفحة السابقة
        </button>

        <button
          onClick={handleNextPage}
          disabled={currentPageIdx + 1 === bookPages.length}
          className="bg-white border text-gray-500 hover:text-gray-800 disabled:opacity-30 disabled:hover:text-gray-500 font-semibold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 transition cursor-pointer"
        >
          الصفحة التالية <ArrowLeft size={14} />
        </button>
      </div>
    </div>
  );
}
