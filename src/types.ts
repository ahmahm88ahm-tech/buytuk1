/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum UserRole {
  ADMIN = 'admin',
  PRINCIPAL = 'principal',
  TEACHER = 'teacher',
  STUDENT = 'student',
  PARENT = 'parent'
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  schoolId: string;
  phone?: string;
  studentIds?: string[]; // For parents, monitoring multiple children
  gradeLevel?: string; // For students
  schoolName?: string;
  educationalStage?: string;
  password?: string;
}

export interface School {
  id: string;
  name: string;
  code: string;
  address: string;
  plan: 'free' | 'premium';
  createdAt: string;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  teacherId: string;
  teacherName: string;
  schoolId: string;
  gradeLevel: string;
  description?: string;
  materials?: Material[];
  textbookContent?: string;
}

export interface Material {
  id: string;
  title: string;
  type: 'video' | 'pdf' | 'audio' | 'link';
  url: string;
  uploadDate: string;
}

export interface Question {
  id: string;
  text: string;
  type: 'mcq' | 'matching' | 'essay';
  options?: string[]; // for MCQ
  correctAnswer: string;
}

export interface Exam {
  id: string;
  title: string;
  subjectId: string;
  teacherId: string;
  duration: number; // in minutes
  questions: Question[];
  createdAt: string;
  isAiGenerated?: boolean;
  examDate?: string; // YYYY-MM-DD
  examTime?: string; // HH:MM (24-hour style)
}

export interface ExamSubmission {
  id: string;
  examId: string;
  examTitle: string;
  studentId: string;
  studentName: string;
  subjectId: string;
  answers: Record<string, string>; // questionId -> answer
  score: number;
  maxScore: number;
  submittedAt: string;
  feedback?: string;
}

export interface Homework {
  id: string;
  title: string;
  instructions: string;
  subjectId: string;
  teacherId: string;
  dueDate: string;
  attachments?: string[];
}

export interface HomeworkSubmission {
  id: string;
  homeworkId: string;
  homeworkTitle: string;
  studentId: string;
  studentName: string;
  content: string; // Answer text
  fileUrl?: string;
  submittedAt: string;
  grade?: number;
  feedback?: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  receiverId: string;
  text: string;
  timestamp: string;
}

export interface PaymentRecord {
  id: string;
  schoolId: string;
  schoolName: string;
  amount: number;
  status: 'pending' | 'completed' | 'failed';
  date: string;
  txHash?: string;
}
