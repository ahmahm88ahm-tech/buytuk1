/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  getDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where,
  onSnapshot
} from 'firebase/firestore';
import { db } from './firebase';
import { 
  UserProfile, 
  School, 
  Subject, 
  Exam, 
  ExamSubmission, 
  Homework, 
  HomeworkSubmission, 
  ChatMessage, 
  PaymentRecord,
  UserRole
} from '../types';

// Check if we use Firebase or fallback to LocalStorage
const USE_FIREBASE = true;

// Helper to handle local persistence caching
const getLocal = <T>(key: string): T[] => {
  const data = localStorage.getItem(`edu_${key}`);
  return data ? JSON.parse(data) : [];
};

const setLocal = <T>(key: string, data: T[]) => {
  localStorage.setItem(`edu_${key}`, JSON.stringify(data));
};

// Initial mock data to seed the platform so it looks fully populated immediately
const SEED_SCHOOLS: School[] = [
  {
    id: 'school-1',
    name: 'مدرسة التكنولوجيا التطبيقية النموذجية',
    code: 'TECH-2026',
    address: 'القاهرة، جمهورية مصر العربية - حي مدينة نصر',
    plan: 'premium',
    createdAt: new Date().toISOString()
  },
  {
    id: 'school-2',
    name: 'أكاديمية الأندلس الأهلية',
    code: 'AND-2026',
    address: 'الإسكندرية، جمهورية مصر العربية - حي الإبراهيمية',
    plan: 'free',
    createdAt: new Date().toISOString()
  }
];

const SEED_USERS: UserProfile[] = [
  {
    id: 'user-admin-buytuk',
    name: 'مدير النظام التنفيذي',
    email: 'ahmd@buytuk.com',
    password: 'buytuk9000',
    role: UserRole.ADMIN,
    schoolId: 'school-1',
    phone: '+20 100 000 0000',
    schoolName: 'مدرسة التكنولوجيا التطبيقية النموذجية',
    educationalStage: 'كليات'
  },
  {
    id: 'user-admin',
    name: 'المهندس أحمد الحربي',
    email: 'admin@edu.eg',
    password: '123456',
    role: UserRole.ADMIN,
    schoolId: 'school-1',
    phone: '+20 100 123 4567'
  },
  {
    id: 'user-principal',
    name: 'أ. عبدالرحمن الفيصل',
    email: 'principal@edu.eg',
    password: '123456',
    role: UserRole.PRINCIPAL,
    schoolId: 'school-1',
    phone: '+20 100 555 1212',
    schoolName: 'مدرسة التكنولوجيا التطبيقية النموذجية',
    educationalStage: 'ثانوية عامة'
  },
  {
    id: 'user-teacher',
    name: 'الأستاذ عماد الدين رشيد',
    email: 'teacher@edu.eg',
    password: '123456',
    role: UserRole.TEACHER,
    schoolId: 'school-1',
    phone: '+20 100 987 6543'
  },
  {
    id: 'user-student',
    name: 'طالب ذكي المتميز',
    email: 'student@edu.eg',
    password: '123456',
    role: UserRole.STUDENT,
    schoolId: 'school-1',
    phone: '+20 100 555 5555',
    gradeLevel: 'الصف الأول الثانوي'
  },
  {
    id: 'user-parent',
    name: 'السيد بو طالب الموقر',
    email: 'parent@edu.eg',
    password: '123456',
    role: UserRole.PARENT,
    schoolId: 'school-1',
    phone: '+20 100 666 6666',
    studentIds: ['user-student']
  }
];

const SEED_SUBJECTS: Subject[] = [
  {
    id: 'sub-1',
    name: 'مبادئ الذكاء الاصطناعي وتعلم الآلة',
    code: 'AI-101',
    teacherId: 'user-teacher',
    teacherName: 'الأستاذ عماد الدين رشيد',
    schoolId: 'school-1',
    gradeLevel: 'الصف الأول الثانوي',
    description: 'مادة تمهيدية لتعليم الطلاب أسس الذكاء الاصطناعي والشبكات العصبية وصناعة الوكلاء الأذكياء.',
    materials: [
      {
        id: 'mat-1',
        title: 'مقدمة في الذكاء الاصطناعي التوليدي',
        type: 'video',
        url: 'https://www.w3schools.com/html/mov_bbb.mp4',
        uploadDate: new Date().toISOString()
      },
      {
        id: 'mat-2',
        title: 'كتيب الدليل الشامل لشبكات التعلم العميق.pdf',
        type: 'pdf',
        url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        uploadDate: new Date().toISOString()
      }
    ]
  },
  {
    id: 'sub-2',
    name: 'برمجة الويب بلغة جافا سكريبت والداتا بيز',
    code: 'JS-202',
    teacherId: 'user-teacher',
    teacherName: 'الأستاذ عماد الدين رشيد',
    schoolId: 'school-1',
    gradeLevel: 'الصف الأول الثانوي',
    description: 'تعلم بناء تطبيقات الويب المتكاملة مع قواعد البيانات وعمل واجهات تفاعلية.',
    materials: [
      {
        id: 'mat-3',
        title: 'شرح معمارية خادم الويب Express.js',
        type: 'audio',
        url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
        uploadDate: new Date().toISOString()
      }
    ]
  }
];

