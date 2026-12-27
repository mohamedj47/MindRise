import { useState, useEffect } from 'react';
import { GraduationCap, PlayCircle, BadgePercent, ArrowRight } from 'lucide-react';
import { GradeLevel, Subject } from './types';
import { SubjectGrid } from './components/SubjectGrid';
import { ChatInterface } from './components/ChatInterface';
import { FloatingTools } from './components/FloatingTools';
import { SubscriptionModal } from './components/SubscriptionModal';
import { TutorialModal } from './components/TutorialModal';
import { AdminGenerator } from './components/AdminGenerator';

const GRADES: GradeLevel[] = [
  GradeLevel.GRADE_10,
  GradeLevel.GRADE_11,
  GradeLevel.GRADE_12,
];

export default function App() {
  const [isAdmin, setIsAdmin] = useState(() => window.location.hash === '#admin');
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);
  const [isSubscriptionOpen, setIsSubscriptionOpen] = useState(false);

  useEffect(() => {
    const onHashChange = () => {
      setIsAdmin(window.location.hash === '#admin');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  if (isAdmin) {
    return <AdminGenerator />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900" dir="rtl">
      <FloatingTools />

      <TutorialModal
        isOpen={isTutorialOpen}
        onClose={() => setIsTutorialOpen(false)}
      />

      <SubscriptionModal
        forceOpen={isSubscriptionOpen}
        onClose={() => setIsSubscriptionOpen(false)}
        currentGrade={selectedGrade}
      />

      {selectedGrade && selectedSubject ? (
        <ChatInterface
          grade={selectedGrade}
          subject={selectedSubject}
          onBack={() => setSelectedSubject(null)}
          onSubscribe={() => setIsSubscriptionOpen(true)}
        />
      ) : (
        <div className="min-h-screen flex flex-col">
          <header className="bg-white border-b border-slate-200 px-4 py-4 md:px-8 shadow-sm">
            <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
                  <GraduationCap size={26} />
                </div>
                <div>
                  <h1 className="text-lg md:text-2xl font-black text-slate-900 leading-tight">
                    المعلم الذكي
                  </h1>
                  <p className="text-xs md:text-sm text-slate-500">
                    مساعدك لطلاب الثانوية العامة المصرية
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsTutorialOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs md:text-sm font-bold transition-colors"
                >
                  <PlayCircle size={18} />
                  <span>شرح الاستخدام</span>
                </button>
                <button
                  onClick={() => setIsSubscriptionOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-amber-900 text-xs md:text-sm font-bold transition-colors"
                >
                  <BadgePercent size={18} />
                  <span>الاشتراك</span>
                </button>
              </div>
            </div>
          </header>

          <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 md:py-12">
            {!selectedGrade ? (
              <div className="space-y-8 text-center">
                <div className="space-y-2">
                  <h2 className="text-2xl md:text-4xl font-black text-slate-900">
                    اختر صفك الدراسي
                  </h2>
                  <p className="text-slate-600 text-sm md:text-base">
                    ابدأ رحلة التفوق مع شرح مركز وأسئلة تدريبية لكل مادة
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto">
                  {GRADES.map((grade) => (
                    <button
                      key={grade}
                      onClick={() => setSelectedGrade(grade)}
                      className="p-8 bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all flex flex-col items-center gap-4 group"
                    >
                      <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                        <GraduationCap size={32} />
                      </div>
                      <span className="text-xl font-bold text-slate-800 group-hover:text-indigo-700">
                        {grade}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl md:text-3xl font-black text-slate-900">
                      مواد {selectedGrade}
                    </h2>
                    <p className="text-slate-500 text-sm">
                      اختر المادة لبدء الشرح والمراجعة
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedGrade(null)}
                    className="flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-100 rounded-xl text-sm font-bold text-slate-700 transition-colors"
                  >
                    <ArrowRight size={18} />
                    <span>تغيير الصف</span>
                  </button>
                </div>

                <SubjectGrid
                  grade={selectedGrade}
                  onSelect={(subject) => setSelectedSubject(subject)}
                />
              </div>
            )}
          </main>
        </div>
      )}
    </div>
  );
}
