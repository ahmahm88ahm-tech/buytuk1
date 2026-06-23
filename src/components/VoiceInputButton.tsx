import React, { useEffect, useState } from 'react';
import { Mic, MicOff, AlertCircle } from 'lucide-react';
import { useSpeechToText } from '../hooks/useSpeechToText';

interface VoiceInputButtonProps {
  onTranscript: (text: string) => void;
  lang?: string;
  className?: string;
}

export function VoiceInputButton({ onTranscript, lang = 'ar-SA', className = '' }: VoiceInputButtonProps) {
  const {
    isListening,
    transcript,
    error,
    startListening,
    stopListening,
    browserSupportsSpeechRecognition
  } = useSpeechToText({ lang, continuous: false });

  const [showErrorBubble, setShowErrorBubble] = useState(false);

  useEffect(() => {
    if (transcript.trim()) {
      onTranscript(transcript.trim());
    }
  }, [transcript, onTranscript]);

  useEffect(() => {
    if (error) {
      setShowErrorBubble(true);
      const timer = setTimeout(() => {
        setShowErrorBubble(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  if (!browserSupportsSpeechRecognition) {
    return null; // Don't render anything if the API is unsupported
  }

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  return (
    <div className="relative inline-flex items-center">
      <button
        type="button"
        onClick={handleToggle}
        className={`relative p-2.5 rounded-xl border flex items-center justify-center transition-all duration-300 shadow-sm cursor-pointer ${
          isListening
            ? 'bg-rose-50 border-rose-300 text-rose-600 animate-pulse'
            : 'bg-white border-gray-300 hover:border-emerald-500 hover:bg-emerald-50 text-gray-500 hover:text-emerald-700'
        } ${className}`}
        title={isListening ? "إيقاف التسجيل الصوتي الجاري" : "طرح السؤال أو البحث بالصوت"}
      >
        {isListening ? (
          <>
            <MicOff size={16} className="animate-bounce" />
            <span className="absolute -top-1.5 -left-1.5 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
            </span>
          </>
        ) : (
          <Mic size={16} />
        )}
      </button>

      {/* Floating Error Bubble */}
      {showErrorBubble && error && (
        <div className="absolute bottom-full mb-2 right-0 z-50 w-64 bg-slate-900 text-white rounded-lg p-2.5 text-[10px] leading-relaxed shadow-xl border border-slate-700 flex items-start gap-1.5 animate-fade-in font-sans">
          <AlertCircle size={13} className="text-amber-400 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-bold mb-0.5">ملاحظة صوتية</p>
            <p>{error}</p>
          </div>
        </div>
      )}

      {/* Visual audio waves when listening */}
      {isListening && (
        <span className="absolute right-full mr-2 z-40 bg-rose-50 border border-rose-200 text-rose-800 text-[10px] font-bold px-2 py-1 rounded-lg shadow-sm flex items-center gap-1.5 whitespace-nowrap animate-fade-in font-sans">
          <span className="flex items-center gap-0.5">
            <span className="w-0.5 h-2 bg-rose-600 animate-pulse"></span>
            <span className="w-0.5 h-3.5 bg-rose-600 animate-pulse duration-700"></span>
            <span className="w-0.5 h-1.5 bg-rose-600 animate-pulse duration-300"></span>
          </span>
          جاري الاستماع لصوتك...
        </span>
      )}
    </div>
  );
}