const SEED_EXAMS: Exam[] = [
  {
    id: 'exam-1',
    title: 'امتحان اللغة العربية الفني الأول',
    subjectId: 'sub-1',
    teacherId: 'user-teacher',
    duration: 30,
    examDate: '2026-06-21',
    examTime: '08:00',
    createdAt: new Date().toISOString(),
    isAiGenerated: false,
    questions: [
      {
        id: 'q-lh-1',
        text: 'ما هي أركان التشبيه الأربعة في اللغة البلاغية العربية الفصحى؟',
        type: 'mcq',
        options: [
          'المشبه، المشبه به، أداة التشبيه، ووجه الشبه',
          'الخبر والإنشاء والمجاز والاستعارة المكنية',
          'الفاعل والمفعول به والتمييز والمنادى الغالب',
          'اسم كأن وخبرها والضمير المستتر تقديره'
        ],
        correctAnswer: 'المشبه، المشبه به، أداة التشبيه، ووجه الشبه'
      }
    ]
  },
  {
    id: 'exam-2',
    title: 'كويز مهارات البرمجة بالـ Python والذكاء الاصطناعي',
    subjectId: 'sub-1',
    teacherId: 'user-teacher',
    duration: 240, // 4 hours
    examDate: '2026-06-22',
    examTime: '01:00', // Active since local time is 02:54
    createdAt: new Date().toISOString(),
    isAiGenerated: true,
    questions: [
      {
        id: 'q-py-1',
        text: 'ما هي الميزانية أو الميزة الأساسية لاستخدام القوائم (Lists) في بايثون مقارنة بالمجموعات (Tuples)؟',
        type: 'mcq',
        options: [
          'القوائم قابلة للتعديل والتبديل (Mutable) بينما المجموعات ثابتة ومحمية (Immutable)',
          'المجموعات تستهلك ذاكرة أكبر بكثير وتدعم الحذف المباشر لجميع الحروف',
          'القوائم لا تقبل التكرار إطلاقاً بينما تقبله القواميس والعدادات الذكية',
          'المجموعات لا تملك دليلاً رقمياً للفهرسة العكسية'
        ],
        correctAnswer: 'القوائم قابلة للتعديل والتبديل (Mutable) بينما المجموعات ثابتة ومحمية (Immutable)'
      },
      {
        id: 'q-py-2',
        text: 'اذكر استخداماً واحداً لبنية التكرار والشرط البرمجية بالبايثون مع مثال.',
        type: 'essay',
        correctAnswer: 'تستخدم بنى التكرار مثل if-else و for loop للمرور على عناصر مصفوفة وتصفيتها وفقاً لشرط معين.'
      }
    ]
  },
  {
    id: 'exam-3',
    title: 'اختبار الفيزياء والميكانيكا الدوري الثاني',
    subjectId: 'sub-1',
    teacherId: 'user-teacher',
    duration: 60,
    examDate: '2026-06-25',
    examTime: '11:00',
    createdAt: new Date().toISOString(),
    isAiGenerated: false,
    questions: [
      {
        id: 'q-ph-1',
        text: 'ما هو نص قانون نيوتن الثاني في الحركة والميكانيكا التطبيقية؟',
        type: 'mcq',
        options: [
          'القوة تساوي تسارع الجسم مضروباً في كتلته الكلية (F = m * a)',
          'لكل فعل رد فعل مساوٍ له في المقدار ومعاكس له في الاتجاه',
          'يظل الجسم الساكن ساكناً والجسم المتحرك متحركاً ما لم تؤثر عليه قوة خارجية',
          'تتناسب طاقة الغازات طردياً مع مربع الحجم الخطي في الدورة'
        ],
        correctAnswer: 'القوة تساوي تسارع الجسم مضروباً في كتلته الكلية (F = m * a)'
      }
    ]
  }
];

