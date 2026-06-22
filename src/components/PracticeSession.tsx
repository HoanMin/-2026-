import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, Shuffle, ChevronLeft, ChevronRight, RotateCcw, 
  CheckCircle2, XCircle, ArrowLeft, RefreshCw, Sparkles, Check, X, AlertTriangle, Play
} from 'lucide-react';
import { Question, CH_NAMES, CH_FULL, ALL_QUESTIONS } from '../questions';
import { generateExplanation, saveSessionToLocalStorage, saveWrongQuestionToBank, removeWrongQuestionFromBank } from '../utils';

interface PracticeSessionProps {
  chapter: string;
  isShuffled: boolean;
  onBackToLobby: () => void;
  restoredState?: any; // To allow recovery
}

export default function PracticeSession({ 
  chapter, 
  isShuffled, 
  onBackToLobby,
  restoredState 
}: PracticeSessionProps) {
  
  // 1. Initialize state (prioritize restoredState if present)
  const [questions, setQuestions] = useState<Question[]>(() => {
    if (restoredState && restoredState.questions) {
      return restoredState.questions;
    }
    let subset: Question[] = [];
    if (chapter === 'wrong') {
      try {
        const savedWrongStr = localStorage.getItem('korean_exam_wrong_history') || '[]';
        const errorBank = JSON.parse(savedWrongStr);
        subset = errorBank.map((item: any) => ({
          ch: item.ch,
          q: item.q,
          opts: item.opts,
          ans: item.ans
        }));
      } catch (err) {
        subset = [];
      }
    } else {
      subset = chapter === 'all' 
        ? [...ALL_QUESTIONS] 
        : ALL_QUESTIONS.filter(q => q.ch === parseInt(chapter));
    }
    
    if (isShuffled) {
      subset = [...subset].sort(() => Math.random() - 0.5);
    }
    return subset;
  });

  const [answers, setAnswers] = useState<Record<number, number>>(() => {
    return restoredState?.answers || {};
  });

  const [currentIndex, setCurrentIndex] = useState<number>(() => {
    return restoredState?.currentIndex || 0;
  });

  const [isReviewMode, setIsReviewMode] = useState<boolean>(() => {
    return restoredState?.isReviewMode || false;
  });

  const [wrongIndicesBatch, setWrongIndicesBatch] = useState<number[]>(() => {
    return restoredState?.wrongIndicesBatch || [];
  });

  const [reviewIndex, setReviewIndex] = useState<number>(() => {
    return restoredState?.reviewIndex || 0;
  });

  const [newQuestionsAnsweredInBatchCount, setNewQuestionsAnsweredInBatchCount] = useState<number>(() => {
    return restoredState?.newQuestionsAnsweredInBatchCount || 0;
  });

  const [batchThreshold, setBatchThreshold] = useState<number>(() => {
    return restoredState?.batchThreshold || 10;
  });

  const [isFinished, setIsFinished] = useState<boolean>(() => {
    return restoredState?.isFinished || false;
  });

  // Track review attempts in review mode
  const [tempReviewAnswerIdx, setTempReviewAnswerIdx] = useState<number | null>(null);
  const [tempReviewIsCorrect, setTempReviewIsCorrect] = useState<boolean | null>(null);

  // Custom modal trigger states
  const [showResetModal, setShowResetModal] = useState<boolean>(false);

  // 2. Continuous Auto-save to LocalStorage on change
  useEffect(() => {
    if (isFinished) {
      // Clear current running practice so they don't get prompted again on next startup
      saveSessionToLocalStorage({
        view: 'lobby',
        practiceState: null,
        examState: null
      });
      return;
    }

    saveSessionToLocalStorage({
      view: 'practice',
      practiceState: {
        chapter,
        isShuffled,
        questions,
        answers,
        currentIndex,
        isReviewMode,
        wrongIndicesBatch,
        reviewIndex,
        newQuestionsAnsweredInBatchCount,
        batchThreshold,
        reviewAnsweredOptionIdx: tempReviewAnswerIdx,
        reviewIsCorrect: tempReviewIsCorrect,
        isFinished
      },
      examState: null
    });
  }, [
    questions, answers, currentIndex, isReviewMode, 
    wrongIndicesBatch, reviewIndex, newQuestionsAnsweredInBatchCount, 
    batchThreshold, isFinished, tempReviewAnswerIdx, tempReviewIsCorrect, chapter, isShuffled
  ]);

  // Reset temp states when active question in review changes
  useEffect(() => {
    setTempReviewAnswerIdx(null);
    setTempReviewIsCorrect(null);
  }, [reviewIndex, isReviewMode]);

  // Save general history stats when completed
  useEffect(() => {
    if (isFinished && questions.length > 0) {
      try {
        const statsStr = localStorage.getItem('korean_exam_historic_stats') || '{"practiceSessions":0,"examsPassed":0,"totalCorrectAnswers":0}';
        const stats = JSON.parse(statsStr);
        stats.practiceSessions += 1;
        
        // Count correct on first attempts
        let initialCorrectCount = 0;
        questions.forEach((q, idx) => {
          if (answers[idx] === q.ans) {
            initialCorrectCount++;
          }
        });
        stats.totalCorrectAnswers += initialCorrectCount;
        
        localStorage.setItem('korean_exam_historic_stats', JSON.stringify(stats));
      } catch (err) {}
    }
  }, [isFinished, questions, answers]);

  // Core pointers
  const activeQuestion = questions[currentIndex];
  const isQuestionAnswered = answers[currentIndex] !== undefined;
  const selectedOptionIdx = answers[currentIndex];

  // Review mode active pointers
  const reviewQuestionIdxInMain = wrongIndicesBatch[reviewIndex];
  const activeReviewQuestion = questions[reviewQuestionIdxInMain];

  // Computations
  const stats = useMemo(() => {
    const answeredCount = Object.keys(answers).length;
    let correct = 0;
    let wrong = 0;
    questions.forEach((q, idx) => {
      const ans = answers[idx];
      if (ans !== undefined) {
        if (ans === q.ans) correct++;
        else wrong++;
      }
    });

    return {
      correct,
      wrong,
      answeredCount,
      total: questions.length,
      percentage: questions.length > 0 ? Math.round((answeredCount / questions.length) * 100) : 0
    };
  }, [answers, questions]);

  // Select option in normal mode
  const selectOptionNormal = (optIdx: number) => {
    if (isQuestionAnswered) return; // Answer locked
    
    const isCorrect = optIdx === activeQuestion.ans;
    
    setAnswers(prev => ({ ...prev, [currentIndex]: optIdx }));
    setNewQuestionsAnsweredInBatchCount(prev => prev + 1);

    if (!isCorrect) {
      setWrongIndicesBatch(prev => [...prev, currentIndex]);
      saveWrongQuestionToBank(activeQuestion); // Persist to persistent mistake bank
    }
  };

  // Select option in review mode (must correct it)
  const selectOptionReview = (optIdx: number) => {
    const isCorrect = optIdx === activeReviewQuestion.ans;
    setTempReviewAnswerIdx(optIdx);
    setTempReviewIsCorrect(isCorrect);
  };

  // Progress to next normal question or trigger review mode if threshold met
  const handleNextNormal = () => {
    const isLastQuestionOverall = currentIndex === questions.length - 1;
    const isBatchFinished = newQuestionsAnsweredInBatchCount >= batchThreshold;

    if (isBatchFinished || isLastQuestionOverall) {
      if (wrongIndicesBatch.length > 0) {
        setIsReviewMode(true);
        setReviewIndex(0);
      } else {
        if (isLastQuestionOverall) {
          setIsFinished(true);
        } else {
          setNewQuestionsAnsweredInBatchCount(0);
          setBatchThreshold(5); // subsequent batches are size 5
          setCurrentIndex(prev => prev + 1);
        }
      }
    } else {
      setCurrentIndex(prev => prev + 1);
    }
  };

  // Progress inside review mode or resume normal mode
  const handleNextReview = () => {
    if (!tempReviewIsCorrect) return; // Can't progress until corrected

    // Remove from the persistent wrong answers bank as the user corrected this mistake successfully!
    removeWrongQuestionFromBank(activeReviewQuestion.q, activeReviewQuestion.ch);

    // Correcting in the main answers record so map updates correctly!
    setAnswers(prev => ({
      ...prev,
      [reviewQuestionIdxInMain]: activeReviewQuestion.ans // Change to correct answer
    }));

    if (reviewIndex < wrongIndicesBatch.length - 1) {
      setReviewIndex(prev => prev + 1);
    } else {
      // Completed all corrections in this batch!
      setIsReviewMode(false);
      setWrongIndicesBatch([]);
      setNewQuestionsAnsweredInBatchCount(0);
      setBatchThreshold(5);

      const isLastQuestionOverall = currentIndex === questions.length - 1;
      if (isLastQuestionOverall) {
        setIsFinished(true);
      } else {
        setCurrentIndex(prev => prev + 1);
      }
    }
  };

  // Force re-quiz: opens the custom warning dialog modal
  const handleReset = () => {
    setShowResetModal(true);
  };

  const handleFinalReset = () => {
    setAnswers({});
    setCurrentIndex(0);
    setIsReviewMode(false);
    setWrongIndicesBatch([]);
    setReviewIndex(0);
    setNewQuestionsAnsweredInBatchCount(0);
    setBatchThreshold(10);
    setIsFinished(false);
    setShowResetModal(false);
  };

  // Return congrats screen
  if (isFinished) {
    return (
      <div className="max-w-4xl mx-auto py-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white border-4 border-black p-8 md:p-12 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] text-center space-y-8"
        >
          <div className="w-20 h-20 bg-green-400 border-4 border-black flex items-center justify-center mx-auto shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <Sparkles className="w-12 h-12 text-black" />
          </div>

          <div className="space-y-4">
            <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter text-zinc-950">HOÀN THÀNH LUYỆN TẬP</h2>
            <p className="text-xs md:text-sm text-zinc-500 font-extrabold uppercase tracking-widest max-w-lg mx-auto">
              Chương: {chapter === 'wrong' ? 'Tập trung sửa câu làm sai 🎯' : chapter === 'all' ? 'Tất cả chương học' : CH_NAMES[parseInt(chapter)]}
            </p>
            <p className="text-sm md:text-base text-zinc-700 font-bold max-w-xl mx-auto">
              Tuyệt vời! Bạn đã hoàn thành toàn bộ câu hỏi trắc nghiệm của lượt học vừa rồi. Bằng việc kích hoạt chế độ tự ôn tập ép sửa câu sai, bạn đã nắm trọn vẹn lý thuyết học trình của chương học này!
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
            <div className="bg-zinc-50 border-2 border-black p-4 text-center">
              <span className="text-[10px] text-zinc-400 font-black uppercase">TỔNG SỐ CÂU</span>
              <div className="text-3xl font-black mt-1 text-zinc-900">{questions.length}</div>
            </div>
            <div className="bg-zinc-50 border-2 border-black p-4 text-center">
              <span className="text-[10px] text-zinc-400 font-black uppercase">SỐ CÂU ĐÃ ÔN</span>
              <div className="text-3xl font-black mt-1 text-green-600">{questions.length}</div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <button
              onClick={() => {
                setAnswers({});
                setCurrentIndex(0);
                setIsReviewMode(false);
                setWrongIndicesBatch([]);
                setReviewIndex(0);
                setNewQuestionsAnsweredInBatchCount(0);
                setBatchThreshold(10);
                setIsFinished(false);
              }}
              className="py-4 px-8 bg-blue-600 hover:bg-blue-700 text-white text-xs font-black uppercase tracking-wider border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all cursor-pointer"
            >
              🔄 LUYỆN TẬP LẠI CHƯƠNG NÀY
            </button>
            <button
              onClick={onBackToLobby}
              className="py-4 px-8 bg-zinc-900 hover:bg-black text-white text-xs font-black uppercase tracking-wider border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all cursor-pointer"
            >
              🏠 QUAY VỀ SẢNH CHÍNH
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-6 py-4 max-w-4xl mx-auto">
      {/* Top action header */}
      <div className="flex items-center justify-between border-b-4 border-black pb-4">
        <button
          onClick={onBackToLobby}
          className="inline-flex items-center gap-2 text-xs font-black uppercase text-zinc-900 hover:text-blue-600 cursor-pointer"
          id="practiceBackLobbyBtn"
        >
          <ArrowLeft className="w-4 h-4 stroke-[2.5px]" /> QUAY VỀ SẢNH CHÍNH
        </button>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-blue-100 border-2 border-black text-blue-700 font-black text-xs uppercase">
            CHẾ ĐỘ LUYỆN TẬP
          </span>
          <span className="hidden sm:inline-block px-3 py-1 bg-yellow-400 border-2 border-black text-black font-mono text-xs font-black uppercase">
            {chapter === 'wrong' ? 'ÔN TẬP CÂU SAI 🎯' : chapter === 'all' ? 'TẤT CẢ CHƯƠNG' : `CHƯƠNG ${chapter}`}
          </span>
        </div>
      </div>

      {/* Stats row */}
      <div className="bg-white border-4 border-black p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="bg-black text-white px-3 py-2 border-2 border-black font-mono font-black text-sm">
            CÂU {isReviewMode ? `${reviewQuestionIdxInMain + 1} (SỬA SAI)` : `${currentIndex + 1}`} / {questions.length}
          </div>
          <p className="text-xs font-black uppercase text-zinc-500">
            {isReviewMode ? (
              <span className="text-red-500 flex items-center gap-1.5 animation-pulse">
                <AlertTriangle className="w-3.5 h-3.5" /> ĐANG SỬA ĐỢT SAI THỨ {reviewIndex + 1}/{wrongIndicesBatch.length}
              </span>
            ) : (
              <span>Tiến độ đợt câu hỏi: <strong className="text-zinc-950 font-black">{newQuestionsAnsweredInBatchCount} / {batchThreshold}</strong> câu</span>
            )}
          </p>
        </div>

        {/* Global complete progression */}
        <div className="flex items-center gap-4 w-full sm:w-auto justify-end">
          <div className="w-24 sm:w-40 h-5 bg-zinc-200 border-2 border-black relative inline-block overflow-hidden">
            <div 
              className="h-full bg-blue-600 border-r-2 border-black transition-all duration-300" 
              style={{ width: `${stats.percentage}%` }}
            />
          </div>
          <span className="text-xs font-mono font-black shrink-0 text-zinc-700">ĐÃ LÀM: {stats.answeredCount}/{stats.total} ({stats.percentage}%)</span>
        </div>
      </div>

      {/* Mini warning when in review mode */}
      <AnimatePresence mode="wait">
        {isReviewMode && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="bg-zinc-950 text-white border-4 border-black p-4 md:p-5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-start gap-4"
          >
            <div className="p-2 bg-yellow-400 border-2 border-black text-black shrink-0">
              <AlertTriangle className="w-6 h-6 stroke-[2.5px] animate-bounce" />
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-black uppercase tracking-tight text-yellow-400">🚨 ĐÃ VÀO VÒNG LẶP SỬA CÂU SAI!</h4>
              <p className="text-xs text-zinc-300 font-bold leading-normal">
                Hệ thống tự động ngắt câu hỏi học mới và quay lại đợt <span className="text-white underline font-black">{wrongIndicesBatch.length} câu</span> bạn đã trả lời chưa đúng.
                Bạn bắt buộc phải chọn đúng đáp án chính xác của từng câu dưới đây mới được phép làm tiếp các câu mới!
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main interactive Question container */}
      <AnimatePresence mode="wait">
        <motion.div
          key={isReviewMode ? `review-${reviewQuestionIdxInMain}` : `normal-${currentIndex}`}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10 }}
          transition={{ duration: 0.15 }}
          className="bg-white border-4 border-black p-6 md:p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-6"
        >
          {/* Question title area */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-white bg-black px-2 py-0.5 border border-black font-mono">
                CHƯƠNG {isReviewMode ? activeReviewQuestion.ch : activeQuestion.ch}
              </span>
              <span className="text-[10px] font-black uppercase tracking-normal text-zinc-500">
                {CH_FULL[isReviewMode ? activeReviewQuestion.ch : activeQuestion.ch]}
              </span>
            </div>

            <div className="flex gap-4 items-start">
              <span className="flex-none w-10 h-10 border-4 border-black bg-yellow-400 text-black text-lg font-black flex items-center justify-center font-mono shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                {isReviewMode ? reviewQuestionIdxInMain + 1 : currentIndex + 1}
              </span>
              <h3 className="text-lg md:text-xl font-black text-zinc-950 leading-relaxed pt-1 select-none">
                {isReviewMode ? activeReviewQuestion.q : activeQuestion.q}
              </h3>
            </div>
          </div>

          {/* Options select layout */}
          <div className="space-y-3.5">
            {(isReviewMode ? activeReviewQuestion.opts : activeQuestion.opts).map((opt, optIdx) => {
              const currentAnsIdx = isReviewMode ? tempReviewAnswerIdx : selectedOptionIdx;
              const hasAnsweredCurrent = isReviewMode ? (tempReviewAnswerIdx !== null) : isQuestionAnswered;
              const correctIdx = isReviewMode ? activeReviewQuestion.ans : activeQuestion.ans;

              const isCorrectAnswer = optIdx === correctIdx;
              const isSelected = optIdx === currentAnsIdx;

              let btnStyle = "border-4 border-black bg-white text-zinc-900 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:bg-zinc-50";
              
              if (hasAnsweredCurrent) {
                if (isCorrectAnswer) {
                  btnStyle = "border-4 border-black bg-green-400 text-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] font-bold";
                } else if (isSelected) {
                  btnStyle = "border-4 border-black bg-red-400 text-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]";
                } else {
                  btnStyle = "border-2 border-zinc-200 bg-zinc-50/50 text-zinc-400 opacity-60 shadow-none scale-[0.98]";
                }
              }

              return (
                <button
                  key={optIdx}
                  disabled={hasAnsweredCurrent && (!isReviewMode || tempReviewIsCorrect === true)}
                  onClick={() => {
                    if (isReviewMode) {
                      selectOptionReview(optIdx);
                    } else {
                      selectOptionNormal(optIdx);
                    }
                  }}
                  className={`w-full text-left p-4 flex items-start gap-3.5 transition-all relative ${
                    (!hasAnsweredCurrent || (isReviewMode && tempReviewIsCorrect === false)) 
                      ? 'cursor-pointer hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none' 
                      : 'cursor-default'
                  } ${btnStyle}`}
                >
                  <span className={`w-6 h-6 border-2 border-black shrink-0 flex items-center justify-center text-xs font-mono font-black transition-all ${
                    hasAnsweredCurrent 
                      ? isCorrectAnswer 
                        ? 'bg-black text-white' 
                        : isSelected 
                          ? 'bg-black text-white' 
                          : 'bg-zinc-100 text-zinc-400 border-zinc-200'
                      : 'bg-white text-black'
                  }`}>
                    {optIdx + 1}
                  </span>

                  <span className="text-xs md:text-sm leading-relaxed pr-6 font-bold">{opt}</span>

                  {/* Icon overlays */}
                  {hasAnsweredCurrent && isCorrectAnswer && (
                    <Check className="w-5 h-5 text-black stroke-[3px] absolute right-4 top-4.5" />
                  )}
                  {hasAnsweredCurrent && isSelected && !isCorrectAnswer && (
                    <X className="w-5 h-5 text-black stroke-[3px] absolute right-4 top-4.5" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Interactive explanation block appear immediately after choice */}
          <AnimatePresence>
            {((!isReviewMode && isQuestionAnswered) || (isReviewMode && tempReviewAnswerIdx !== null)) && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-5 border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-black ${
                  (isReviewMode ? tempReviewIsCorrect : (selectedOptionIdx === activeQuestion.ans))
                    ? 'bg-green-50'
                    : 'bg-red-50'
                }`}
              >
                <div className="flex items-center gap-2 font-black uppercase text-xs mb-2">
                  {(isReviewMode ? tempReviewIsCorrect : (selectedOptionIdx === activeQuestion.ans)) ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-green-700 stroke-[3px]" />
                      <span>정답입니다! (ĐÁP ÁN CHÍNH XÁC QUY CHUẨN!)</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5 text-rose-700 stroke-[3px]" />
                      <span>오답입니다! (ĐÁP ÁN CHƯA CHÍNH XÁC)</span>
                    </>
                  )}
                </div>

                <div className="text-xs leading-relaxed font-bold uppercase opacity-95">
                  MẪU ĐỐI CHIẾU: ĐÁP ÁN HOÀN TOÀN ĐÚNG LÀ PHƯƠNG ÁN SỐ{' '}
                  <strong className="underline text-sm font-black">
                    {(isReviewMode ? activeReviewQuestion.ans : activeQuestion.ans) + 1}
                  </strong>
                  <div className="normal-case italic border-l-4 border-black pl-3 py-1 font-normal bg-white mt-1 text-zinc-900 leading-normal mb-3">
                    {(isReviewMode ? activeReviewQuestion.opts[activeReviewQuestion.ans] : activeQuestion.opts[activeQuestion.ans])}
                  </div>
                </div>

                {/* Explanations section */}
                <div className="space-y-2.5 mt-3 pt-3 border-t-2 border-dashed border-black/10 text-xs">
                  {/* LÝ DO ĐÚNG */}
                  <div className="bg-white/80 p-2.5 border-l-3 border-green-600">
                    <p className="font-extrabold text-green-850 uppercase tracking-wider text-[10px] mb-0.5">LÝ DO ĐÚNG:</p>
                    <p className="text-zinc-800 leading-relaxed font-semibold">
                      Phương án {(isReviewMode ? activeReviewQuestion.ans : activeQuestion.ans) + 1} là đáp án chính xác theo giáo trình lý thuyết chuẩn của Keimyung University. Đáp án này khái quát đúng quy tắc, tính chất cốt lõi của bài học và phương pháp giảng dạy.
                    </p>
                  </div>

                  {/* LÝ DO SAI */}
                  {!(isReviewMode ? tempReviewIsCorrect : (selectedOptionIdx === activeQuestion.ans)) && (
                    <div className="bg-white/80 p-2.5 border-l-3 border-red-500">
                      <p className="font-extrabold text-red-850 uppercase tracking-wider text-[10px] mb-0.5">LÝ DO SAI (Phương án bạn đã chọn):</p>
                      <p className="text-zinc-800 leading-relaxed font-semibold">
                        Lựa chọn "{isReviewMode ? activeReviewQuestion.opts[tempReviewAnswerIdx!] : activeQuestion.opts[selectedOptionIdx!]}" chưa đúng vì nó vi phạm các khái niệm khoa học, các nét khu biệt trong giảng dạy hoặc bị biến đổi sai khác so với tài liệu gốc của chương này.
                      </p>
                    </div>
                  )}

                  <div className="text-zinc-700 leading-normal bg-white/40 p-2.5">
                    <p className="font-black text-zinc-800 uppercase text-[9px] mb-0.5">Phân tích chuyên môn sâu:</p>
                    <p className="leading-relaxed font-medium">{generateExplanation(isReviewMode ? activeReviewQuestion : activeQuestion)}</p>
                  </div>
                </div>

                {/* Try again feedback inside review mode */}
                {isReviewMode && tempReviewIsCorrect === false && (
                  <div className="mt-4 p-3 bg-zinc-950 text-yellow-400 font-mono font-black text-[11px] uppercase border-2 border-black animate-pulse flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 text-yellow-400" />
                    <span>LỰA CHỌN SAI RỒI! HÃY BẤM CHỌN LẠI CÁC PHƯƠNG ÁN KHÁC TRÊN ĐỂ SỬA ĐÚNG CÂU HỎI NÀY!</span>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>

      {/* Action navigation tray */}
      <div className="flex flex-col sm:flex-row items-center gap-3.5 justify-between">
        <div className="flex gap-3 w-full sm:w-auto">
          {/* Prevent back navigation to maintain strict review constraints, but allow for normal if they want */}
          <button 
            disabled={isReviewMode || currentIndex === 0}
            onClick={() => setCurrentIndex(prev => prev - 1)}
            className="flex-1 sm:flex-none justify-center inline-flex items-center gap-2 px-5 py-3.5 bg-white border-4 border-black text-black text-xs font-black uppercase tracking-wider shadow-[3px_3px_0px_0px_black] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:translate-x-0 disabled:hover:translate-y-0 disabled:hover:shadow-[3px_3px_0px_0px_black] cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 stroke-[3px]" /> LÙI CÂU
          </button>
          
          <button 
            disabled={isReviewMode}
            onClick={() => {
              if (currentIndex < questions.length - 1) {
                setCurrentIndex(prev => prev + 1);
              }
            }}
            className="flex-1 sm:flex-none justify-center inline-flex items-center gap-2 px-5 py-3.5 bg-white border-4 border-black text-black text-xs font-black uppercase tracking-wider shadow-[3px_3px_0px_0px_black] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:translate-x-0 disabled:hover:translate-y-0 disabled:hover:shadow-[3px_3px_0px_0px_black] cursor-pointer"
          >
            CÂU TIẾP <ChevronRight className="w-4 h-4 stroke-[3px]" />
          </button>
        </div>

        <div className="flex gap-3 w-full sm:w-auto">
          <button
            onClick={handleReset}
            className="flex-1 sm:flex-none justify-center inline-flex items-center gap-2 px-5 py-3.5 bg-amber-400 hover:bg-amber-500 border-4 border-black text-black text-xs font-black uppercase tracking-wider shadow-[3px_3px_0px_0px_black] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 stroke-[3.5px]" /> LÀM LẠI
          </button>

          {isReviewMode ? (
            <button
              disabled={tempReviewIsCorrect !== true}
              onClick={handleNextReview}
              className="flex-1 sm:flex-none justify-center inline-flex items-center gap-2 px-6 py-3.5 bg-green-500 hover:bg-green-600 text-black text-xs font-black uppercase tracking-wider border-4 border-black shadow-[4px_4px_0px_0px_black] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-x-0 disabled:hover:translate-y-0 disabled:hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
              id="confirmCorrectionBtn"
            >
              <span>XÁC NHẬN SỬA SAI & TIẾP TỤC</span>
            </button>
          ) : (
            <button
              disabled={!isQuestionAnswered}
              onClick={handleNextNormal}
              className="flex-1 sm:flex-none justify-center inline-flex items-center gap-2 px-6 py-3.5 bg-emerald-500 hover:bg-emerald-600 text-black text-xs font-black uppercase tracking-wider border-4 border-black shadow-[4px_4px_0px_0px_black] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-x-0 disabled:hover:translate-y-0 disabled:hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
              id="submitNormalQuestionBtn"
            >
              <span>{currentIndex === questions.length - 1 ? 'XEM KẾT QUẢ CUỐI' : 'NỘP ĐÁP ÁN & TIẾP TỤC'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Brutalist Question list quick navigator */}
      <div className="bg-zinc-50 border-4 border-black p-4 space-y-2">
        <div className="flex items-center justify-between text-[11px] font-black uppercase text-zinc-500">
          <span>BẢN ĐỒ CÂU HỎI NHANH</span>
          <span>BẤM SỐ ĐỂ DI CHUYỂN</span>
        </div>
        <div className="flex flex-wrap gap-1.5 max-h-[140px] overflow-y-auto pr-1">
          {questions.map((q, idx) => {
            const isAns = answers[idx] !== undefined;
            const isCorrect = isAns && answers[idx] === q.ans;
            const isCurrent = idx === currentIndex && !isReviewMode;
            
            // Check if is wrong in standard batching
            const isWrong = isAns && answers[idx] !== q.ans;

            let indicatorStyle = "bg-white border-2 border-zinc-400 text-zinc-700 hover:border-black";
            if (isCurrent) {
              indicatorStyle = "bg-yellow-400 border-2 border-black text-black font-black font-mono shadow-[2px_2px_0px_0px_black]";
            } else if (isReviewMode && wrongIndicesBatch[reviewIndex] === idx) {
              indicatorStyle = "bg-purple-600 text-white border-2 border-black animate-pulse font-black";
            } else if (isCorrect) {
              indicatorStyle = "bg-green-500 border-2 border-black text-black font-black";
            } else if (isWrong) {
              indicatorStyle = "bg-red-400 border-2 border-black text-black font-black";
            }

            return (
              <button
                key={idx}
                disabled={isReviewMode}
                onClick={() => setCurrentIndex(idx)}
                className={`w-8.5 h-8.5 text-[11px] font-bold flex items-center justify-center cursor-pointer transition-all ${indicatorStyle}`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* CUSTOM OVERLAY DIALOG MODALS */}
      <AnimatePresence>
        {showResetModal && (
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
                    Bắt đầu lại luyện tập?
                  </h3>
                  <span className="text-[10px] text-zinc-400 font-extrabold uppercase tracking-widest block leading-none mt-0.5">Đặt lại phiên luyện tập hiện tại</span>
                </div>
              </div>

              <p className="text-xs text-zinc-700 font-bold leading-relaxed">
                Bạn muốn bắt đầu ôn luyện lại từ đầu chương này không? Toàn bộ các câu trả lời đúng sai và các câu hỏi học lỗi trước đó sẽ được xóa bỏ để rèn luyện lại một lượt mới.
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => setShowResetModal(false)}
                  className="flex-1 py-3 bg-zinc-150 hover:bg-zinc-200 text-zinc-800 text-xs font-black uppercase tracking-wider border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  onClick={handleFinalReset}
                  className="flex-1 py-3 bg-yellow-400 hover:bg-yellow-500 text-black text-xs font-black uppercase tracking-wider border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all cursor-pointer"
                >
                  Đồng ý làm mới 🔄
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
