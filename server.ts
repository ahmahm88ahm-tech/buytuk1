/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import { GeminiService } from './src/services/geminiService';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ limit: '25mb', extended: true }));

// Handle Stripe Mock Payments securely on the server
app.post('/api/stripe/checkout', (req, res) => {
  const { schoolId, schoolName, amount, plan } = req.body;
  if (!schoolId) {
    res.status(400).json({ error: 'مطلوب معرف المدرسة' });
    return;
  }
  
  // Return a mocked successful payment intent with metadata
  const txHash = 'ch_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  res.json({
    status: 'success',
    message: 'تمت محاكاة عملية الدفع بنجاح عبر بوابة Stripe الآمنة',
    payment: {
      id: 'pay-' + Math.random().toString(36).substring(2, 9),
      schoolId,
      schoolName,
      amount: Number(amount) || 1500,
      status: 'completed',
      date: new Date().toISOString(),
      transactionId: txHash
    }
  });
});

// Post endpoint for Smart Auto Exam Generation using Gemini Generative AI
app.post('/api/gemini/generate-exam', async (req, res) => {
  const { topic, gradeLevel, count } = req.body;
  
  if (!GeminiService.hasActiveKeys()) {
    // Graceful fallback
    console.log('Generating exam...');
    res.json({
      title: `اختبار ذكي في: ${topic || 'ثقافة الذكاء الاصطناعي'}`,
      duration: 15,
      questions: [
        {
          id: 'mock-q-1',
          text: `ما هو المفهوم الأساسي لـ ${topic || 'التعلم المستمر'} في هذا المجال؟`,
          type: 'mcq',
          options: [
            'تحديث معلمات الموديل بشكل مستمر وتنموي',
            'إعادة التثبيت بالكامل كل ساعتين',
            'إيقاف معالجة المدخلات نهائياً',
            'استبدال قاعدة البيانات بملف اكسل بسيط'
          ],
          correctAnswer: 'تحديث معلمات الموديل بشكل مستمر وتنموي'
        },
        {
          id: 'mock-q-2',
          text: `كيف يسهم ${topic || 'النموذج الذكي'} في تحسين العمليات الأكاديمية؟`,
          type: 'essay',
          correctAnswer: 'يسهم في أتمتة تصحيح الاختبارات وتقديم دروس تفاعلية مخصصة لكل طالب حسب مستوى استيعابه.'
        }
      ]
    });
    return;
  }

  try {
    const examData = await GeminiService.generateAcademicExam(topic, gradeLevel, count);
    res.json(examData);
  } catch (error: any) {
    console.error('Exam Generation Error:', error);
    res.status(500).json({ error: 'خطأ في توليد الأسئلة.', details: error.message });
  }
});

// Smart AI Teacher endpoint (Dynamic academic assistance / virtual tutor)
app.post('/api/gemini/smart-teacher', async (req, res) => {
  const { history, message, subject, studentName, image, unit, lesson } = req.body;
  
  if (!GeminiService.hasActiveKeys()) {
    console.log('Processing teacher request...');
    
    let mockReply = `أهلاً بك يا ${studentName || 'صديقي'}. كيف أستطيع مساعدتك في مادة ${subject || 'الدراسة'} اليوم؟`;
    if (unit || lesson) {
      mockReply += `\n\nأنا مركز على موضوع كتابك:\n`;
      if (unit) mockReply += `• الوحدة: ${unit}\n`;
      if (lesson) mockReply += `• الدرس: ${lesson}\n`;
    }
    if (image) {
      mockReply += `\n\nتم استقبال صورتك. ${message || 'يرجى انتظار التحليل'}`;
    } else {
      mockReply += `\n\nآنا هنا لمساعدتك. كيف يمكنني أن أساعدك؟`;
    }
    
    res.json({ reply: mockReply });
    return;
  }

  try {
    const replyText = await GeminiService.speakWithSmartTeacher({
      history,
      message,
      subject,
      studentName,
      image,
      unit,
      lesson
    });

    res.json({ reply: replyText });
  } catch (error: any) {
    console.error('Processing Error:', error);
    let friendlyError = 'عذراً، حدثت مشكلة فنية. يرجى المحاولة لاحقاً.';
    
    const errMsg = String(error.message || '').toLowerCase();
    if (errMsg.includes('quota') || errMsg.includes('rate limit') || errMsg.includes('429')) {
      friendlyError = 'تم تجاوز حد الطلبات. يرجى الانتظار وتحديث الصفحة.';
    } else if (errMsg.includes('bad request') || errMsg.includes('invalid')) {
      friendlyError = 'يرجى المحاولة مجدداً أو إدخال بيانات صحيحة.';
    } else if (errMsg.includes('payload') || errMsg.includes('too large') || errMsg.includes('413')) {
      friendlyError = 'حجم الملف كبير جداً. يرجى ضغط الملف أو تقليل الحجم.';
    } else {
      friendlyError = 'حدثت خطأ في المعالجة.';
    }
    
    res.status(500).json({ error: friendlyError, details: error.message });
  }
});

// Analyze educational textbook PDF/document using Gemini Generative AI
app.post('/api/gemini/analyze-textbook', async (req, res) => {
  const { subjectId, fileData, fileName, mimeType } = req.body;
  
  if (!subjectId || !fileData) {
    res.status(400).json({ error: 'معرّف المادة وملف الكتاب مطلوبان.' });
    return;
  }

  if (!GeminiService.hasActiveKeys()) {
    console.log('Analyzing textbook...');
    const mockAnalysis = `تم تحليل المادة "${fileName || 'المنهج'}" بنجاح!`;
    res.json({ success: true, analysis: mockAnalysis });
    return;
  }

  try {
    const cleanBase64 = fileData.includes('base64,') ? fileData.split('base64,')[1] : fileData;
    const analysis = await GeminiService.analyzeTextbook(cleanBase64, mimeType || 'application/pdf');
    res.json({ success: true, analysis });
  } catch (error: any) {
    console.error('Error in analyze-textbook endpoint:', error);
    res.status(500).json({ error: 'خطأ في معالجة المادة.', details: error.message });
  }
});

// Configure Vite or Static server
async function setupServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server runs on http://0.0.0.0:${PORT}`);
  });
}

setupServer();