const SEED_SUBMISSIONS: ExamSubmission[] = [
  {
    id: 'subm-1',
    examId: 'exam-1',
    examTitle: 'امتحان اللغة العربية الفني الأول',
    studentId: 'user-student',
    studentName: 'طالب ذكي المتميز',
    subjectId: 'sub-1',
    answers: {
      'q-lh-1': 'المشبه، المشبه به، أداة التشبيه، ووجه الشبه'
    },
    score: 1,
    maxScore: 1,
    submittedAt: new Date().toISOString(),
    feedback: 'أحسنت! إجابة ممتازة وفهم راقي للبلاغة العربية.'
  }
];

const SEED_HOMEWORKS: Homework[] = [
  {
    id: 'hw-1',
    title: 'الواجب الأول: تصميم واجهة باستخدام تيلويند',
    instructions: 'يرجى تصميم صفحة تسجيل دخول متكاملة ومتناسقة في الألوان وتدعم الوضع الليلي وإرسال الكود كملف نصي.',
    subjectId: 'sub-2',
    teacherId: 'user-teacher',
    dueDate: new Date(Date.now() + 86400000 * 3).toISOString() // 3 days from now
  }
];

const SEED_HW_SUBMISSIONS: HomeworkSubmission[] = [
  {
    id: 'hws-1',
    homeworkId: 'hw-1',
    homeworkTitle: 'الواجب الأول: تصميم واجهة باستخدام تيلويند',
    studentId: 'user-student',
    studentName: 'طالب ذكي المتميز',
    content: 'قمت بإنشاء الواجهة مع تأثيرات Hover وحركات أنيقة باستخدام فريم ورك Framer Motion وتناسق لوني مميز.',
    submittedAt: new Date().toISOString(),
    grade: 95,
    feedback: 'سلمت يمينك، تصميمك ذو ذوق رائع ولغة بصرية متجانسة جداً!'
  }
];

const SEED_CHATS: ChatMessage[] = [
  {
    id: 'msg-1',
    senderId: 'user-teacher',
    senderName: 'الأستاذ عماد الدين رشيد',
    senderRole: UserRole.TEACHER,
    receiverId: 'user-student',
    text: 'مرحباً يا طالب، لقد تم تصحيح واجبك الأخير وكان رائعاً جداً. استمر في هذا الإبداع!',
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    id: 'msg-2',
    senderId: 'user-student',
    senderName: 'طالب ذكي المتميز',
    senderRole: UserRole.STUDENT,
    receiverId: 'user-teacher',
    text: 'شكراً جزيلاً لك يا أستاذ. دعمكم وتوجيهاتكم هي أساس نجاحنا في هذه المواد المستجدة.',
    timestamp: new Date(Date.now() - 3600000).toISOString()
  }
];

const SEED_PAYMENTS: PaymentRecord[] = [
  {
    id: 'pay-1',
    schoolId: 'school-1',
    schoolName: 'مدرسة التكنولوجيا التطبيقية النموذجية',
    amount: 1500,
    status: 'completed',
    date: new Date(Date.now() - 86400000 * 5).toISOString(),
    txHash: 'ch_3M2h6Z2eZvKYlo2C8rL7Pzx9'
  }
];

