import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Search, Edit3, Save } from 'lucide-react';

interface Note {
  id: string;
  title: string;
  content: string;
  color: string;
  createdAt: string;
}

const NOTE_COLORS = [
  'bg-amber-100 hover:bg-amber-200 border-amber-200 text-amber-900',
  'bg-emerald-100 hover:bg-emerald-200 border-emerald-200 text-emerald-900',
  'bg-sky-100 hover:bg-sky-200 border-sky-200 text-sky-900',
  'bg-purple-100 hover:bg-purple-200 border-purple-200 text-purple-900',
  'bg-rose-100 hover:bg-rose-200 border-rose-200 text-rose-900'
];

export function StudentNotes({ studentId }: { studentId: string }) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [selectedColor, setSelectedColor] = useState(NOTE_COLORS[0]);

  useEffect(() => {
    const cached = localStorage.getItem(`edu_notes_${studentId}`);
    if (cached) {
      setNotes(JSON.parse(cached));
    } else {
      // Seed some helpful notes
      const initialNotes: Note[] = [
        {
          id: 'note-1',
          title: 'خطة مراجعة مادة البرمجة 🐍',
          content: 'التركيز على قواعد البيانات واستعلامات SELECT و JOIN، ومراجعة خواص الكائنات والوراثة في بايثون.',
          color: 'bg-emerald-100 border-emerald-200 text-emerald-900',
          createdAt: new Date().toISOString()
        },
        {
          id: 'note-2',
          title: 'تأكيده قبل اختبار الفيزياء 📐',
          content: 'مراجعة قوانين كبلر وقوانين نيوتن للحركة الدائرية المنتظمة. تذكر مراجعة العلاقة الطردية والعكسية لثابت الجاذبية.',
          color: 'bg-amber-100 border-amber-200 text-amber-900',
          createdAt: new Date().toISOString()
        }
      ];
      setNotes(initialNotes);
      localStorage.setItem(`edu_notes_${studentId}`, JSON.stringify(initialNotes));
    }
  }, [studentId]);

  const saveNotesToLocal = (updated: Note[]) => {
    setNotes(updated);
    localStorage.setItem(`edu_notes_${studentId}`, JSON.stringify(updated));
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    const noteItem: Note = {
      id: `note-${Date.now()}`,
      title: newTitle.trim(),
      content: newContent.trim(),
      color: selectedColor,
      createdAt: new Date().toISOString()
    };

    const updated = [noteItem, ...notes];
    saveNotesToLocal(updated);
    setNewTitle('');
    setNewContent('');
  };

  const handleDeleteNote = (id: string) => {
    const updated = notes.filter(n => n.id !== id);
    saveNotesToLocal(updated);
  };

  const filteredNotes = notes.filter(n => 
    n.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    n.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 text-right" dir="rtl">
      {/* Container */}
      <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4">
        <h3 className="font-extrabold text-teal-950 text-base flex items-center gap-2">
          📓 مذكراتي الدراسية الشخصية
        </h3>
        <p className="text-gray-500 text-xs">
          اكتب وحصّن ملاحظاتك الأكاديمية وراجعها باستمرار لتثبيت المعرفة وحل الواجبات اليومية.
        </p>

        {/* Create Note Input Form */}
        <form onSubmit={handleAddNote} className="bg-gray-50 border border-gray-150 p-5 rounded-2xl space-y-4">
          <span className="text-xs font-bold text-gray-700 block">تدوين ملاحظة سريعة جديدة ✨</span>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              required
              value={newTitle}
              onChange={e => setNewTitle(e.target.value)}
              placeholder="عنوان الموضوع (مثلاً: أفكار بحث الأحياء)"
              className="bg-white border text-xs focus:outline-teal-600 rounded-xl px-4 py-2.5"
            />
            {/* Choose note color */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-gray-400 font-semibold pl-1">اختر اللون:</span>
              <div className="flex gap-1.5">
                {NOTE_COLORS.map((clr, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedColor(clr)}
                    className={`w-6 h-6 rounded-full border-2 cursor-pointer transition ${clr.split(' ')[0]} ${selectedColor === clr ? 'border-teal-700 scale-110 shadow-sm' : 'border-transparent'}`}
                  />
                ))}
              </div>
            </div>
          </div>

          <textarea
            rows={2}
            required
            value={newContent}
            onChange={e => setNewContent(e.target.value)}
            placeholder="اكتب تفاصيل الملاحظة أو معادلات معقدة، أو خطوات المراجعة الهامة هنا..."
            className="w-full bg-white border text-xs focus:outline-teal-600 rounded-xl p-3"
          />

          <div className="flex justify-end">
            <button
              type="submit"
              className="bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs px-5 py-2.5 rounded-xl flex items-center gap-1.5 transition"
            >
              <Plus size={14} /> حفظ الملاحظة بالمنصة
            </button>
          </div>
        </form>
      </div>

      {/* List and Search */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
          <h4 className="font-extrabold text-teal-950 text-sm">مجموعة الملاحظات المدونة ({filteredNotes.length})</h4>
          
          <div className="relative w-full md:w-72">
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="ابحث عن ملاحظة معقدة..."
              className="w-full bg-white border border-gray-200 text-xs focus:outline-teal-600 rounded-xl pr-9 pl-4 py-2 text-right"
            />
            <Search size={14} className="absolute right-3 top-2.5 text-gray-400" />
          </div>
        </div>

        {filteredNotes.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center text-gray-400 border border-gray-50 text-xs">
            {searchQuery ? 'لم نجد أي ملاحظات مطابقة لبحثك الأكاديمي.' : 'لا توجد ملاحظات عامة في مذكرتك بعد. ابدأ بكتابة ملاحظاتك الأولى بالأعلى!'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredNotes.map(note => (
              <div key={note.id} className={`p-5 rounded-2xl border-l-4 shadow-sm transition flex flex-col justify-between ${note.color}`}>
                <div>
                  <div className="flex justify-between items-start pb-2 border-b border-black/5 mb-3">
                    <strong className="font-extrabold text-xs">{note.title}</strong>
                    <button
                      type="button"
                      onClick={() => handleDeleteNote(note.id)}
                      className="text-black/40 hover:text-red-700 p-1 rounded-lg transition"
                      title="حذف الملاحظة"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                  <p className="text-[11px] leading-relaxed whitespace-pre-line text-black/80">{note.content}</p>
                </div>
                <div className="text-[9px] text-black/40 mt-4 text-left font-mono">
                  تم التدوين في: {new Date(note.createdAt).toLocaleDateString('ar-SA')}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
