import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, LineChart, Line, Cell, AreaChart, Area } from 'recharts';
import { Star, Award, TrendingUp, Sparkles, ShoppingBag, ShieldCheck } from 'lucide-react';

export default function TeacherRatingsStats() {
  // --- Tab 11: Real-time Teacher ratings mock data ---
  const ratingsGroup = {
    average: 4.8,
    totalReviews: 46,
    breakdowns: [
      { aspect: 'وضوح الدروس والشرح', percentage: 96 },
      { aspect: 'سرعة الاستجابة على الرسائل', percentage: 94 },
      { aspect: 'عدالة التقييمات والمنهجية', percentage: 98 },
      { aspect: 'تفاعل الجلسات الحية والتدريب', percentage: 95 }
    ],
    studentVoice: [
      { id: 1, name: 'سلطان المقاطي', role: 'طالب في الصف الأول ثانوي', stars: 5, text: 'أفضل معلم على الإطلاق! أسلوبه مبسط في تفصيل الخوارزميات وصوتياته المرفوعة أنقذتني في مراجعة ليلة الامتحان.' },
      { id: 2, name: 'خالد العنزي', role: 'طالب في الصف الثاني ثانوي', stars: 5, text: 'تقييماته ممتازة ويصحح الواجبات بسرعة مع ملاحظات مفصلة تفيدني في الفهم. شكراً لك يا أستاذنا.' },
      { id: 3, name: 'عبدالرحمن العتيبي', role: 'ولي أمر الطالب طلال', stars: 4, text: 'مستوى التواصل عبر الدردشة فعال والرد على تساؤلاتنا واضح وشافٍ جداً، تطور كبير في تحصيل ابني الدراسي.' }
    ]
  };

  // --- Tab 15: Recharts Performance analytical data ---
  const examPerformanceData = [
    { name: 'الامتحان الأول', scoreAvg: 84, targetAvg: 80 },
    { name: 'الميدترم الأول', scoreAvg: 79, targetAvg: 80 },
    { name: 'الامتحان الصوتي', scoreAvg: 92, targetAvg: 85 },
    { name: 'الميدترم الثاني', scoreAvg: 88, targetAvg: 80 },
    { name: 'اختبار تجريبي AI', scoreAvg: 91, targetAvg: 85 }
  ];

  const homeworkStatData = [
    { week: 'الأسبوع 1', submitted: 94, target: 85 },
    { week: 'الأسبوع 2', submitted: 88, target: 85 },
    { week: 'الأسبوع 3', submitted: 96, target: 85 },
    { week: 'الأسبوع 4', submitted: 91, target: 85 },
    { week: 'الأسبوع 5', submitted: 97, target: 85 }
  ];

  const COLORS = ['#10b981', '#6366f1', '#f59e0b', '#3b82f6'];

  return (
    <div className="space-y-8">
      {/* SECTION 11: ⭐ STUDENT RATINGS AND FEEDBACK */}
      <div id="ratings-feedback-section" className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
        <div>
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <span className="text-xl">⭐</span> تقييماتي واستبيانات الرضا من الطلاب
          </h3>
          <p className="text-gray-500 text-xs mt-0.5">تقييم الطلاب وأولياء الأمور لأسلوب تدريسك، سرعة تسوية الواجبات، ومستوى التواصل.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Rating Summary Card */}
          <div className="bg-gradient-to-br from-indigo-900 via-emerald-950 to-indigo-900 rounded-2xl p-6 text-white text-center space-y-4 shadow-lg flex flex-col justify-between md:col-span-1">
            <div className="space-y-2">
              <span className="bg-white/10 text-emerald-300 font-extrabold text-[10px] px-3 py-1 rounded-full uppercase tracking-wider">
                مؤشر الأداء والتحصيل
              </span>
              <div className="py-2">
                <span className="text-5xl font-extrabold tracking-tight block text-emerald-400">{ratingsGroup.average}</span>
                <span className="text-xs text-gray-300">من أصل 5.0 نقاط متتالية</span>
              </div>
              <div className="flex justify-center gap-1 text-yellow-450">
                {[1, 2, 3, 4, 5].map(star => (
                  <Star key={star} size={18} fill="currentColor" className="text-yellow-450" />
                ))}
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 p-3 rounded-xl">
              <span className="text-[11px] text-gray-300 block">إجمالي الطلاب المقيّمين:</span>
              <span className="text-base font-extrabold text-white block mt-0.5">{ratingsGroup.totalReviews} تقييماً معتمداً</span>
            </div>

            <div className="text-xs text-emerald-200 flex items-center justify-center gap-1">
              <Award size={14} /> مستوى تقدير: ممتاز مرتفع 🎖
            </div>
          </div>

          {/* Aspect details breakdown */}
          <div className="md:col-span-2 space-y-4">
            <h4 className="font-bold text-xs text-gray-700">تحليل معايير التقييم الأساسية:</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {ratingsGroup.breakdowns.map((aspect, idx) => (
                <div key={idx} className="bg-slate-50 border p-4 rounded-xl space-y-2">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-gray-800">{aspect.aspect}</span>
                    <span className="text-emerald-700">{aspect.percentage}%</span>
                  </div>
                  <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-emerald-600 h-full rounded-full transition-all duration-500"
                      style={{ width: `${aspect.percentage}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Written testimonials */}
        <div className="space-y-3 pt-2">
          <h4 className="font-bold text-xs text-gray-700">آراء ومراجعات الطلاب المباشرة:</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {ratingsGroup.studentVoice.map(voice => (
              <div key={voice.id} className="bg-white border rounded-2xl p-4 space-y-3 hover:shadow-sm transition">
                <div className="flex justify-between items-start">
                  <div>
                    <strong className="text-gray-800 text-xs block font-bold">{voice.name}</strong>
                    <span className="text-[10px] text-gray-400 block mt-0.5">{voice.role}</span>
                  </div>
                  <div className="flex text-yellow-450">
                    {Array.from({ length: voice.stars }).map((_, s) => (
                      <Star key={s} size={11} fill="currentColor" />
                    ))}
                  </div>
                </div>
                <p className="text-gray-600 text-[11px] leading-relaxed line-clamp-4 font-medium">
                  "{voice.text}"
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SECTION 15: 📈 STATISTICS & GRAPHS */}
      <div id="stats-charts-section" className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
        <div className="flex justify-between items-center border-b pb-4">
          <div>
            <h3 className="text-lg font-bold text-gray-905 flex items-center gap-2">
              <span className="text-xl">📈</span> الرسوم الإحصائية ومخرجات التعلم لدوراتك
            </h3>
            <p className="text-gray-500 text-xs mt-0.5">تحليل بياني لأداء طلاب المدارس في اختباراتك الفعالة ومعدلات تسليم التكاليف المدرسية.</p>
          </div>
          <span className="bg-indigo-50 text-indigo-750 text-xs font-bold px-3 py-1 rounded-lg flex items-center gap-1.5 border border-indigo-150">
            <TrendingUp size={14} /> فائق النشاط
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart 1: Student Exam Performance */}
          <div className="border border-gray-150 p-4 rounded-2xl bg-white space-y-3">
            <h4 className="font-extrabold text-xs text-gray-700">معدلات نتائج الطلاب التراكمية في الاختبارات الأخيرة (%):</h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={examPerformanceData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="scoreAvgGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} width={30} tickLine={false} />
                  <Tooltip contentStyle={{ fontSize: 11, borderRadius: 10, borderWidth: 1 }} />
                  <Area type="monotone" dataKey="scoreAvg" name="متوسط درجات الطلاب" stroke="#10b981" fillOpacity={1} fill="url(#scoreAvgGrad)" strokeWidth={2} />
                  <Line type="monotone" dataKey="targetAvg" name="الدرجة المعيارية" stroke="#6366f1" strokeDasharray="5 5" />
                  <Legend wrapperStyle={{ fontSize: 10, pt: 10 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Student Homework Submission Rate Progress */}
          <div className="border border-gray-150 p-4 rounded-2xl bg-white space-y-3">
            <h4 className="font-extrabold text-xs text-gray-700">مؤشر التزام الطلاب برفع واجباتهم وتكليفاتهم الأسبوعية (%):</h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={homeworkStatData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="week" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} width={30} tickLine={false} />
                  <Tooltip contentStyle={{ fontSize: 11, borderRadius: 10, borderWidth: 1 }} />
                  <Legend wrapperStyle={{ fontSize: 10, pt: 10 }} />
                  <Bar dataKey="submitted" name="نسبة التسليمات المنجزة" fill="#6366f1" radius={[4, 4, 0, 0]}>
                    {homeworkStatData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 4 ? '#10b981' : '#6366f1'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Dynamic Analytics highlights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-50 border p-4 rounded-xl flex items-center gap-3">
            <div className="w-9 h-9 bg-emerald-50 rounded-lg flex items-center justify-center text-emerald-700 font-extrabold">✓</div>
            <div>
              <span className="text-gray-500 text-[10px] block font-bold">الأكثر تميزاً في الحضور</span>
              <span className="text-xs font-bold text-gray-800">طالب ذكي المتميز (98%)</span>
            </div>
          </div>
          <div className="bg-slate-50 border p-4 rounded-xl flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center text-blue-700 font-extrabold">★</div>
            <div>
              <span className="text-gray-500 text-[10px] block font-bold">الاختبار الأكاديمي الأعلى</span>
              <span className="text-xs font-bold text-gray-800">الامتحان التجريبي AI (91%)</span>
            </div>
          </div>
          <div className="bg-slate-50 border p-4 rounded-xl flex items-center gap-3">
            <div className="w-9 h-9 bg-purple-50 rounded-lg flex items-center justify-center text-purple-700 font-extrabold">⊞</div>
            <div>
              <span className="text-gray-500 text-[10px] block font-bold">المادة العلمية الأعلى تسليماً</span>
              <span className="text-xs font-bold text-gray-800">الذكاء الاصطناعي والتوليد الذكي</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
