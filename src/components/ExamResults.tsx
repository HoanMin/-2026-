import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { Check, X, Award, RotateCcw, Home, Filter, Layers, HelpCircle, FileCheck2 } from 'lucide-react';
import { Question, CH_NAMES } from '../questions';
import { generateExplanation } from '../utils';

interface ExamResultsProps {
  questions: Question[];
  answers: Record<number, number>;
  onRestart: () => void;
  onBackToLobby: () => void;
}

export default function ExamResults({ questions, answers, onRestart, onBackToLobby }: ExamResultsProps) {
  const [filterType, setFilterType] = useState<'all' | 'correct' | 'wrong'>('all');

  // Compute stats
  const stats = useMemo(() => {
    const total = questions.length;
    let correct = 0;
    questions.forEach((q, idx) => {
      if (answers[idx] === q.ans) {
        correct++;
      }
    });
    const wrong = total - correct;
    const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;
    const score = total > 0 ? ((correct * 10) / total).toFixed(1) : '0.0';

    return {
      total,
      correct,
      wrong,
      percentage,
      score
    };
  }, [questions, answers]);

  // Filtered dataset
  const filteredQuestions = useMemo(() => {
    return questions.map((q, idx) => ({ q, idx })).filter(({ q, idx }) => {
      const isCorrect = answers[idx] === q.ans;
      if (filterType === 'correct') return isCorrect;
      if (filterType === 'wrong') return !isCorrect;
      return true;
    });
  }, [questions, answers, filterType]);

  // Messages depending on scoring
  const getRatingMessage = (percentage: number) => {
    if (percentage >= 90) return { title: "🎉 ĐẬT GRADE A+ XUẤT SẮC!", text: "Bản lĩnh học tập hoàn hảo! Bạn đã nắm chắc gần như toàn bộ bí quyết lý thuyết của giáo trình.", color: "text-emerald-600 bg-emerald-50 border-emerald-500" };
    if (percentage >= 75) return { title: "👍 GRADE B - ĐẠT YÊU CẦU TỐT!", text: "Kết quả khả quan! Bạn chỉ cần rà soát lại các câu sai để chuẩn bị lấy điểm 10 dễ dàng.", color: "text-blue-600 bg-blue-50 border-blue-500" };
    if (percentage >= 50) return { title: "📖 GRADE C - ĐẠT MỨC TRUNG BÌNH!", text: "Có nền tảng nhưng chưa thực sự hiểu sâu. Hãy ôn tập kỹ các lý giải chương tương ứng.", color: "text-yellow-600 bg-yellow-50 border-yellow-500" };
    return { title: "📚 GRADE D - CHƯA ĐẠT CHỈ TIÊU!", text: "Kiến thức bị hổng khá nhiều. Bạn hãy sử dụng chế độ Luyện tập để vá lại lỗ hổng.", color: "text-rose-600 bg-rose-50 border-rose-500" };
  };

  const rating = getRatingMessage(stats.percentage);

  return (
    <div className="space-y-8 animate-fade-in max-w-4xl mx-auto">
      
      {/* Visual Header Grid Panel */}
      <div className="bg-zinc-950 border-4 border-black text-white p-6 md:p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden">
        <div className="absolute right-0 bottom-0 opacity-5 text-9xl font-black uppercase pointer-events-none select-none">
          EXAM
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          <div className="space-y-2 text-center md:text-left">
            <span className="text-[10px] bg-red-600 border border-red-500 text-white px-2.5 py-1 tracking-widest font-black uppercase inline-block">
              PHIẾU BÁO ĐIỂM CHÍNH THỨC
            </span>
            <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter text-yellow-300">KẾT QUẢ THI THỬ</h2>
            <p className="text-xs text-zinc-400 font-extrabold uppercase tracking-wide">
              Môn: 외국어로서의 한국어교육론 (Giáo dục tiếng Hàn như một ngoại ngữ)
            </p>
          </div>

          {/* Points Display Brutalist Badge */}
          <div className="bg-yellow-400 border-4 border-black text-black px-8 py-5 text-center shrink-0 shadow-[4px_4px_0px_0px_white]">
            <span className="text-[10px] font-black uppercase tracking-wider text-black/60 block mb-1">ĐIỂM SỐ CHUẨN</span>
            <span className="text-5xl font-mono font-black tracking-tight">{stats.score}</span>
            <span className="text-xs font-black block mt-1">/ 10.0 ĐIỂM</span>
          </div>
        </div>
      </div>

      {/* Overview Analytics Board */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border-4 border-black p-4 text-center shadow-[4px_4px_0px_0px_black] flex flex-col justify-center">
          <span className="text-[10px] text-zinc-400 font-black uppercase">TỔNG SỐ CÂU THI</span>
          <span className="text-3xl font-black text-zinc-950 mt-1">{stats.total}</span>
        </div>
        <div className="bg-white border-4 border-black p-4 text-center shadow-[4px_4px_0px_0px_black] flex flex-col justify-center">
          <span className="text-[10px] text-zinc-400 font-black uppercase text-green-700">TRẢ LỜI ĐÚNG</span>
          <span className="text-3xl font-black text-green-600 mt-1">{stats.correct}</span>
        </div>
        <div className="bg-white border-4 border-black p-4 text-center shadow-[4px_4px_0px_0px_black] flex flex-col justify-center">
          <span className="text-[10px] text-zinc-400 font-black uppercase text-rose-700">TRẢ LỜI SAI</span>
          <span className="text-3xl font-black text-rose-500 mt-1">{stats.wrong}</span>
        </div>
        <div className="bg-white border-4 border-black p-4 text-center shadow-[4px_4px_0px_0px_black] flex flex-col justify-center">
          <span className="text-[10px] text-zinc-400 font-black uppercase">TỶ LỆ CHÍNH XÁC</span>
          <span className="text-3xl font-black text-blue-600 mt-1">{stats.percentage}%</span>
        </div>
      </div>

      {/* Grade Advice Box */}
      <div className={`border-4 border-black p-5 flex items-start gap-4 shadow-[4px_4px_0px_0px_black] ${rating.color}`}>
        <Award className="w-10 h-10 shrink-0 stroke-[2.5px]" />
        <div>
          <h4 className="text-sm font-black uppercase tracking-tight">{rating.title}</h4>
          <p className="text-xs font-bold leading-relaxed mt-1 text-zinc-800">{rating.text}</p>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-zinc-100 border-4 border-black p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 text-xs font-black uppercase tracking-wider text-zinc-700">
          <Filter className="w-4 h-4 text-zinc-500 shrink-0" />
          <span>LỌC DANH SÁCH REVIEW:</span>
        </div>

        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={() => setFilterType('all')}
            className={`flex-1 sm:flex-none px-4 py-2 text-xs font-black uppercase tracking-tight border-2 border-black cursor-pointer transition-all ${
              filterType === 'all' ? 'bg-black text-white' : 'bg-white text-zinc-800 hover:bg-zinc-200'
            }`}
          >
            Tất cả ({stats.total})
          </button>
          <button
            onClick={() => setFilterType('correct')}
            className={`flex-1 sm:flex-none px-4 py-2 text-xs font-black uppercase tracking-tight border-2 border-black cursor-pointer transition-all ${
              filterType === 'correct' ? 'bg-green-500 text-black' : 'bg-white text-zinc-800 hover:bg-zinc-200'
            }`}
          >
            Đúng ({stats.correct})
          </button>
          <button
            onClick={() => setFilterType('wrong')}
            className={`flex-1 sm:flex-none px-4 py-2 text-xs font-black uppercase tracking-tight border-2 border-black cursor-pointer transition-all ${
              filterType === 'wrong' ? 'bg-red-400 text-black' : 'bg-white text-zinc-800 hover:bg-zinc-200'
            }`}
          >
            Sai ({stats.wrong})
          </button>
        </div>
      </div>

      {/* Detail list elements */}
      <div className="space-y-6">
        {filteredQuestions.length === 0 ? (
          <div className="bg-white border-2 border-dashed border-zinc-400 p-8 text-center text-zinc-500 font-bold text-sm uppercase">
            Không tìm thấy câu hỏi nào tương ứng với bộ lọc này.
          </div>
        ) : (
          filteredQuestions.map(({ q, idx }) => {
            const userChoiceIdx = answers[idx];
            const isCorrect = userChoiceIdx === q.ans;
            const hasAnswered = userChoiceIdx !== undefined;

            return (
              <div 
                key={idx}
                className="bg-white border-4 border-black p-5 md:p-6 shadow-[6px_6px_0px_0px_black] space-y-4 relative overflow-hidden"
              >
                {/* Stamp visual overlay */}
                <div className={`absolute -right-2 -top-2 w-16 h-16 border-l-2 border-b-2 border-black flex items-center justify-center font-mono font-black text-xs ${
                  isCorrect ? 'bg-green-200 text-green-900' : 'bg-red-200 text-red-900'
                }`}>
                  {isCorrect ? 'ĐÚNG' : 'SAI'}
                </div>

                {/* Sub headers details */}
                <div className="flex gap-2 flex-wrap items-center text-[10px] font-black uppercase tracking-wider text-zinc-500">
                  <span className="px-2 py-0.5 bg-zinc-100 border border-black">{CH_NAMES[q.ch]}</span>
                  <span>Câu hỏi số {idx + 1}</span>
                </div>

                {/* Question body */}
                <h4 className="text-sm md:text-base font-black text-zinc-950 pr-14 leading-relaxed select-none">
                  Q: {q.q}
                </h4>

                {/* Options split listing */}
                <div className="space-y-2 pt-2">
                  {q.opts.map((opt, oIdx) => {
                    const isCoreOptionCorrect = oIdx === q.ans;
                    const isUserSelection = oIdx === userChoiceIdx;

                    let optionBorder = "border border-zinc-200 opacity-70";
                    let prefixIcon = `oIdx-${oIdx}`;
                    let optionBg = "bg-white";

                    if (isCoreOptionCorrect) {
                      optionBorder = "border-2 border-black bg-green-200 text-black font-bold";
                      optionBg = "bg-green-100";
                    } else if (isUserSelection && !isCorrect) {
                      optionBorder = "border-2 border-black bg-red-200 text-black font-bold";
                      optionBg = "bg-red-100";
                    }

                    return (
                      <div 
                        key={oIdx}
                        className={`p-3 text-xs md:text-sm flex items-start gap-3 rounded-none ${optionBorder} ${optionBg}`}
                      >
                        <span className={`w-5 h-5 border-2 border-black flex items-center justify-center text-[10px] font-mono font-black shrink-0 ${
                          isCoreOptionCorrect 
                            ? 'bg-black text-white' 
                            : isUserSelection 
                              ? 'bg-zinc-800 text-white' 
                              : 'bg-zinc-50 text-zinc-600'
                        }`}>
                          {oIdx + 1}
                        </span>
                        
                        <span className="flex-1 leading-normal font-bold">{opt}</span>

                        {isCoreOptionCorrect && (
                          <span className="ml-2 font-black text-[10px] uppercase text-green-800 shrink-0 self-center">Đáp ĐÚNG</span>
                        )}
                        {!isCorrect && isUserSelection && (
                          <span className="ml-2 font-black text-[10px] uppercase text-rose-800 shrink-0 self-center">BẠN CHỌN</span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Vietnamese Educational Explanation block */}
                <div className="mt-4 p-4 bg-zinc-50 border-2 border-black text-xs space-y-4">
                  <div className="font-black uppercase text-zinc-900 border-b-2 border-black/10 pb-1.5 flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>Phân tích chi tiết: Đúng vs Sai (Chương {q.ch})</span>
                  </div>

                  <div className="space-y-3">
                    {/* ĐÁP ÁN ĐÚNG ANALYSIS */}
                    <div className="bg-green-50 border-l-4 border-green-600 p-3">
                      <p className="font-extrabold text-green-850 uppercase text-[10px] tracking-wide mb-1 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-600"></span>
                        LÝ DO ĐÚNG (Phương án {q.ans + 1}):
                      </p>
                      <p className="text-zinc-800 leading-relaxed font-semibold">
                        Đây là đáp án chuẩn xác nhất theo giáo trình chuẩn Keimyung University. {q.opts[q.ans]} đúng vì đáp án này phản ánh chính xác định nghĩa học thuật, thuật ngữ sư phạm, tính nhất quan ngữ nghĩa hoặc quy tắc ngữ âm bắt buộc được quy định cho Chương {q.ch}.
                      </p>
                    </div>

                    {/* USER'S SELECTION ANALYSIS */}
                    {hasAnswered ? (
                      isCorrect ? (
                        <div className="bg-blue-50 border-l-4 border-blue-600 p-3">
                          <p className="font-extrabold text-blue-850 uppercase text-[10px] tracking-wide mb-1 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
                            KẾT QUẢ CỦA BẠN:
                          </p>
                          <p className="text-zinc-800 leading-relaxed font-semibold">
                            Bạn đã lựa chọn chính xác phương án {userChoiceIdx + 1}. Bạn đã hiểu đúng trọng tâm bài giảng, tránh được các phương án gây nhiễu (distractors) vốn là các khái niệm dễ nhầm lẫn hoặc định nghĩa sai lệch trong bài học.
                          </p>
                        </div>
                      ) : (
                        <div className="bg-red-50 border-l-4 border-red-500 p-3">
                          <p className="font-extrabold text-red-850 uppercase text-[10px] tracking-wide mb-1 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-550"></span>
                            LÝ DO SAI (Bạn đã chọn Phương án {userChoiceIdx + 1}):
                          </p>
                          <p className="text-zinc-800 leading-relaxed font-semibold">
                            Lựa chọn "{q.opts[userChoiceIdx]}" chưa chính xác. Phương án này đóng vai trò là tác nhân gây nhiễu trong đề thi. Nó có thể chứa thuật ngữ mâu thuẫn, trình bày sai quy trình sư phạm hoặc bị nhầm lẫn với các khái niệm tương tự trong cùng Chương {q.ch}. Bạn cần chú ý phân biệt rõ ràng để không mất điểm ở kỳ thi thực tế.
                          </p>
                        </div>
                      )
                    ) : (
                      <div className="bg-zinc-100 border-l-4 border-zinc-500 p-3 text-zinc-650 italic">
                        Bạn chưa chọn đáp án cho câu hỏi này. Hãy luyện tập nhiều hơn để cải thiện phản xạ làm bài!
                      </div>
                    )}

                    {/* GENERAL SYLLABUS BACKGROUND */}
                    <div className="bg-zinc-100 p-3 text-zinc-700 leading-normal border-t border-zinc-200">
                      <p className="font-black text-zinc-800 uppercase text-[9px] mb-1">Kiến thức sư phạm tham chiếu:</p>
                      <p className="leading-relaxed font-medium">{generateExplanation(q)}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Bottom control tray */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center border-t-4 border-black pt-6">
        <button
          onClick={onRestart}
          className="py-4 px-8 bg-blue-600 hover:bg-blue-700 text-white text-xs font-black uppercase tracking-wider border-4 border-black shadow-[4px_4px_0px_0px_black] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all cursor-pointer"
        >
          <RotateCcw className="w-4 h-4 inline stroke-[3px] mr-1.5" /> THI LẠI ĐỀ NÀY (GIỮ NGUYÊN CÂU)
        </button>
        <button
          onClick={onBackToLobby}
          className="py-4 px-8 bg-zinc-900 hover:bg-black text-white text-xs font-black uppercase tracking-wider border-4 border-black shadow-[4px_4px_0px_0px_black] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all cursor-pointer"
        >
          <Home className="w-4 h-4 inline stroke-[3px] mr-1.5" /> QUAY VỀ SẢNH CHÍNH
        </button>
      </div>
    </div>
  );
}