// Initialize mock data in localstorage if not present
export const checkAndSeedData = async () => {
  try {
    const schools = getLocal<School>('schools');
    if (schools.length === 0) {
      setLocal('schools', SEED_SCHOOLS);
      setLocal('users', SEED_USERS);
      setLocal('subjects', SEED_SUBJECTS);
      setLocal('exams', SEED_EXAMS);
      setLocal('submissions', SEED_SUBMISSIONS);
      setLocal('homeworks', SEED_HOMEWORKS);
      setLocal('hw_submissions', SEED_HW_SUBMISSIONS);
      setLocal('chats', SEED_CHATS);
      setLocal('payments', SEED_PAYMENTS);
      
      // Also write directly to Firebase in secondary background mode
      if (USE_FIREBASE) {
        for (const school of SEED_SCHOOLS) {
          await setDoc(doc(db, 'schools', school.id), school).catch(() => {});
        }
        for (const user of SEED_USERS) {
          await setDoc(doc(db, 'users', user.id), user).catch(() => {});
        }
        for (const sub of SEED_SUBJECTS) {
          await setDoc(doc(db, 'subjects', sub.id), sub).catch(() => {});
        }
        for (const exam of SEED_EXAMS) {
          await setDoc(doc(db, 'exams', exam.id), exam).catch(() => {});
        }
        for (const subm of SEED_SUBMISSIONS) {
          await setDoc(doc(db, 'submissions', subm.id), subm).catch(() => {});
        }
        for (const hw of SEED_HOMEWORKS) {
          await setDoc(doc(db, 'homeworks', hw.id), hw).catch(() => {});
        }
        for (const hws of SEED_HW_SUBMISSIONS) {
          await setDoc(doc(db, 'hw_submissions', hws.id), hws).catch(() => {});
        }
        for (const chat of SEED_CHATS) {
          await setDoc(doc(db, 'chats', chat.id), chat).catch(() => {});
        }
        for (const pay of SEED_PAYMENTS) {
          await setDoc(doc(db, 'payments', pay.id), pay).catch(() => {});
        }
      }
    } else {
      const currUsers = getLocal<UserProfile>('users');
      if (currUsers.length > 0 && !currUsers.some(u => u.role === UserRole.PRINCIPAL)) {
        const principalUser = SEED_USERS.find(u => u.role === UserRole.PRINCIPAL);
        if (principalUser) {
          currUsers.push(principalUser);
          setLocal('users', currUsers);
          if (USE_FIREBASE) {
            await setDoc(doc(db, 'users', principalUser.id), principalUser).catch(() => {});
          }
        }
      }
    }
  } catch (error) {
    console.warn('Firebase seeding failed/not fully initialized, running with local storage cache seamlessly.', error);
  }
};

