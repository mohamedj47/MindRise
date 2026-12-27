import React from 'react';
import { X, MicOff } from 'lucide-react';
import { GradeLevel, Subject } from '../types';

interface LiveVoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  grade: GradeLevel;
  subject: Subject;
}

export const LiveVoiceModal: React.FC<LiveVoiceModalProps> = ({ isOpen, onClose, grade, subject }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/95 z-[60] flex flex-col items-center justify-center p-4 backdrop-blur-sm">
      <button
        onClick={onClose}
        className="absolute top-6 right-6 text-white/50 hover:text-white hover:bg-white/10 p-2 rounded-full transition-all"
      >
        <X size={32} />
      </button>

      <div className="flex flex-col items-center gap-6 w-full max-w-md text-center text-white">
        <div className="w-20 h-20 rounded-full bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center text-indigo-300">
          <MicOff size={36} />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold">المحادثة الصوتية المباشرة غير مفعلة حالياً</h2>
          <p className="text-slate-300 text-sm leading-relaxed">
            يمكنك استخدام زر تسجيل الصوت داخل المحادثة لطرح سؤالك بصوتك في مادة {subject} ({grade}) وسيرد عليك المعلم الذكي فوراً.
          </p>
        </div>
        <button
          onClick={onClose}
          className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-full transition-all"
        >
          العودة للمحادثة
        </button>
      </div>
    </div>
  );
};
