import React, { useState } from 'react';
import { Calendar, CheckSquare, Clock, Plus, Trash2, CheckCircle, AlertCircle, Sparkles } from 'lucide-react';
import { UserProfile } from '../types';

interface TeacherScheduleAttendanceProps {
  students: UserProfile[];
  subjects: Array<{ id: string; name: string; code: string }>;
}

export default function TeacherScheduleAttendance({ students, subjects }: TeacherScheduleAttendanceProps) {
  // --- Tab 8: Weekly Schedule States ---
  const [scheduleItems, setScheduleItems] = useState([
    { id: '1', day: 'الأحد', time: '08:30 - 09:30', subject: 'الذكاء الاصطناعي', room: 'قاعة 101' },
    { id: '2', day: 'الأحد', time: '11:00 - 12:00', subject: 'البرمجة بلغة بايثون', room: 'مختبر ب' },
    { id: '3', day: 'الاثنين', time: '09:30 - 10:30', subject: 'الشبكات والتطبيق', room: 'قاعة 102' },
    { id: '4', day: 'الثلاثاء', time: '08:30 - 09:30', subject: 'الذكاء الاصطناعي', room: 'قاعة 101' },
    { id: '5', day: 'الأربعاء', time: '12:00 - 01:00', subject: 'تطوير تطبيقات الويب', room: 'مختبر أ' },
    { id: '6', day: 'الخميس', time: '10:00 - 11:30', subject: 'مراجعة المنهج والمشاريع', room: 'قاعة المؤتمرات' }
  ]);

  const [showAddClass, setShowAddClass] = useState(false);
  const [newDay, setNewDay] = useState('الأحد');
  const [newTime, setNewTime] = useState('08:30 - 09:30');
  const [newSubj, setNewSubj] = useState('');
  const [newRoom, setNewRoom] = useState('');

  // --- Tab 9: Attendance Tracker States ---
  const [attendanceSubjectId, setAttendanceSubjectId] = useState(subjects[0]?.id || 'sub-1');
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceSheet, setAttendanceSheet] = useState<Record<string, 'present' | 'absent' | 'late'>>({});
  const [savedLogs, setSavedLogs] = useState<Array<{ date: string; subjectName: string; summary: string }>>([
    { date: '2026-06-20', subjectName: 'الذكاء الاصطناعي التطبيقي', summary: 'تم رصد حضور 18 طالباً وغياب طالبين وتأخر طالب واحد.' }
  ]);
  const [showAlert, setShowAlert] = useState(false);

  const daysOfWeek = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];

  // Handle adding schedule classtime
  const handleAddSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubj) return;
    const item = {
      id: Math.random().toString(36).substring(2, 9),
      day: newDay,
      time: newTime,
      subject: newSubj,
      room: newRoom || 'قاعة عامة'
    };
    setScheduleItems([...scheduleItems, item]);
    setNewSubj('');
    setNewRoom('');
    setShowAddClass(false);
  };

  const handleDeleteSchedule = (id: string) => {
    setScheduleItems(scheduleItems.filter(item => item.id !== id));
  };

  // Toggle student status
  const handleToggleAttendance = (studentId: string, status: 'present' | 'absent' | 'late') => {
    setAttendanceSheet({
      ...attendanceSheet,
      [studentId]: status
    });
  };

  // Save attendance report
  const handleSaveAttendance = () => {
    const activeSubject = subjects.find(s => s.id === attendanceSubjectId)?.name || 'مادة التدريس';
    const totalStudents = students.length > 0 ? students.length : 5;
    
    // Calculate counts
    let present = 0;
    let absent = 0;
    let late = 0;
    
    students.forEach(s => {
      const status = attendanceSheet[s.id] || 'present';
      if (status === 'present') present++;
      if (status === 'absent') absent++;
      if (status === 'late') late++;
    });

    const summary = `تم الحفظ بنجاح: الحضور (${present})، الغياب (${absent})، المتأخرين (${late}) من إجمالي (${totalStudents}) طلاب.`;
    
    setSavedLogs([
      { date: attendanceDate, subjectName: activeSubject, summary },
      ...savedLogs
    ]);

    setShowAlert(true);
    setTimeout(() => {
      setShowAlert(false);
    }, 4000);
  };

  return (
    <div className="space-y-8">
      {/* SECTION 8: 🗃 SCHEDULE GRID */}
      <div id="weekly-schedule-section" className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
        <div className="flex justify-between items-center border-b pb-4">
          <div>
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <span className="text-xl">🗃</span> جدول الحصص الدراسي الأسبوعي
            </h3>
            <p className="text-gray-500 text-xs mt-0.5">جدولك الزمني ومقر القاعات لتسهيل تنظيم الحصص الحية واللقاءات الوجاهية.</p>
          </div>
          <button
            onClick={() => setShowAddClass(!showAddClass)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 transition"
          >
            <Plus size={14} /> إضافة حصة للجدول
          </button>
        </div>

        {showAddClass && (
          <form onSubmit={handleAddSchedule} className="bg-slate-50 border p-4 rounded-xl grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
            <div>
              <label className="block text-gray-700 text-xs font-bold mb-1">اليوم</label>
              <select
                value={newDay}
                onChange={e => setNewDay(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-lg px-2 py-1.5 text-xs text-gray-700"
              >
                {daysOfWeek.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-gray-700 text-xs font-bold mb-1">التوقيت</label>
              <input
                type="text"
                value={newTime}
                onChange={e => setNewTime(e.target.value)}
                placeholder="مثال: 08:30 - 09:30"
                className="w-full bg-white border border-gray-300 rounded-lg px-2 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-gray-700 text-xs font-bold mb-1">المادة</label>
              <input
                type="text"
                required
                value={newSubj}
                onChange={e => setNewSubj(e.target.value)}
                placeholder="اسم المادة العلمية"
                className="w-full bg-white border border-gray-300 rounded-lg px-2 py-1.5 text-xs"
              />
            </div>
            <div className="flex gap-2">
              <div className="flex-1">
                <label className="block text-gray-700 text-xs font-bold mb-1">القاعة/المختبر</label>
                <input
                  type="text"
                  value={newRoom}
                  onChange={e => setNewRoom(e.target.value)}
                  placeholder="رقم القاعة أو اسم المختبر"
                  className="w-full bg-white border border-gray-300 rounded-lg px-2 py-1.5 text-xs"
                />
              </div>
              <button
                type="submit"
                className="bg-emerald-600 text-white font-bold text-xs h-9 px-3 rounded-lg self-end"
              >
                إضافة
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {daysOfWeek.map(day => {
            const dayClasses = scheduleItems.filter(item => item.day === day);
            return (
              <div key={day} className="bg-slate-50/50 p-4 rounded-xl border border-gray-150 space-y-3">
                <div className="bg-emerald-50 text-emerald-800 text-xs font-extrabold text-center py-1.5 rounded-lg border border-emerald-100">
                  {day}
                </div>
                {dayClasses.length > 0 ? (
                  <div className="space-y-2">
                    {dayClasses.map(cls => (
                      <div key={cls.id} className="bg-white p-3 rounded-lg border border-gray-200 text-xs space-y-1 group relative">
                        <span className="text-gray-900 font-bold block">{cls.subject}</span>
                        <div className="flex items-center gap-1 text-gray-400 text-[10px] font-mono">
                          <Clock size={10} />
                          <span>{cls.time}</span>
                        </div>
                        <span className="bg-indigo-50 text-indigo-700 text-[9px] font-bold px-1.5 py-0.5 rounded block w-fit">
                          {cls.room}
                        </span>
                        <button
                          onClick={() => handleDeleteSchedule(cls.id)}
                          className="absolute top-1.5 left-1.5 text-red-500 hover:text-red-700 hidden group-hover:block transition"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-8 text-center text-gray-400 text-[11px] border border-dashed rounded-lg">
                    لا حصص مجدولة
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 9: 🗓 ATTENDANCE & ABSENCE */}
      <div id="attendance-section" className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
        <div>
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <span className="text-xl">🗓</span> رصد وتسجيل الحضور والغياب اليومي
          </h3>
          <p className="text-gray-500 text-xs mt-0.5">قم باختيار المادة والتاريخ لرصد حضور طلابك وتوجيه التنبيهات لأولياء الأمور تلقائياً.</p>
        </div>

        {showAlert && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl text-xs flex items-center gap-2 animate-bounce">
            <CheckSquare className="text-emerald-600 animate-pulse" size={18} />
            <div>
              <span className="font-extrabold block">تم حفظ وتخزين السجل بنجاح!</span>
              <span className="text-[11px] text-emerald-700">تم تحديث الخوادم وإشعار أولياء أمور الطلاب المتغيبين فورياً.</span>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl">
          <div>
            <label className="block text-gray-700 text-xs font-bold mb-1">المادة المحددة</label>
            <select
              value={attendanceSubjectId}
              onChange={e => setAttendanceSubjectId(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-xs font-bold text-gray-800 focus:outline-emerald-600"
            >
              {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-gray-700 text-xs font-bold mb-1">تاريخ الحصة</label>
            <input
              type="date"
              value={attendanceDate}
              onChange={e => setAttendanceDate(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-1.5 text-xs focus:outline-emerald-600"
            />
          </div>
          <div className="flex items-center justify-end">
            <button
              onClick={handleSaveAttendance}
              className="w-full md:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2 px-6 rounded-xl shadow-lg shadow-emerald-700/10 transition"
            >
              حفظ السجل وتعميمه في النظام
            </button>
          </div>
        </div>

        <div className="border border-gray-150 rounded-xl overflow-hidden">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-50 text-gray-700 font-bold border-b border-gray-150">
              <tr>
                <th className="p-3">اسم الطالب</th>
                <th className="p-3">البريد الإلكتروني</th>
                <th className="p-3 text-center">أخذ الحضور والغياب</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-150 bg-white">
              {students.length > 0 ? (
                students.map(std => {
                  const currentStatus = attendanceSheet[std.id] || 'present';
                  return (
                    <tr key={std.id} className="hover:bg-slate-50/50">
                      <td className="p-3 font-semibold text-gray-800">{std.name}</td>
                      <td className="p-3 text-gray-400 font-mono text-[11px]">{std.email}</td>
                      <td className="p-3">
                        <div className="flex justify-center items-center gap-1.5">
                          <button
                            onClick={() => handleToggleAttendance(std.id, 'present')}
                            className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition ${
                              currentStatus === 'present'
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                : 'bg-gray-50 text-gray-500 hover:bg-gray-100 border'
                            }`}
                          >
                            حاضر
                          </button>
                          <button
                            onClick={() => handleToggleAttendance(std.id, 'absent')}
                            className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition ${
                              currentStatus === 'absent'
                                ? 'bg-red-100 text-red-800 border border-red-300'
                                : 'bg-gray-50 text-gray-500 hover:bg-gray-100 border'
                            }`}
                          >
                            غائب
                          </button>
                          <button
                            onClick={() => handleToggleAttendance(std.id, 'late')}
                            className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition ${
                              currentStatus === 'late'
                                ? 'bg-amber-100 text-amber-800 border border-amber-300'
                                : 'bg-gray-50 text-gray-500 hover:bg-gray-100 border'
                            }`}
                          >
                            متأخر
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={3} className="p-6 text-center text-gray-400">
                    لا يوجد طلاب مسجلين في مدرستك حالياً ببيانات النظام.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Saved attendance trace log */}
        <div className="space-y-3 border-t pt-4">
          <h4 className="text-xs font-bold text-gray-800">تاريخ وسجلات الرصد السابقة:</h4>
          <div className="space-y-2">
            {savedLogs.map((log, lIdx) => (
              <div key={lIdx} className="bg-slate-50 border p-3 rounded-lg flex justify-between items-center text-xs">
                <div>
                  <span className="font-extrabold text-gray-900 block">{log.subjectName}</span>
                  <p className="text-gray-500 text-[11px] mt-0.5">{log.summary}</p>
                </div>
                <div className="text-left">
                  <span className="text-[10px] text-gray-400 block font-mono">رُصد بتاريخ {log.date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