// Data retrieval and modification methods with Firestore transparent replication
export const dbService = {
  // --- Schools ---
  getSchools: async (): Promise<School[]> => {
    try {
      const snap = await getDocs(collection(db, 'schools'));
      if (!snap.empty) {
        const schools: School[] = [];
        snap.forEach(d => schools.push(d.data() as School));
        setLocal('schools', schools);
        return schools;
      }
    } catch {}
    return getLocal<School>('schools');
  },

  addSchool: async (school: Omit<School, 'id' | 'createdAt'>): Promise<School> => {
    const id = 'school-' + Math.random().toString(36).substring(2, 9);
    const newSchool: School = {
      ...school,
      id,
      createdAt: new Date().toISOString()
    };
    try {
      await setDoc(doc(db, 'schools', id), newSchool);
    } catch {}
    const schools = getLocal<School>('schools');
    schools.push(newSchool);
    setLocal('schools', schools);
    return newSchool;
  },

  updateSchool: async (id: string, updates: Partial<School>): Promise<void> => {
    try {
      await updateDoc(doc(db, 'schools', id), updates);
    } catch {}
    const schools = getLocal<School>('schools');
    const updated = schools.map(s => s.id === id ? { ...s, ...updates } : s);
    setLocal('schools', updated);
  },

  // --- Users ---
  getUsers: async (): Promise<UserProfile[]> => {
    try {
      const snap = await getDocs(collection(db, 'users'));
      if (!snap.empty) {
        const users: UserProfile[] = [];
        snap.forEach(d => users.push(d.data() as UserProfile));
        setLocal('users', users);
        return users;
      }
    } catch {}
    return getLocal<UserProfile>('users');
  },

  addUser: async (userProfile: Omit<UserProfile, 'id'>): Promise<UserProfile> => {
    const id = 'user-' + Math.random().toString(36).substring(2, 9);
    const newUser: UserProfile = { ...userProfile, id };
    try {
      await setDoc(doc(db, 'users', id), newUser);
    } catch {}
    const users = getLocal<UserProfile>('users');
    users.push(newUser);
    setLocal('users', users);
    return newUser;
  },

  updateUser: async (id: string, updates: Partial<UserProfile>): Promise<void> => {
    try {
      await updateDoc(doc(db, 'users', id), updates);
    } catch {}
    const users = getLocal<UserProfile>('users');
    const updated = users.map(u => u.id === id ? { ...u, ...updates } : u);
    setLocal('users', updated);
  },

  // --- Subjects ---
  getSubjects: async (): Promise<Subject[]> => {
    try {
      const snap = await getDocs(collection(db, 'subjects'));
      if (!snap.empty) {
        const subjects: Subject[] = [];
        snap.forEach(d => subjects.push(d.data() as Subject));
        setLocal('subjects', subjects);
        return subjects;
      }
    } catch {}
    return getLocal<Subject>('subjects');
  },

  addSubject: async (subject: Omit<Subject, 'id'>): Promise<Subject> => {
    const id = 'sub-' + Math.random().toString(36).substring(2, 9);
    const newSub: Subject = { ...subject, id, materials: [] };
    try {
      await setDoc(doc(db, 'subjects', id), newSub);
    } catch {}
    const subjects = getLocal<Subject>('subjects');
    subjects.push(newSub);
    setLocal('subjects', subjects);
    return newSub;
  },

  addMaterial: async (subjectId: string, material: Omit<Subject['materials'][number], 'id' | 'uploadDate'>): Promise<void> => {
    const id = 'mat-' + Math.random().toString(36).substring(2, 9);
    const newMat = { ...material, id, uploadDate: new Date().toISOString() };
    
    const subjects = getLocal<Subject>('subjects');
    const subjectIndex = subjects.findIndex(s => s.id === subjectId);
    if (subjectIndex !== -1) {
      const currentMaterials = subjects[subjectIndex].materials || [];
      const updatedMaterials = [...currentMaterials, newMat];
      subjects[subjectIndex].materials = updatedMaterials;
      setLocal('subjects', subjects);
      
      try {
        await updateDoc(doc(db, 'subjects', subjectId), { materials: updatedMaterials });
      } catch {}
    }
  },

  updateSubject: async (id: string, updates: Partial<Subject>): Promise<void> => {
    try {
      await updateDoc(doc(db, 'subjects', id), updates);
    } catch {}
    const subjects = getLocal<Subject>('subjects');
    const updated = subjects.map(s => s.id === id ? { ...s, ...updates } : s);
    setLocal('subjects', updated);
  },

  // --- Exams ---
  getExams: async (): Promise<Exam[]> => {
    try {
      const snap = await getDocs(collection(db, 'exams'));
      if (!snap.empty) {
        const exams: Exam[] = [];
        snap.forEach(d => exams.push(d.data() as Exam));
        setLocal('exams', exams);
        return exams;
      }
    } catch {}
    return getLocal<Exam>('exams');
  },

  addExam: async (exam: Omit<Exam, 'id' | 'createdAt'>): Promise<Exam> => {
    const id = 'exam-' + Math.random().toString(36).substring(2, 9);
    const newExam: Exam = { ...exam, id, createdAt: new Date().toISOString() };
    try {
      await setDoc(doc(db, 'exams', id), newExam);
    } catch {}
    const list = getLocal<Exam>('exams');
    list.push(newExam);
    setLocal('exams', list);
    return newExam;
  },

  // --- Exam Submissions ---
  getExamSubmissions: async (): Promise<ExamSubmission[]> => {
    try {
      const snap = await getDocs(collection(db, 'submissions'));
      if (!snap.empty) {
        const list: ExamSubmission[] = [];
        snap.forEach(d => list.push(d.data() as ExamSubmission));
        setLocal('submissions', list);
        return list;
      }
    } catch {}
    return getLocal<ExamSubmission>('submissions');
  },

  addExamSubmission: async (sub: Omit<ExamSubmission, 'id' | 'submittedAt'>): Promise<ExamSubmission> => {
    const id = 'subm-' + Math.random().toString(36).substring(2, 9);
    const newSubmission: ExamSubmission = { ...sub, id, submittedAt: new Date().toISOString() };
    try {
      await setDoc(doc(db, 'submissions', id), newSubmission);
    } catch {}
    const list = getLocal<ExamSubmission>('submissions');
    list.push(newSubmission);
    setLocal('submissions', list);
    return newSubmission;
  },

  gradeSubmission: async (id: string, score: number, feedback: string): Promise<void> => {
    try {
      await updateDoc(doc(db, 'submissions', id), { score, feedback });
    } catch {}
    const list = getLocal<ExamSubmission>('submissions');
    const updated = list.map(item => item.id === id ? { ...item, score, feedback } : item);
    setLocal('submissions', updated);
  },

  // --- Homeworks ---
  getHomeworks: async (): Promise<Homework[]> => {
    try {
      const snap = await getDocs(collection(db, 'homeworks'));
      if (!snap.empty) {
        const list: Homework[] = [];
        snap.forEach(d => list.push(d.data() as Homework));
        setLocal('homeworks', list);
        return list;
      }
    } catch {}
    return getLocal<Homework>('homeworks');
  },

  addHomework: async (hw: Omit<Homework, 'id'>): Promise<Homework> => {
    const id = 'hw-' + Math.random().toString(36).substring(2, 9);
    const newHw: Homework = { ...hw, id };
    try {
      await setDoc(doc(db, 'homeworks', id), newHw);
    } catch {}
    const list = getLocal<Homework>('homeworks');
    list.push(newHw);
    setLocal('homeworks', list);
    return newHw;
  },

  // --- Homework Submissions ---
  getHomeworkSubmissions: async (): Promise<HomeworkSubmission[]> => {
    try {
      const snap = await getDocs(collection(db, 'hw_submissions'));
      if (!snap.empty) {
        const list: HomeworkSubmission[] = [];
        snap.forEach(d => list.push(d.data() as HomeworkSubmission));
        setLocal('hw_submissions', list);
        return list;
      }
    } catch {}
    return getLocal<HomeworkSubmission>('hw_submissions');
  },

  submitHomework: async (sub: Omit<HomeworkSubmission, 'id' | 'submittedAt'>): Promise<HomeworkSubmission> => {
    const id = 'hws-' + Math.random().toString(36).substring(2, 9);
    const newSub: HomeworkSubmission = { ...sub, id, submittedAt: new Date().toISOString() };
    try {
      await setDoc(doc(db, 'hw_submissions', id), newSub);
    } catch {}
    const list = getLocal<HomeworkSubmission>('hw_submissions');
    list.push(newSub);
    setLocal('hw_submissions', list);
    return newSub;
  },

  gradeHomework: async (id: string, grade: number, feedback: string): Promise<void> => {
    try {
      await updateDoc(doc(db, 'hw_submissions', id), { grade, feedback });
    } catch {}
    const list = getLocal<HomeworkSubmission>('hw_submissions');
    const updated = list.map(item => item.id === id ? { ...item, grade, feedback } : item);
    setLocal('hw_submissions', updated);
  },

  // --- Chats / Messages ---
  getChats: async (): Promise<ChatMessage[]> => {
    try {
      const snap = await getDocs(collection(db, 'chats'));
      if (!snap.empty) {
        const list: ChatMessage[] = [];
        snap.forEach(d => list.push(d.data() as ChatMessage));
        // Sort by timestamp asc
        list.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
        setLocal('chats', list);
        return list;
      }
    } catch {}
    return getLocal<ChatMessage>('chats').sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  },

  sendChatMessage: async (senderId: string, senderName: string, senderRole: UserRole, receiverId: string, text: string): Promise<ChatMessage> => {
    const id = 'msg-' + Math.random().toString(36).substring(2, 9);
    const newMsg: ChatMessage = {
      id,
      senderId,
      senderName,
      senderRole,
      receiverId,
      text,
      timestamp: new Date().toISOString()
    };
    try {
      await setDoc(doc(db, 'chats', id), newMsg);
    } catch {}
    const list = getLocal<ChatMessage>('chats');
    list.push(newMsg);
    setLocal('chats', list);
    return newMsg;
  },

  // --- Payments ---
  getPayments: async (): Promise<PaymentRecord[]> => {
    try {
      const snap = await getDocs(collection(db, 'payments'));
      if (!snap.empty) {
        const list: PaymentRecord[] = [];
        snap.forEach(d => list.push(d.data() as PaymentRecord));
        setLocal('payments', list);
        return list;
      }
    } catch {}
    return getLocal<PaymentRecord>('payments');
  },

  addPayment: async (payment: Omit<PaymentRecord, 'id' | 'date'>): Promise<PaymentRecord> => {
    const id = 'pay-' + Math.random().toString(36).substring(2, 9);
    const newPay: PaymentRecord = {
      ...payment,
      id,
      date: new Date().toISOString()
    };
    try {
      await setDoc(doc(db, 'payments', id), newPay);
    } catch {}
    const list = getLocal<PaymentRecord>('payments');
    list.push(newPay);
    setLocal('payments', list);
    return newPay;
  },

  // --- Deletion Helpers ---
  deleteSubject: async (id: string): Promise<void> => {
    try {
      await deleteDoc(doc(db, 'subjects', id));
    } catch {}
    const list = getLocal<Subject>('subjects');
    const updated = list.filter(item => item.id !== id);
    setLocal('subjects', updated);
  },

  deleteUser: async (id: string): Promise<void> => {
    try {
      await deleteDoc(doc(db, 'users', id));
    } catch {}
    const list = getLocal<UserProfile>('users');
    const updated = list.filter(item => item.id !== id);
    setLocal('users', updated);
  }
};
