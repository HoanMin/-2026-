import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
// @ts-ignore
import keimyungLogo from './assets/images/keimyung_logo_1781857636294.jpg';
import { 
  GraduationCap, 
  RotateCcw, 
  HelpCircle, 
  Compass, 
  FileCheck2, 
  RefreshCw, 
  Play, 
  X,
  History,
  AlertTriangle
} from 'lucide-react';
import { AppView, SavedSession } from './types';
import { loadSessionFromLocalStorage, clearSessionFromLocalStorage } from './utils';

// Core Components
import MainLobby from './components/MainLobby';
import PracticeSession from './components/PracticeSession';
import ExamSession from './components/ExamSession';
import ExamResults from './components/ExamResults';

export default function App() {
  // Top-level View & configuration state
  const [currentView, setCurrentView] = useState<AppView>('lobby');
  
  // Settings to initialize clean sessions
  const [activeChapter, setActiveChapter] = useState<string>('all');
  const [activeIsShuffled, setActiveIsShuffled] = useState<boolean>(false);
  const [activeTotalLimit, setActiveTotalLimit] = useState<number | 'all'>('all');

  // Recovered session states
  const [restoredState, setRestoredState] = useState<any>(null);
  const [pendingRecovery, setPendingRecovery] = useState<SavedSession | null>(null);
  const [showHeaderConfirm, setShowHeaderConfirm] = useState<boolean>(false);
  const [viewingHistoryExam, setViewingHistoryExam] = useState<any | null>(null);

  // Check and offer recovery on mount
  useEffect(() => {
    const saved = loadSessionFromLocalStorage();
    if (saved && (saved.practiceState || saved.examState)) {
      setPendingRecovery(saved);
    }
  }, []);

  // Handle trigger for practice mode initiation
  const handleStartPractice = (chapter: string, isShuffled: boolean) => {
    setRestoredState(null); // Fresh start
    setActiveChapter(chapter);
    setActiveIsShuffled(isShuffled);
    setCurrentView('practice');
  };

  // Handle trigger for exam mode initiation
  const handleStartExam = (chapter: string, isShuffled: boolean, totalLimit: number | 'all') => {
    setRestoredState(null); // Fresh start
    setActiveChapter(chapter);
    setActiveIsShuffled(isShuffled);
    setActiveTotalLimit(totalLimit);
    setCurrentView('exam');
  };

  // Trigger state recovery
  const handleApplyRecovery = () => {
    if (!pendingRecovery) return;

    if (pendingRecovery.view === 'practice' && pendingRecovery.practiceState) {
      setRestoredState(pendingRecovery.practiceState);
      setActiveChapter(pendingRecovery.practiceState.chapter);
      setActiveIsShuffled(pendingRecovery.practiceState.isShuffled);
      setCurrentView('practice');
    } else if (pendingRecovery.view === 'exam' && pendingRecovery.examState) {
      setRestoredState(pendingRecovery.examState);
      setActiveChapter(pendingRecovery.examState.chapter);
      setActiveIsShuffled(pendingRecovery.examState.isShuffled);
      setActiveTotalLimit(pendingRecovery.examState.totalLimit);
      setCurrentView('exam');
    }

    setPendingRecovery(null);
  };

  // Discard recovery
  const handleDiscardRecovery = () => {
    clearSessionFromLocalStorage();
    setRestoredState(null);
    setPendingRecovery(null);
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 flex flex-col font-sans md:border-8 border-black selection:bg-yellow-300 selection:text-black">
      
      {/* GLOBAL SYSTEM HEADER */}
      <header className="bg-white border-b-4 border-black text-zinc-900 sticky top-0 z-40 shadow-none">
        <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
          <div 
            onClick={() => {
              if (currentView !== 'lobby') {
                setShowHeaderConfirm(true);
              }
            }}
            className="flex items-center gap-3.5 cursor-pointer group"
          >
            <div className="w-10 h-10 bg-white border-2 border-black flex items-center justify-center overflow-hidden shrink-0 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] group-hover:translate-x-[1px] group-hover:translate-y-[1px] group-hover:shadow-none transition-all">
              <img 
                src={keimyungLogo} 
                alt="Keimyung University Seal Logo" 
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <span className="text-[9px] font-black uppercase tracking-wider text-zinc-400 block mb-0.5 leading-none">
                계명대학교 (KEIMYUNG UNIVERSITY) • GIÁO TRÌNH CHUẨN
              </span>
              <h1 className="text-sm md:text-md font-black leading-none tracking-tight uppercase text-zinc-950 group-hover:text-blue-600 transition-colors">
                외국어로서의 한국어교육론
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden md:inline-flex px-3 py-1 bg-zinc-100 border-2 border-zinc-300 font-mono text-[10px] font-black uppercase text-zinc-500">
              MÃ ĐỀ: KR-EDU-FINAL-2026
            </span>
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              <span className="text-[10px] text-zinc-600 font-black uppercase">ĐỒNG BỘ CLOUD</span>
            </div>
          </div>
        </div>
      </header>

      {/* AUTO-SAVE RESTORATION MODAL OVERLAY */}
      <AnimatePresence>
        {pendingRecovery && (
          <motion.div 
            key="recovery-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 backdrop-blur-xs"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 15 }}
              className="bg-white border-4 border-black p-6 md:p-8 max-w-lg w-full shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-6"
            >
              <div className="flex items-start gap-4">
                <div className="p-3 bg-yellow-400 border-2 border-black text-black shrink-0 relative">
                  <History className="w-8 h-8 animate-spin" style={{ animationDuration: '6s' }} />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-xl font-black uppercase tracking-tight text-zinc-950">
                    💡 Khôi phục tiến trình đang làm dở
                  </h3>
                  <p className="text-xs text-zinc-700 font-bold leading-relaxed">
                    Hệ thống nhận thấy bạn có một đợt {' '}
                    <strong className="text-blue-600 underline uppercase">
                      {pendingRecovery.view === 'practice' ? 'Luyện tập' : 'Thi kiểm tra'}
                    </strong>{' '}
                    trước đây chưa hoàn thành. 
                    Bạn có muốn khôi phục lại để làm tiếp ngay vị trí cũ không?
                  </p>
                </div>
              </div>

              {/* Recovery quick metrics info */}
              <div className="bg-zinc-50 border-2 border-black p-4 text-[11px] font-bold text-zinc-600 grid grid-cols-2 gap-2">
                <div>
                  CHƯƠNG ĐANG LÀM:{' '}
                  <span className="text-zinc-900 font-black">
                    {pendingRecovery.view === 'practice' 
                      ? (pendingRecovery.practiceState?.chapter === 'all' ? 'Tất cả chương' : `Chương ${pendingRecovery.practiceState?.chapter}`)
                      : (pendingRecovery.examState?.chapter === 'all' ? 'Tất cả chương' : `Chương ${pendingRecovery.examState?.chapter}`)
                    }
                  </span>
                </div>
                <div>
                  VỊ TRÍ CÂU SỐ:{' '}
                  <span className="text-zinc-900 font-black">
                    {pendingRecovery.view === 'practice'
                      ? (pendingRecovery.practiceState?.currentIndex ? pendingRecovery.practiceState.currentIndex + 1 : 1)
                      : (pendingRecovery.examState?.currentIndex ? pendingRecovery.examState.currentIndex + 1 : 1)
                    }
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  onClick={handleApplyRecovery}
                  className="flex-1 py-3 bg-green-500 hover:bg-green-600 text-black text-xs font-black uppercase tracking-wider border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all cursor-pointer"
                  id="applyRecoveryBtn"
                >
                  🟢 KÍCH HOẠT KHÔI PHỤC
                </button>
                <button
                  onClick={handleDiscardRecovery}
                  className="flex-1 py-3 bg-zinc-150 hover:bg-zinc-200 text-zinc-800 text-xs font-black uppercase tracking-wider border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all cursor-pointer"
                  id="discardRecoveryBtn"
                >
                  ❌ BỎ QUA & LÀM MỚI
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CORE VIEW ORCHESTRATION CONTAINER */}
      <main className="flex-1 p-4 md:p-8">
        <AnimatePresence mode="wait">
          {viewingHistoryExam ? (
            <motion.div
              key="history-review"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <ExamResults
                questions={viewingHistoryExam.questions}
                answers={viewingHistoryExam.answers}
                onRestart={() => {
                  // Direct retake trigger with the exact same questions subset from history!
                  setRestoredState({
                    chapter: viewingHistoryExam.chapter || 'all',
                    isShuffled: false,
                    totalLimit: viewingHistoryExam.questions.length,
                    questions: viewingHistoryExam.questions,
                    answers: {},
                    currentIndex: 0,
                    isSubmitted: false,
                    submittedAt: null,
                    elapsedSeconds: 0
                  });
                  setActiveChapter(viewingHistoryExam.chapter || 'all');
                  setActiveIsShuffled(false);
                  setActiveTotalLimit(viewingHistoryExam.questions.length);
                  setViewingHistoryExam(null);
                  setCurrentView('exam');
                }}
                onBackToLobby={() => setViewingHistoryExam(null)}
              />
            </motion.div>
          ) : (
            <>
              {currentView === 'lobby' && (
                <motion.div
                  key="lobby"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                >
                  <MainLobby 
                    onStartPractice={handleStartPractice}
                    onStartExam={handleStartExam}
                    onViewHistoryExam={(log) => setViewingHistoryExam(log)}
                  />
                </motion.div>
              )}

              {currentView === 'practice' && (
                <motion.div
                  key="practice"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.15 }}
                >
                  <PracticeSession
                    chapter={activeChapter}
                    isShuffled={activeIsShuffled}
                    onBackToLobby={() => setCurrentView('lobby')}
                    restoredState={restoredState}
                  />
                </motion.div>
              )}

              {currentView === 'exam' && (
                <motion.div
                  key="exam"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.15 }}
                >
                  <ExamSession
                    chapter={activeChapter}
                    isShuffled={activeIsShuffled}
                    totalLimit={activeTotalLimit}
                    onBackToLobby={() => setCurrentView('lobby')}
                    restoredState={restoredState}
                  />
                </motion.div>
              )}
            </>
          )}
        </AnimatePresence>
      </main>

      {/* HEADER NAVIGATION ALERT MODAL */}
      <AnimatePresence>
        {showHeaderConfirm && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 backdrop-blur-xs"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white border-4 border-black p-6 md:p-8 max-w-lg w-full shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-6"
            >
              <div className="flex items-start gap-4">
                <div className="p-3 bg-yellow-400 border-2 border-black text-black shrink-0">
                  <AlertTriangle className="w-8 h-8" />
                </div>
                <div className="space-y-1.5 border-b border-black/10 pb-3">
                  <h3 className="text-xl font-black uppercase tracking-tight text-zinc-950">
                    Trở về màn hình chính?
                  </h3>
                  <span className="text-[10px] text-zinc-400 font-extrabold uppercase tracking-wider block">계명대학교 KÖREAN STUDY PORTAL</span>
                </div>
              </div>

              <p className="text-xs text-zinc-700 font-bold leading-relaxed">
                Bạn muốn tạm dừng phiên làm việc hiện tại và quay về màn hình chính? Tiến trình hiện tại của bạn đã được tự động lưu lại trong bộ nhớ thiết bị và bạn có thể khôi phục lại bất cứ lúc nào!
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => setShowHeaderConfirm(false)}
                  className="flex-1 py-3 bg-zinc-150 hover:bg-zinc-200 text-zinc-800 text-xs font-black uppercase tracking-wider border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all cursor-pointer"
                >
                  Quay lại làm tiếp
                </button>
                <button
                  onClick={() => {
                    setShowHeaderConfirm(false);
                    setCurrentView('lobby');
                  }}
                  className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white text-xs font-black uppercase tracking-wider border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all cursor-pointer"
                >
                  Xác nhận trở về 🚪
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FOOTER */}
      <footer className="bg-black text-zinc-500 text-center py-10 mt-12 border-t-8 border-black text-xs font-black uppercase tracking-[0.16em]">
        <div className="max-w-4xl mx-auto px-6 space-y-4">
          <p>© 2026 • 계명대학교 • GIÁO TRÌNH GIÁO DỤC TIẾNG HÀN NHƯ MỘT NGOẠI NGỮ</p>
          <div className="flex items-center justify-center gap-3 text-[10px] text-zinc-650 flex-wrap">
            <span>BẢN QUYỀN ĐƯỢC CHUẨN HÓA CHO KỲ THI CUỐI KỲ CHÍNH THỨC</span>
            <span className="hidden sm:inline">•</span>
            <span>HỆ THỐNG TRỰC TUYẾN v4.0.0</span>
            <span className="hidden sm:inline">•</span>
            <span className="text-zinc-500">MÁY CHỦ HOẠT ĐỘNG ỔN ĐỊNH</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
