import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Timer, ChevronLeft, ChevronRight, RotateCcw, 
  ArrowLeft, Check, AlertTriangle, FileCheck
} from 'lucide-react';
import { Question, CH_NAMES, CH_FULL, ALL_QUESTIONS } from '../questions';
import { saveSessionToLocalStorage, saveWrongQuestionToBank } from '../utils';
import ExamResults from './ExamResults';

interface ExamSessionProps {
  chapter: string;
  isShuffled: boolean;
  totalLimit: number | 'all';
  onBackToLobby: () => void;
  restoredState?: any; // To allow recovery
}

export default function ExamSession({ 
  chapter, 
  isShuffled, 
  totalLimit, 
  onBackToLobby,
  restoredState 
}: ExamSessionProps) {

  // 1. Initialize state
  const [questions, setQuestions] = useState<Question[]>(() => {
    if (restoredState && restoredState.questions) {
      return restoredState.questions;
    }

    let subset = chapter === 'all' 
      ? [...ALL_QUESTIONS] 
      : ALL_QUESTIONS.filter(q => q.ch === parseInt(chapter));
    
    if (isShuffled) {
      subset = subset.sort(() => Math.random() - 0.5);
    }

    if (typeof totalLimit === 'number' && subset.length > totalLimit) {
      subset = subset.slice(0, totalLimit);
    }
    return subset;
  });

  const [answers, setAnswers] = useState<Record<number, number>>(() => {
    return restoredState?.answers || {};
  });

  const [currentIndex, setCurrentIndex] = useState<number>(() => {
    return restoredState?.currentIndex || 0;
  });

  const [isSubmitted, setIsSubmitted] = useState<boolean>(() => {
    return restoredState?.isSubmitted || false;
  });

  const [submittedAt, setSubmittedAt] = useState<string | null>(() => {
    return restoredState?.submittedAt || null;
  });

  // Timer simulation to make the exam feel fully realistic and premium!
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(() => {
    return restoredState?.elapsedSeconds || 0;
  });

  // Modal dialog states to avoid standard window.confirm issues inside iframe sandboxes
  const [showSubmitModal, setShowSubmitModal] = useState<boolean>(false);
  const [showRestartModal, setShowRestartModal] = useState<boolean>(false);
  const [showExitModal, setShowExitModal] = useState<boolean>(false);

  // 2. Continuous Auto-save to LocalStorage on change
  useEffect(() => {
    if (isSubmitted) {
      // Clear running exam so they don't get prompted to resume
      saveSessionToLocalStorage({
        view: 'lobby',
        practiceState: null,
        examState: null
      });
      return;
    }

    saveSessionToLocalStorage({
      view: 'exam',
      practiceState: null,
      examState: {
        chapter,
        isShuffled,
        totalLimit,
        questions,
        answers,
        currentIndex,
        isSubmitted,
        submittedAt,
        elapsedSeconds
      }
    });
  }, [
    questions, answers, currentIndex, isSubmitted, 
    submittedAt, elapsedSeconds, chapter, isShuffled, totalLimit
  ]);

  // 3. Count Up Timer tick
  useEffect(() => {
    if (isSubmitted) return;

    const interval = setInterval(() => {
      setElapsedSeconds(prev => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isSubmitted]);

  // Save history metrics on submission
  const registerSubmissionInHistory = (correctCount: number) => {
    try {
      // 1. Update basic aggregate stats
      const statsStr = localStorage.getItem('korean_exam_historic_stats') || '{"practiceSessions":0,"examsPassed":0,"totalCorrectAnswers":0}';
      const stats = JSON.parse(statsStr);
      stats.examsPassed += 1;
      stats.totalCorrectAnswers += correctCount;
      localStorage.setItem('korean_exam_historic_stats', JSON.stringify(stats));

      // 2. Save detailed log of this exam attempt to history list
      const logsStr = localStorage.getItem('korean_exam_history_logs') || '[]';
      const logs = JSON.parse(logsStr);
      const newLog = {
        id: 'exam_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        chapter: chapter,
        totalQuestions: questions.length,
        correctCount: correctCount,
        elapsedSeconds: elapsedSeconds,
        submittedAt: new Date().toISOString(),
        answers: answers,
        questions: questions
      };
      logs.unshift(newLog); // Place latest attempt at the start
      localStorage.setItem('korean_exam_history_logs', JSON.stringify(logs.slice(0, 15))); // Keep up to 15 records in LocalStorage

      // 3. Dispatch wrong answers to the persistent Mistake Bank for target training
      questions.forEach((q, idx) => {
        const userChoice = answers[idx];
        if (userChoice !== undefined && userChoice !== q.ans) {
          saveWrongQuestionToBank(q);
        }
      });
    } catch (e) {
      console.warn('Error recording detailed exam session in history:', e);
    }
  };

  // Select option: can change option as many times as they want
  const selectOption = (optIdx: number) => {
    if (isSubmitted) return;
    setAnswers(prev => ({
      ...prev,
      [currentIndex]: optIdx
    }));
  };

  // Handle finalize submit: triggers the beautiful custom confirmation modal
  const handleSubmit = () => {
    setShowSubmitModal(true);
  };

  const handleFinalSubmit = () => {
    setSubmittedAt(new Date().toISOString());
    setIsSubmitted(true);
    setShowSubmitModal(false);

    // Score correct answers
    let correct = 0;
    questions.forEach((q, idx) => {
      if (answers[idx] === q.ans) {
        correct++;
      }
    });
    registerSubmissionInHistory(correct);
  };

  // Clear or reset test-taking
  const handleRestart = () => {
    setShowRestartModal(true);
  };

  const handleFinalRestart = () => {
    setAnswers({});
    setCurrentIndex(0);
    setIsSubmitted(false);
    setSubmittedAt(null);
    setElapsedSeconds(0);
    setShowRestartModal(false);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // Computations
  const answeredCount = Object.keys(answers).length;
  const isQuestionAnswered = answers[currentIndex] !== undefined;
  const selectedOptionIdx = answers[currentIndex];
  const activeQuestion = questions[currentIndex];

  // If submitted, show ExamResults full panel instead
  if (isSubmitted) {
    return (
      <ExamResults
        questions={questions}
        answers={answers}
        onRestart={handleRestart}
        onBackToLobby={onBackToLobby}
      />
    );
  }

  return (
    <div className="space-y-6 py-4 max-w-4xl mx-auto">
      
      {/* Top Header Controls bar */}
      <div className="flex items-center justify-between border-b-4 border-black pb-4">
        <button
          onClick={() => setShowExitModal(true)}
          className="inline-flex items-center gap-2 text-xs font-black uppercase text-zinc-900 hover:text-red-600 cursor-pointer"
          id="examBackLobbyBtn"
        >
          <ArrowLeft className="w-4 h-4 stroke-[2.5px]" /> thoát bài thi
        </button>

        <div className="flex items-center gap-3">
          <span className="px-3 py-1 bg-red-100 border-2 border-black text-red-700 font-extrabold text-xs uppercase animate-pulse">
            🔴 ĐANG Ở PHÒNG THI
          </span>
          <span className="bg-black text-white px-3.5 py-1 text-xs font-mono font-black border-2 border-black flex items-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            ⌛ THỜI GIAN: {formatTime(elapsedSeconds)}
          </span>
        </div>
      </div>

      {/* Progress metrics and Quick submit */}
      <div className="bg-white border-4 border-black p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-[4px_4px_0px_0px_black]">
        <div className="space-y-1 w-full sm:w-auto text-left">
          <span className="text-[10px] text-zinc-400 font-black uppercase block leading-none">BÀI THI THỬ GIÁO TRÌNH</span>
          <div className="text-xl font-black text-zinc-950 uppercase tracking-tight">
            CÂU {currentIndex + 1} / {questions.length}
          </div>
        </div>

        <div className="flex items-center gap-4 w-full sm:w-auto justify-end">
          {/* Answer progress */}
          <div className="text-right shrink-0">
            <span className="text-xs font-mono font-black text-zinc-700 uppercase block mb-1">ĐÃ HOÀN THÀNH: {answeredCount}/{questions.length} CÂU</span>
            <div className="w-28 sm:w-40 h-4 bg-zinc-200 border-2 border-black relative overflow-hidden inline-block">
              <div 
                className="h-full bg-red-600 border-r-2 border-black transition-all duration-300"
                style={{ width: `${(answeredCount / questions.length) * 100}%` }}
              />
            </div>
          </div>

          <button
            onClick={handleSubmit}
            className="px-5 py-3 bg-red-600 hover:bg-red-700 text-white border-2 border-black text-xs font-black uppercase tracking-wider shadow-[3px_3px_0px_0px_black] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all cursor-pointer"
            id="examSubmitBtn"
          >
            NỘP BÀI THI 🏁
          </button>
        </div>
      </div>

      {/* Main card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 10 }}
          transition={{ duration: 0.15 }}
          className="bg-white border-4 border-black p-6 md:p-8 shadow-[8px_8px_0px_0px_black] space-y-6"
        >
          {/* Question context indices */}
          <div className="flex items-center justify-between border-b border-black pb-2 text-[10px] uppercase font-black text-zinc-400">
            <span>CHƯƠNG {activeQuestion.ch} • PHÁT SINH CHUẨN</span>
            <span>CÂU HỎI THI SỐ {currentIndex + 1}</span>
          </div>

          {/* Question Text with customized number container */}
          <div className="flex gap-4 items-start">
            <span className="flex-none w-10 h-10 border-4 border-black bg-yellow-300 text-black text-lg font-black flex items-center justify-center font-mono shadow-[2px_2px_0px_0px_black]">
              {currentIndex + 1}
            </span>
            <h3 className="text-lg md:text-xl font-black text-zinc-950 leading-relaxed pt-1">
              {activeQuestion.q}
            </h3>
          </div>

          {/* Options listing: no immediate grades shown, can change answer freely */}
          <div className="space-y-3.5 pt-2">
            {activeQuestion.opts.map((opt, optIdx) => {
              const isSelected = optIdx === selectedOptionIdx;

              let cardStyle = "border-4 border-black bg-white text-zinc-900 shadow-[3px_3px_0px_0px_black] hover:bg-zinc-50";
              if (isSelected) {
                cardStyle = "border-4 border-black bg-zinc-900 text-white shadow-[2px_2px_0px_0px_black]";
              }

              return (
                <button
                  key={optIdx}
                  onClick={() => selectOption(optIdx)}
                  className={`w-full text-left p-4 flex items-start gap-3.5 transition-all relative cursor-pointer ${
                    !isSelected ? 'hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none' : ''
                  } ${cardStyle}`}
                >
                  <span className={`w-6 h-6 border-2 border-black shrink-0 flex items-center justify-center text-xs font-mono font-black ${
                    isSelected ? 'bg-white text-black' : 'bg-zinc-50 text-black'
                  }`}>
                    {optIdx + 1}
                  </span>

                  <span className="text-xs md:text-sm leading-relaxed pr-6 font-bold">{opt}</span>

                  {isSelected && (
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500 absolute right-4 top-5.5 outline outline-2 outline-white" />
                  )}
                </button>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation and state management bar */}
      <div className="flex flex-col sm:flex-row items-center gap-4 justify-between">
        <div className="flex gap-3 w-full sm:w-auto">
          <button
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex(prev => prev - 1)}
            className="flex-1 sm:flex-none justify-center inline-flex items-center gap-2 px-5 py-3 bg-white border-4 border-black text-black text-xs font-black uppercase tracking-wider shadow-[3px_3px_0px_0px_black] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-x-0 disabled:hover:translate-y-0 disabled:hover:shadow-[3px_3px_0px_0px_black] cursor-pointer animate-none"
          >
            <ChevronLeft className="w-4 h-4 stroke-[3px]" /> LÙI CÂU
          </button>
          
          <button
            disabled={currentIndex === questions.length - 1}
            onClick={() => setCurrentIndex(prev => prev + 1)}
            className="flex-1 sm:flex-none justify-center inline-flex items-center gap-2 px-5 py-3 bg-white border-4 border-black text-black text-xs font-black uppercase tracking-wider shadow-[3px_3px_0px_0px_black] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-x-0 disabled:hover:translate-y-0 disabled:hover:shadow-[3px_3px_0px_0px_black] cursor-pointer animate-none"
          >
            CÂU TIẾP <ChevronRight className="w-4 h-4 stroke-[3px]" />
          </button>
        </div>

        {/* Quick helper tip */}
        <div className="text-[11px] font-bold uppercase text-zinc-500 flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-zinc-900 border border-black inline-block"></span>
          <span>BẠN KHÔNG BỊ KHÓA ĐÁP ÁN KHI LÀM THI THỬ, CÓ THỂ SỬA THOẢI MÁI</span>
        </div>
      </div>

      {/* Bottom map navigator */}
      <div className="bg-zinc-50 border-4 border-black p-4 space-y-2">
        <div className="flex items-center justify-between text-[11px] font-black uppercase text-zinc-500 pb-1 border-b border-zinc-200">
          <span>BẢN ĐỒ PHÒNG THI</span>
          <span>ĐÃ CHỌN: {answeredCount} / {questions.length} CÂU</span>
        </div>
        
        <div className="flex flex-wrap gap-1.5 max-h-[140px] overflow-y-auto pr-1 pt-1.5">
          {questions.map((q, idx) => {
            const hasAnswered = answers[idx] !== undefined;
            const isCurrent = idx === currentIndex;

            let flagStyle = "bg-white border-2 border-zinc-300 text-zinc-700 hover:border-black hover:bg-zinc-100";
            if (isCurrent) {
              flagStyle = "bg-yellow-300 text-black border-2 border-black font-black font-mono shadow-[2px_2px_0px_0px_black]";
            } else if (hasAnswered) {
              flagStyle = "bg-zinc-900 text-white border-2 border-black font-black";
            }

            return (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`w-8.5 h-8.5 text-[11px] font-bold flex items-center justify-center cursor-pointer transition-all ${flagStyle}`}
                title={`Câu ${idx + 1}`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* CUSTOM OVERLAY DIALOG MODALS (100% immune to sandbox iframe restrictions) */}
      <AnimatePresence>
        {/* 1. SUBMIT EXAM CONFIRMATION MODAL */}
        {showSubmitModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              className="bg-white border-4 border-black p-6 md:p-8 max-w-md w-full shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-6 relative"
            >
              <div className="flex items-start gap-3 border-b-2 border-black pb-3">
                <FileCheck className="w-8 h-8 text-blue-600 shrink-0" />
                <div>
                  <h3 className="text-lg font-black uppercase tracking-tight text-zinc-950">
                    Xác nhận nộp bài thi
                  </h3>
                  <span className="text-[10px] text-zinc-400 font-extrabold uppercase tracking-widest block leading-none mt-0.5">계명대학교 KÖREAN EXAM SYSTEM</span>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-xs text-zinc-700 font-semibold leading-relaxed">
                  Bạn có chắc chắn muốn kết thúc bài thi thử và nộp bài để bắt đầu chấm điểm kết quả hay không?
                </p>

                {/* Question progress analysis inside modal */}
                <div className="bg-zinc-50 border-2 border-black p-3.5 text-xs text-zinc-800 space-y-2">
                  <div className="flex justify-between font-bold">
                    <span>Tổng số câu hỏi:</span>
                    <span className="font-extrabold text-black">{questions.length} câu</span>
                  </div>
                  <div className="flex justify-between font-bold">
                    <span>Đã trả lời:</span>
                    <span className="font-extrabold text-green-700">{answeredCount} / {questions.length} câu</span>
                  </div>

                  {questions.length - answeredCount > 0 ? (
                    <div className="bg-yellow-100 border-2 border-yellow-500 p-2.5 text-yellow-905 flex gap-2 items-start font-bold mt-1 shadow-[2px_2px_0px_0px_#eab308]">
                      <AlertTriangle className="w-5 h-5 text-yellow-600 shrink-0 mt-0.5" />
                      <div>
                        CẢNH BÁO: Bạn vẫn còn <span className="underline font-black text-red-650">{questions.length - answeredCount} câu hỏi CHƯA lựa chọn đáp án</span>. Những câu chưa làm sẽ bị tính là sai!
                      </div>
                    </div>
                  ) : (
                    <div className="bg-green-100 border border-green-400 p-2 text-green-800 font-bold text-[11px] text-center">
                      🌟 Tuyệt vời! Bạn đã hoàn thành lựa chọn đầy đủ 100% đề thi!
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => setShowSubmitModal(false)}
                  className="flex-1 py-3 bg-zinc-100 hover:bg-zinc-200 text-zinc-900 text-xs font-black uppercase tracking-wider border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all cursor-pointer"
                >
                  Quay lại làm tiếp
                </button>
                <button
                  onClick={handleFinalSubmit}
                  className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white text-xs font-black uppercase tracking-wider border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all cursor-pointer"
                >
                  Nộp & Chấm Điểm 🏁
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* 2. RESTART EXAM CONFIRMATION MODAL */}
        {showRestartModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              className="bg-white border-4 border-black p-6 md:p-8 max-w-md w-full shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-6"
            >
              <div className="flex items-start gap-3 border-b-2 border-black pb-3">
                <RotateCcw className="w-8 h-8 text-yellow-550 shrink-0" />
                <div>
                  <h3 className="text-lg font-black uppercase tracking-tight text-zinc-950">
                    Bắt đầu lại đề thi?
                  </h3>
                  <span className="text-[10px] text-zinc-400 font-extrabold uppercase tracking-widest block leading-none mt-0.5">Đặt lại phiên làm bài hiện tại</span>
                </div>
              </div>

              <p className="text-xs text-zinc-700 font-bold leading-relaxed">
                Bạn muốn bắt đầu thi lại đề thi này từ đầu? Toàn bộ các đáp án bạn đã chọn và đồng hồ đếm giờ sẽ được đặt lại về 0. Hành động này không thể hoàn tác!
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => setShowRestartModal(false)}
                  className="flex-1 py-3 bg-zinc-150 hover:bg-zinc-200 text-zinc-800 text-xs font-black uppercase tracking-wider border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  onClick={handleFinalRestart}
                  className="flex-1 py-3 bg-yellow-400 hover:bg-yellow-500 text-black text-xs font-black uppercase tracking-wider border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all cursor-pointer"
                >
                  Đồng ý đặt lại 🔄
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* 3. EXIT EXAM CONFIRMATION MODAL */}
        {showExitModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              className="bg-white border-4 border-black p-6 md:p-8 max-w-md w-full shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-6"
            >
              <div className="flex items-start gap-4">
                <div className="p-3 bg-red-100 border-2 border-black text-red-600 shrink-0">
                  <AlertTriangle className="w-8 h-8" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-lg font-black uppercase tracking-tight text-zinc-950">
                    XÁC NHẬN THOÁT PHÒNG THI MÀN HÌNH CHÍNH?
                  </h3>
                  <p className="text-xs text-zinc-700 font-bold leading-relaxed">
                    Tiến trình thi hiện tại của bạn sẽ tạm thời được lưu lại trong bộ nhớ thiết bị. Bạn có thể khôi phục lại lúc quay trở lại hoặc bắt đầu một kỳ kiểm tra hoàn toàn mới.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => setShowExitModal(false)}
                  className="flex-1 py-3 bg-zinc-150 hover:bg-zinc-200 text-zinc-800 text-xs font-black uppercase tracking-wider border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all cursor-pointer"
                >
                  Quay lại làm tiếp
                </button>
                <button
                  onClick={() => {
                    setShowExitModal(false);
                    onBackToLobby();
                  }}
                  className="flex-1 py-3 bg-red-600 hover:bg-red-750 text-white text-xs font-black uppercase tracking-wider border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all cursor-pointer"
                >
                  Xác nhận thoát 🚪
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
