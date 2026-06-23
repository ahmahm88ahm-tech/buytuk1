import React, { useState } from 'react';
import { Ticket, Plus, CheckCircle, MessagesSquare, Clock } from 'lucide-react';

interface SupportTicket {
  id: string;
  title: string;
  category: string;
  description: string;
  status: 'open' | 'resolved' | 'processing';
  createdAt: string;
  adminReply?: string;
}

export function SupportPanel() {
  const [tickets, setTickets] = useState<SupportTicket[]>([
    {
      id: 't-101',
      title: 'بطء في استدعاء إجابة المعلم الذكي',
      category: 'المساعد الذكي (AI)',
      description: 'أحياناً يأخذ المساعد الأكاديمي قرابة دقيقة لحساب فصول اللغة الإنجليزية واستخراج الإجابة الدقيقة من الكتاب المدرسي المرفوع.',
      status: 'resolved',
      createdAt: '2026-06-18T10:00:00.000Z',
      adminReply: 'مرحباً عزيزي الطالب المتفوق، لقد تم تحسين وتنشيط طبقة الكاشينج الذكية (Local Cache Layer) في متصفحك. الآن ستظهر الإجابات المكررة أو المحللة مسبقاً بشكل فوري جداً دون أي تأخير!'
    }
  ]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('المساعد الذكي (AI)');
  const [desc, setDesc] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !desc.trim()) return;

    const newTicket: SupportTicket = {
      id: `t-${Math.floor(Math.random() * 900) + 100}`,
      title: title.trim(),
      category,
      description: desc.trim(),
      status: 'processing',
      createdAt: new Date().toISOString()
    };

    setTickets([newTicket, ...tickets]);
    setTitle('');
    setDesc('');
    setSuccess(true);
    setTimeout(() => setSuccess(false), 4000);
  };

  return (
    <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm text-right space-y-6" dir="rtl">
      <div>
        <h3 className="font-extrabold text-teal-950 text-base flex items-center gap-2">
          🎫 بطاقات الدعم الفني والمساعدة المدرسية
        </h3>
        <p className="text-gray-500 text-xs mt-1">
          ارفع استفساراً فنياً أو تبليغاً بخصوص تصفح المنهج أو المساعد الأكاديمي، وسيجيب مهندسو النظام المباشرون فوراً.
        </p>
      </div>

      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-950 p-4 rounded-xl flex items-center gap-2 text-xs font-semibold">
          <CheckCircle className="text-emerald-700" size={16} /> تم فتح وقيد بطاقة الدعم بنجاح! جاري إحالتها للتدبيج البرمجي.
        </div>
      )}

      {/* Ticket Create Form */}
      <form onSubmit={handleSubmit} className="bg-gray-50 border border-gray-150 p-5 rounded-2xl space-y-4">
        <span className="text-xs font-extrabold text-gray-800 block">فتح بطاقة دعم جديدة ✉️</span>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] text-gray-500 font-bold mb-1">عنوان المشكلة</label>
            <input
              type="text"
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="مثال: لم تظهر علامة واجب الفيزياء الفصلي"
              className="w-full bg-white border text-xs focus:outline-teal-600 rounded-xl px-4 py-2.5"
            />
          </div>
          <div>
            <label className="block text-[11px] text-gray-500 font-bold mb-1">تصنيف المشكلة</label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="w-full bg-white border text-xs text-gray-800 font-semibold focus:outline-teal-600 rounded-xl px-3 py-2.5 cursor-pointer"
            >
              <option value="المساعد الذكي (AI)">المساعد الذكي (AI)</option>
              <option value="الامتحانات والاختبارات">الامتحانات والاختبارات</option>
              <option value="حلول الواجبات المدرسية">حلول الواجبات المدرسية</option>
              <option value="الدفع والاشتراكات الفائقة">الدفع والاشتراكات الفائقة</option>
              <option value="أخرى">أخرى</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-[11px] text-gray-500 font-bold mb-1">وصف تفصيلي</label>
          <textarea
            rows={3}
            required
            value={desc}
            onChange={e => setDesc(e.target.value)}
            placeholder="اكتب التوضيح تفصيلياً مع ذكر اسم المادة المتأثرة..."
            className="w-full bg-white border text-xs focus:outline-teal-600 rounded-xl p-3"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="bg-teal-700 hover:bg-teal-850 text-white font-bold text-xs px-5 py-2.5 rounded-xl flex items-center gap-1.5 transition cursor-pointer"
          >
            <Plus size={14} /> إنشاء وتقديم التذكرة
          </button>
        </div>
      </form>

      {/* Tickets List */}
      <div className="space-y-3">
        <h4 className="font-extrabold text-teal-950 text-xs">سجل طلبات الدعم المرفوعة ({tickets.length})</h4>
        {tickets.map(t => (
          <div key={t.id} className="bg-white border rounded-2xl p-4 space-y-3 shadow-none">
            <div className="flex justify-between items-center bg-gray-50/50 p-2 rounded-xl text-xs">
              <span className="font-mono text-[10px] text-gray-400">تذكرة رقم: #{t.id}</span>
              <div className="flex items-center gap-2">
                <span className="text-[10px] bg-teal-50 border border-teal-150 text-teal-900 px-2 py-0.5 rounded font-bold">
                  {t.category}
                </span>
                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                  t.status === 'resolved' ? 'bg-emerald-100 text-emerald-850' : 
                  t.status === 'processing' ? 'bg-amber-100 text-amber-900' : 'bg-rose-100 text-rose-800'
                }`}>
                  {t.status === 'resolved' ? 'تم الحل ومقفل' : 
                   t.status === 'processing' ? 'قيد المعالجة الإدارية' : 'مفتوحة'}
                </span>
              </div>
            </div>

            <h5 className="font-extrabold text-xs text-gray-950">{t.title}</h5>
            <p className="text-gray-500 text-[11px] leading-relaxed">{t.description}</p>

            {/* Admin Response */}
            {t.adminReply && (
              <div className="bg-teal-55/40 border border-teal-150/60 p-4 rounded-xl text-xs space-y-1">
                <span className="font-extrabold text-teal-950 block text-[11px]">رد مهندسي الدعم الفني:</span>
                <p className="text-gray-700 leading-relaxed text-[11px]">{t.adminReply}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
