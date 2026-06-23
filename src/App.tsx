/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  User, 
  LogOut, 
  Building2, 
  GraduationCap, 
  Library, 
  HeartHandshake, 
  Check, 
  Menu,
  BookOpen,
  Share2,
  Lock,
  Globe2,
  Sun,
  Moon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { dbService, checkAndSeedData } from './lib/dbService';
import { UserProfile, UserRole } from './types';

// Importing the modular Portals
import AdminPortal from './components/AdminPortal';
import SchoolPrincipalPortal from './components/SchoolPrincipalPortal';
import TeacherPortal from './components/TeacherPortal';
import StudentPortal from './components/StudentPortal';
import ParentPortal from './components/ParentPortal';
import AuthScreen from './components/AuthScreen';

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSwitchMenu, setShowSwitchMenu] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('school_dark_mode');
      return saved === 'true';
    }
    return false;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('school_dark_mode', 'true');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('school_dark_mode', 'false');
    }
  }, [darkMode]);

  useEffect(() => {
    const initApp = async () => {
      setLoading(true);
      try {
        // Seed database cache and replicate to Firestore collections if available
        await checkAndSeedData();
        
        // Retrieve all loaded profiles
        const allUsers = await dbService.getUsers();
        setUsers(allUsers);
        
        // Check local storage for persistent logged in user
        const savedUser = localStorage.getItem('school_logged_in_user');
        if (savedUser) {
          try {
            const parsed = JSON.parse(savedUser) as UserProfile;
            // Seek latest version from DB in case role or details updated
            const latest = allUsers.find(u => u.id === parsed.id);
            setCurrentUser(latest || parsed);
          } catch (_) {
            setCurrentUser(null);
          }
        } else {
          // Default to null to display the brand-new, professional login/registration experience
          setCurrentUser(null);
        }
      } catch (err) {
        console.error('Error during initial school seed:', err);
      } finally {
        setLoading(false);
      }
    };
    initApp();
  }, []);

  const handleSwitchUser = (user: UserProfile) => {
    setCurrentUser(user);
    localStorage.setItem('school_logged_in_user', JSON.stringify(user));
    setShowSwitchMenu(false);
    setIsMenuOpen(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center font-sans space-y-4">
        <div className="relative flex items-center justify-center">
          <div className="animate-ping absolute inline-flex h-12 w-12 rounded-full bg-teal-400 opacity-20"></div>
          <Library className="text-teal-700 animate-pulse relative" size={44} />
        </div>
        <h2 className="text-sm font-extrabold text-teal-900 tracking-wide">جاري بث البنية التحتية والبيانات الذكية...</h2>
        <p className="text-gray-400 text-xs">منصة إدارة المدارس والتحصيل العلمي الآمن</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-gray-900 flex flex-col font-sans selection:bg-teal-600 selection:text-white" dir="rtl">
      
      {/* Top Professional Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-100 shadow-sm transition">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo and branding */}
          <div className="flex items-center gap-2.5">
            <div className="bg-gradient-to-br from-teal-600 to-indigo-800 text-white p-2.5 rounded-xl shadow-md">
              <Library size={22} className="animate-pulse" />
            </div>
            <div>
              <span className="text-gray-900 font-black text-sm block tracking-tight">النظام التعليمي الذكي</span>
              <span className="text-teal-600 text-[10px] block font-semibold leading-none">مدعوم بـ Google Gemini Core AI</span>
            </div>
          </div>

          {/* Quick Active Portal Info & User Switcher */}
          <div className="flex items-center gap-2">
            
            {/* Dark Mode toggle button */}
            <button
              id="toggle-dark-mode"
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-750 dark:text-slate-100 transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer shadow-sm font-bold text-xs"
              title={darkMode ? "التبديل إلى الوضع المضيء" : "التبديل إلى الوضع المظلم"}
            >
              {darkMode ? (
                <>
                  <Sun size={15} className="text-amber-500 animate-pulse" />
                  <span className="hidden sm:inline">الوضع المضيء</span>
                </>
              ) : (
                <>
                  <Moon size={15} className="text-indigo-600" />
                  <span className="hidden sm:inline">الوضع المظلم</span>
                </>
              )}
            </button>

            {/* Persona Switch Trigger Menu */}
            <div className="relative">
              <button
                id="switcher-btn-click"
                onClick={() => setShowSwitchMenu(!showSwitchMenu)}
                className="bg-slate-50 hover:bg-slate-100 text-gray-800 border border-slate-200 px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
              >
                <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping"></div>
                <span>التبديل بين الصلاحيات 👤</span>
              </button>

              <AnimatePresence>
                {showSwitchMenu && (
                  <>
                    {/* Overlay mask */}
                    <div className="fixed inset-0 z-10" onClick={() => setShowSwitchMenu(false)}></div>
                    
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 12 }}
                      transition={{ duration: 0.15 }}
                      className="absolute left-0 mt-2 bg-white border border-slate-200 shadow-xl rounded-2xl p-4 w-72 z-20 space-y-3"
                    >
                      <div className="border-b pb-1">
                        <strong className="text-xs text-slate-800 block">اختر حساباً للمعاينة المباشرة:</strong>
                        <span className="text-[10px] text-gray-400">يمكنك محاكاة الأدوار الأربعة بالكامل</span>
                      </div>
                      <div className="space-y-1.5">
                        {users.map(u => (
                          <button
                            key={u.id}
                            onClick={() => handleSwitchUser(u)}
                            className={`w-full text-right p-2.5 rounded-xl block transition text-xs flex items-center gap-2.5 ${
                              currentUser?.id === u.id ? 'bg-teal-50 border border-teal-200' : 'hover:bg-slate-50'
                            }`}
                          >
                            <span className={`p-1.5 rounded-lg ${
                              u.role === UserRole.ADMIN ? 'bg-purple-100 text-purple-700' :
                              u.role === UserRole.PRINCIPAL ? 'bg-emerald-100 text-emerald-700' :
                              u.role === UserRole.TEACHER ? 'bg-teal-100 text-teal-700' :
                              u.role === UserRole.STUDENT ? 'bg-blue-100 text-blue-700' :
                              'bg-amber-100 text-amber-700'
                            }`}>
                              {u.role === UserRole.ADMIN ? <Building2 size={14} /> :
                               u.role === UserRole.PRINCIPAL ? <Sparkles size={14} /> :
                               u.role === UserRole.TEACHER ? <BookOpen size={14} /> :
                               u.role === UserRole.STUDENT ? <GraduationCap size={14} /> :
                               <HeartHandshake size={14} />}
                            </span>
                            <div>
                              <strong className="text-gray-900 block font-bold text-xs">{u.name}</strong>
                              <span className="text-[9px] text-gray-400 block font-mono">{u.email}</span>
                            </div>
                            {currentUser?.id === u.id && (
                              <Check size={14} className="text-teal-600 mr-auto" />
                            )}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* Current Person Indicator Card */}
            {currentUser && (
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex items-center gap-2 bg-slate-50 border border-slate-200 py-1.5 px-3 rounded-xl">
                  <span className={`w-2 px-1.5 py-1.5 rounded-full ${
                    currentUser.role === UserRole.ADMIN ? 'bg-purple-500' :
                    currentUser.role === UserRole.PRINCIPAL ? 'bg-emerald-500' :
                    currentUser.role === UserRole.TEACHER ? 'bg-teal-500' :
                    currentUser.role === UserRole.STUDENT ? 'bg-blue-500' :
                    'bg-amber-500'
                  }`}></span>
                  <span className="text-[11px] font-bold text-slate-800">
                    {currentUser.role === UserRole.ADMIN ? 'مدير النظام' :
                     currentUser.role === UserRole.PRINCIPAL ? 'مدير المدرسة' :
                     currentUser.role === UserRole.TEACHER ? 'معلم' :
                     currentUser.role === UserRole.STUDENT ? 'طالب' :
                     'ولي أمر'}
                  </span>
                  <span className="text-[10px] text-gray-300">|</span>
                  <span className="text-[11px] text-gray-600 font-semibold">{currentUser.name}</span>
                </div>

                <button
                  onClick={() => {
                    setCurrentUser(null);
                    localStorage.removeItem('school_logged_in_user');
                  }}
                  className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-205/60 px-3 py-2 rounded-xl text-[11px] font-bold transition flex items-center gap-1.5 cursor-pointer shadow-sm"
                  title="تسجيل الخروج"
                >
                  <LogOut size={14} />
                  <span className="hidden md:inline">خروج</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Container Layer */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentUser ? (
          <AnimatePresence mode="wait">
            <motion.div
              key={currentUser.role}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.25 }}
            >
              {currentUser.role === UserRole.ADMIN && (
                <AdminPortal currentUser={currentUser} />
              )}
              {currentUser.role === UserRole.PRINCIPAL && (
                <SchoolPrincipalPortal currentUser={currentUser} />
              )}
              {currentUser.role === UserRole.TEACHER && (
                <TeacherPortal currentUser={currentUser} />
              )}
              {currentUser.role === UserRole.STUDENT && (
                <StudentPortal currentUser={currentUser} />
              )}
              {currentUser.role === UserRole.PARENT && (
                <ParentPortal currentUser={currentUser} />
              )}
            </motion.div>
          </AnimatePresence>
        ) : (
          <AuthScreen 
            onLoginSuccess={(user) => {
              setCurrentUser(user);
              localStorage.setItem('school_logged_in_user', JSON.stringify(user));
            }}
            availableUsers={users}
          />
        )}
      </main>

      {/* Elegant Standard Bottom Information Footer */}
      <footer className="bg-white border-t border-slate-100 py-6 text-center text-xs text-gray-400 space-y-2">
        <div className="flex items-center justify-center gap-1.5 text-semibold">
          <Globe2 size={14} className="text-teal-600 animate-spin-slow" />
          <span>منصة التعليم الذكي المتكاملة للمؤسسات والمدارس الأهلية</span>
        </div>
        <p className="font-mono text-[10px]">نظام التشغيل الآمن 2026 © جميع الحقوق محفوظة لوزارة التعليم ومطوري الغد</p>
      </footer>
    </div>
  );
}
