import { useState } from 'react';
import { motion } from 'motion/react';
// @ts-ignore
import keimyungLogo from '../assets/images/keimyung_logo_1781857636294.jpg';
import { 
  BookOpen, Shuffle, Play, Timer, GraduationCap, Award, BookMarked, Layers, BarChart3, 
  History, AlertTriangle, Trash2, Calendar, CheckCircle2, Clock, ChevronRight 
} from 'lucide-react';
import { ALL_QUESTIONS, CH_FULL, CH_NAMES } from '../questions';

interface MainLobbyProps {
  onStartPractice: (chapter: string, isShuffled: boolean) => void;
  onStartExam: (chapter: string, isShuffled: boolean, totalLimit: number | 'all') => void;
  onViewHistoryExam: (examLog: any) => void;
}

export default function MainLobby({ onStartPractice, onStartExam, onViewHistoryExam }: MainLobbyProps) {
  // Navigation tabs of the Main Lobby
  const [activeTab, setActiveTab] = useState<'lobby' | 'wrong' | 'history'>('lobby');

  // Practice settings
  const [practiceChapter, setPracticeChapter] = useState<string>('all');
  const [practiceShuffle, setPracticeShuffle] = useState<boolean>(false);

  // Exam settings
  const [examChapter, setExamChapter] = useState<string>('all');
  const [examShuffle, setExamShuffle] = useState<boolean>(true);
  const [examLimit, setExamLimit] = useState<string>('30'); // 10, 20, 30, 40, or 'all'

  // Wrong questions local settings
  const [wrongShuffle, setWrongShuffle] = useState<boolean>(true);

  // Load custom global stats from localStorage to make sảnh chính feel personalized!
  const getHistoricStats = () => {
    try {
      const savedStatsStr = localStorage.getItem('korean_exam_historic_stats');
      if (savedStatsStr) {
        return JSON.parse(savedStatsStr);
      }
    } catch (e) {}
    return { practiceSessions: 0, examsPassed: 0, totalCorrectAnswers: 0 };
  };
  const historicStats = getHistoricStats();

  // Load wrong questions from bank
  const getWrongQuestions = () => {
    try {
      const savedWrongStr = localStorage.getItem('korean_exam_wrong_history');
      if (savedWrongStr) {
        return JSON.parse(savedWrongStr);
      }
    } catch (e) {}
    return [];
  };
  const [wrongQuestions, setWrongQuestions] = useState<any[]>(() => getWrongQuestions());

  // Load exam history logs
  const getExamHistoryLogs = () => {
    try {
      const savedLogsStr = localStorage.getItem('korean_exam_history_logs');
      if (savedLogsStr) {
        return JSON.parse(savedLogsStr);
      }
    } catch (e) {}
    return [];
  };
  const [examHistoryLogs, setExamHistoryLogs] = useState<any[]>(() => getExamHistoryLogs());

  // Manual mistake row deletion
  const handleRemoveWrong = (itemText: string, itemCh: number) => {
    try {
      const updated = wrongQuestions.filter(q => !(q.ch === itemCh && q.q.trim().toLowerCase() === itemText.trim().toLowerCase()));
      setWrongQuestions(updated);
      localStorage.setItem('korean_exam_wrong_history', JSON.stringify(updated));
    } catch (e) {
      console.warn('Could not manually remove wrong entry from list:', e);
    }
  };

  // Complete exam tracker reset
  const handleClearHistory = () => {
    if (window.confirm("Bạn muốn xóa toàn bộ lịch sử thi thử trước đây? Thao tác này cũng sẽ đặt lại chỉ số đếm lần thi.")) {
      try {
        localStorage.removeItem('korean_exam_history_logs');
        setExamHistoryLogs([]);
        
        // Also reset historic stats counter cleanly
        const stats = { practiceSessions: historicStats.practiceSessions, examsPassed: 0, totalCorrectAnswers: 0 };
        localStorage.setItem('korean_exam_historic_stats', JSON.stringify(stats));
        window.location.reload(); // Reload to refresh counter
      } catch (e) {}
    }
  };

  // Questions count for filters
  const getQuestionCount = (chapter: string) => {
    if (chapter === 'all') return ALL_QUESTIONS.length;
    return ALL_QUESTIONS.filter(q => q.ch === parseInt(chapter)).length;
  };

  return (
    <div className="space-y-8 py-4 max-w-6xl mx-auto">
      {/* Dynamic Brutalist Hero Banner */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-yellow-400 border-4 border-black p-6 md:p-10 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden animate-[pulse_60s_infinite_alternate]"
      >
        <div className="absolute right-6 bottom-4 opacity-15 pointer-events-none select-none w-48 h-48 md:w-56 md:h-56">
          <img 
            src={keimyungLogo} 
            alt="Keimyung Logo Watermark" 
            className="w-full h-full object-contain filter grayscale" 
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="space-y-4 max-w-3xl relative z-10">
          <div className="inline-block bg-black text-white text-xs font-black px-3 py-1 uppercase tracking-widest">
            HỆ THỐNG TRỰC TUYẾN CHÍNH THỨC v4.5
          </div>
          <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter leading-none text-zinc-950">
            외국어로서의 <span className="text-blue-600 underline decoration-black decoration-wavy text-glow">한국어교육론</span>
          </h2>
          <p className="text-sm md:text-base font-black uppercase text-zinc-900 tracking-tight leading-relaxed">
            Hệ thống ôn luyện thi thông minh môn "Giáo trình dạy tiếng Hàn như một ngoại ngữ". 
            Được cấu hình bởi <span className="bg-white px-1.5 py-0.5 border-2 border-black inline-block text-blue-600 font-black">{ALL_QUESTIONS.length} câu hỏi chuẩn</span> trực thuộc 계명대학교 (Keimyung University).
          </p>
          
          {/* Quick counters bar */}
          <div className="flex flex-wrap gap-4 pt-2">
            <div className="bg-white border-2 border-black px-4 py-1.5 text-xs font-black uppercase flex items-center gap-2 shadow-[2px_2px_0px_0px_black]">
              <Layers className="w-4 h-4 text-purple-600" />
              <span>10 Chương lý thuyết</span>
            </div>
            <div className="bg-white border-2 border-black px-4 py-1.5 text-xs font-black uppercase flex items-center gap-2 shadow-[2px_2px_0px_0px_black]">
              <BookMarked className="w-4 h-4 text-blue-600" />
              <span>Sửa câu sai tự động</span>
            </div>
            <div className="bg-white border-2 border-black px-4 py-1.5 text-xs font-black uppercase flex items-center gap-2 shadow-[2px_2px_0px_0px_black]">
              <Timer className="w-4 h-4 text-emerald-600" />
              <span>Khảo thí căn giờ chuẩn</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Modern Brutalist Tab Bar Navigator */}
      <div className="flex flex-wrap gap-2 border-b-4 border-black pb-2">
        <button
          onClick={() => setActiveTab('lobby')}
          className={`px-5 py-3 text-xs font-black uppercase tracking-wider border-4 border-black shadow-[4px_4px_0px_0px_black] transition-all cursor-pointer ${
            activeTab === 'lobby' 
              ? 'bg-yellow-400 text-black translate-x-[1.5px] translate-y-[1.5px] shadow-[2px_2px_0px_0px_black]' 
              : 'bg-white text-zinc-800 hover:bg-zinc-150'
          }`}
          id="tabLobbyBtn"
        >
          <span className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4" /> 1. PHÒNG THI CHÍNH
          </span>
        </button>

        <button
          onClick={() => {
            // Hot reload mistakes from local storage just in case they cleared/edited them
            setWrongQuestions(getWrongQuestions());
            setActiveTab('wrong');
          }}
          className={`px-5 py-3 text-xs font-black uppercase tracking-wider border-4 border-black shadow-[4px_4px_0px_0px_black] transition-all cursor-pointer ${
            activeTab === 'wrong' 
              ? 'bg-red-500 text-white translate-x-[1.5px] translate-y-[1.5px] shadow-[2px_2px_0px_0px_black] border-black' 
              : 'bg-white text-zinc-800 hover:bg-zinc-150'
          }`}
          id="tabWrongBtn"
        >
          <span className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" /> 2. ÔN TẬP CÂU SAI ({wrongQuestions.length})
          </span>
        </button>

        <button
          onClick={() => {
            // Hot reload logs from local storage
            setExamHistoryLogs(getExamHistoryLogs());
            setActiveTab('history');
          }}
          className={`px-5 py-3 text-xs font-black uppercase tracking-wider border-4 border-black shadow-[4px_4px_0px_0px_black] transition-all cursor-pointer ${
            activeTab === 'history' 
              ? 'bg-blue-600 text-white translate-x-[1.5px] translate-y-[1.5px] shadow-[2px_2px_0px_0px_black] border-black' 
              : 'bg-white text-zinc-800 hover:bg-zinc-150'
          }`}
          id="tabHistoryBtn"
        >
          <span className="flex items-center gap-2">
            <History className="w-4 h-4" /> 3. LỊCH SỬ THI THỬ ({examHistoryLogs.length})
          </span>
        </button>
      </div>

      {/* Multi-Tab Render Routing */}
      <div className="space-y-6">
        
        {/* TAB 1: PHÒNG THI CHÍNH (Two Classic Cards) */}
        {activeTab === 'lobby' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-8"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* PRACTICE CARD (Luyện tập) */}
              <motion.div 
                initial={{ opacity: 0, x: -15 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between hover:-translate-y-1 transition-transform duration-150"
                id="practiceConfigCard"
              >
                <div className="p-6 md:p-8 space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-blue-550 border-4 border-black flex items-center justify-center text-white shrink-0 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                      <BookOpen className="w-8 h-8 stroke-[2.5px]" />
                    </div>
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">CHẾ ĐỘ TỰ LUYỆN DO</span>
                      <h3 className="text-2xl font-black uppercase tracking-tight text-zinc-950">1. LUYỆN TẬP</h3>
                    </div>
                  </div>

                  <p className="text-xs md:text-sm text-zinc-600 font-bold leading-normal">
                    Chế độ tự luyện giúp bạn vững kiến lý lý thuyết. Hệ thống hiển thị xem đúng/sai cũng lời giải thích rõ ràng lập tức sau từng câu làm. 
                    Chế độ thích hợp với tự học giai đoạn đầu.
                    <br />
                    <strong className="text-black bg-yellow-250 px-1 py-0.5 mt-2 inline-block rounded-xs border border-dashed border-yellow-500 text-xs">
                      ⭐ Có cơ chế "Vòng sửa lỗi ép buộc" liên tục bắt sửa lại các câu làm nhầm cho đến khi chính xác!
                    </strong>
                  </p>

                  {/* Config fieldset */}
                  <div className="space-y-4 pt-2 border-t-2 border-dashed border-zinc-200">
                    {/* Chapter input */}
                    <div className="space-y-2">
                      <label htmlFor="practice-chapter-select" className="text-xs font-black uppercase tracking-wider text-zinc-700 block">
                        Phạm vi câu hỏi ôn tập:
                      </label>
                      <select
                        id="practice-chapter-select"
                        value={practiceChapter}
                        onChange={(e) => setPracticeChapter(e.target.value)}
                        className="w-full bg-zinc-50 border-4 border-black px-4 py-3 text-xs md:text-sm font-black uppercase tracking-tight text-zinc-900 focus:bg-white focus:outline-none cursor-pointer"
                      >
                        <option value="all">📚 Toàn bộ giáo trình ({ALL_QUESTIONS.length} câu)</option>
                        {Object.entries(CH_FULL).map(([num, name]) => (
                          <option key={num} value={num}>
                            Chương {num}: {name.split(' (')[0]} ({getQuestionCount(num)} câu)
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Shuffle input */}
                    <div className="flex items-center justify-between bg-zinc-50 border-4 border-black p-3.5">
                      <div className="flex items-center gap-2">
                        <Shuffle className="w-4 h-4 text-purple-600" />
                        <span className="text-xs font-black uppercase text-zinc-800">Xáo trộn câu hỏi</span>
                      </div>
                      <button
                        type="button"
                        id="practiceShuffleToggle"
                        onClick={() => setPracticeShuffle(prev => !prev)}
                        className={`w-14 h-8 border-2 border-black flex items-center p-1 transition-colors relative cursor-pointer ${
                          practiceShuffle ? 'bg-purple-600 justify-end' : 'bg-zinc-300 justify-start'
                        }`}
                        aria-label="Toggle practice shuffle"
                      >
                        <span className="w-6 h-6 bg-white border-2 border-black inline-block shadow-sm" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="p-6 bg-zinc-55 border-t-4 border-black">
                  <button
                    onClick={() => onStartPractice(practiceChapter, practiceShuffle)}
                    className="w-full inline-flex items-center justify-center gap-2 py-4 px-6 bg-blue-600 hover:bg-blue-700 text-white font-black text-sm uppercase tracking-wide border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all cursor-pointer"
                    id="startPracticeBtn"
                  >
                    <Play className="w-4 h-4 fill-current text-white" /> BẮT ĐẦU LUYỆN TẬP ({getQuestionCount(practiceChapter)} Câu)
                  </button>
                </div>
              </motion.div>

              {/* EXAM CARD (Kiểm tra) */}
              <motion.div 
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between hover:-translate-y-1 transition-transform duration-150"
                id="examConfigCard"
              >
                <div className="p-6 md:p-8 space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-red-500 border-4 border-black flex items-center justify-center text-white shrink-0 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                      <Timer className="w-8 h-8 stroke-[2.5px]" />
                    </div>
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">CHẾ ĐỘ KHẢO THÍ CHÍNH QUY</span>
                      <h3 className="text-2xl font-black uppercase tracking-tight text-zinc-950">2. KIỂM TRA</h3>
                    </div>
                  </div>

                  <p className="text-xs md:text-sm text-zinc-600 font-bold leading-normal">
                    Trải nghiệm bài thi học thuật chuẩn quốc tế. Toàn bộ đáp án không được hiển thị cho đến khi nộp bài. Có quyền đổi đáp án thoải mái và xem đồng hồ đếm ngược.
                    <br />
                    <strong className="text-black bg-pink-100 px-1 py-0.5 mt-2 inline-block rounded-xs border border-dashed border-red-400 text-xs">
                      🔥 Xem kết quả đúng/sai kèm giải thích từng câu lập tức ngay sau khi chọn "Nộp bài thi" hiển thị bảng kết quả!
                    </strong>
                  </p>

                  {/* Config fieldset */}
                  <div className="space-y-4 pt-2 border-t-2 border-dashed border-zinc-200">
                    {/* Chapter input */}
                    <div className="space-y-2">
                      <label htmlFor="exam-chapter-select" className="text-xs font-black uppercase tracking-wider text-zinc-700 block">
                        Nội dung bài thi thử:
                      </label>
                      <select
                        id="exam-chapter-select"
                        value={examChapter}
                        onChange={(e) => setExamChapter(e.target.value)}
                        className="w-full bg-zinc-50 border-4 border-black px-4 py-3 text-xs md:text-sm font-black uppercase tracking-tight text-zinc-900 focus:bg-white focus:outline-none cursor-pointer"
                      >
                        <option value="all">📚 Tổng hợp tất cả chương ({ALL_QUESTIONS.length} câu)</option>
                        {Object.entries(CH_FULL).map(([num, name]) => (
                          <option key={num} value={num}>
                            Chương {num}: {name.split(' (')[0]} ({getQuestionCount(num)} câu)
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Grid of options: limits & shuffle */}
                    <div className="grid grid-cols-2 gap-3">
                      {/* Limit selection */}
                      <div className="space-y-1.5 col-span-1">
                        <label htmlFor="exam-limit-select" className="text-[10px] font-black uppercase tracking-wider text-zinc-500">Số câu đề thi hành:</label>
                        <select
                          id="exam-limit-select"
                          value={examLimit}
                          onChange={(e) => setExamLimit(e.target.value)}
                          className="w-full bg-zinc-50 border-2 border-black px-3 py-2 text-xs font-black text-zinc-900 focus:bg-white focus:outline-none cursor-pointer"
                        >
                          <option value="10">10 Câu</option>
                          <option value="20">20 Câu</option>
                          <option value="30">30 Câu</option>
                          <option value="40">40 Câu</option>
                          <option value="all">Tất cả ({getQuestionCount(examChapter)} câu)</option>
                        </select>
                      </div>

                      {/* Shuffle option */}
                      <div className="flex flex-col justify-end col-span-1">
                        <span className="text-[10px] font-black uppercase tracking-wider text-zinc-500 mb-1.5 text-center">Trộn đề thi:</span>
                        <button 
                          type="button"
                          onClick={() => setExamShuffle(p => !p)}
                          className={`h-[38px] border-2 border-black text-xs font-mono font-black flex items-center justify-center gap-1 cursor-pointer transition-all ${
                            examShuffle ? 'bg-purple-600 text-white shadow-[2px_2px_0px_0px_black]' : 'bg-white text-black shadow-none'
                          }`}
                        >
                          <Shuffle className="w-3.5 h-3.5" /> {examShuffle ? 'CÓ' : 'KHÔNG'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6 bg-zinc-55 border-t-4 border-black">
                  <button
                    onClick={() => {
                      const limit = examLimit === 'all' ? getQuestionCount(examChapter) : parseInt(examLimit);
                      onStartExam(examChapter, examShuffle, limit);
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 py-4 px-6 bg-red-600 hover:bg-red-700 text-white font-black text-sm uppercase tracking-wide border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all cursor-pointer"
                    id="startExamBtn"
                  >
                    <Timer className="w-4 h-4 text-white" /> BẮT ĐẦU CHẠY THI ({examLimit === 'all' ? getQuestionCount(examChapter) : examLimit} Câu)
                  </button>
                </div>
              </motion.div>
            </div>

            {/* General progress statistics bar */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white border-4 border-black p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]"
            >
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex gap-4 items-start">
                  <div className="p-3 bg-teal-400 border-2 border-black text-black shrink-0">
                    <Award className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="text-base font-black uppercase text-zinc-950">Báo cáo năng lực học viên</h4>
                    <p className="text-xs text-zinc-600 font-bold mt-1">
                      Tiến độ ôn tập được lưu tự động trên thiết bị của bạn. Thực hiện giải quy mô từng chuyên đề để vá dứt điểm lỗ hổng lý thuyết sư phạm Hàn ngữ.
                    </p>
                  </div>
                </div>
                
                <div className="flex gap-6 shrink-0 w-full md:w-auto border-t-2 border-dashed border-zinc-200 md:border-t-0 pt-4 md:pt-0 justify-around">
                  <div className="text-center">
                    <span className="text-[10px] text-zinc-500 font-black uppercase">ĐÃ LUYỆN</span>
                    <div className="text-2xl font-black text-blue-600">{historicStats.practiceSessions} lần</div>
                  </div>
                  <div className="text-center border-l-2 border-dashed border-zinc-200 pl-6">
                    <span className="text-[10px] text-zinc-500 font-black uppercase">ĐÃ THI THỬ</span>
                    <div className="text-2xl font-black text-rose-600">{historicStats.examsPassed} lượt</div>
                  </div>
                  <div className="text-center border-l-2 border-dashed border-zinc-200 pl-6">
                    <span className="text-[10px] text-zinc-500 font-black uppercase">ĐÚNG TÍCH LŨY</span>
                    <div className="text-2xl font-black text-green-600">{historicStats.totalCorrectAnswers} câu</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* TAB 2: ÔN TẬP CÂU SAI */}
        {activeTab === 'wrong' && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border-4 border-black p-6 md:p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-6"
            id="wrongQuestionsTabContent"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b-4 border-black pb-5">
              <div>
                <span className="text-[10px] bg-red-600 border border-red-500 text-white px-2.5 py-1 tracking-widest font-black uppercase inline-block mb-1.5 shadow-[1px_1px_0px_black]">
                  CHUYÊN ĐỀ SỬA SAI
                </span>
                <h3 className="text-2xl font-black uppercase tracking-tight text-zinc-950 flex items-center gap-2">
                  🎯 LUYỆN TẬP CÂU LÀM SAI BIỆT BIỆT
                </h3>
                <p className="text-xs text-zinc-600 font-bold mt-1 max-w-2xl">
                  Hệ thống gom tất cả câu bạn đã trả lời sai từ cả Tự luyện và Khảo thí thi thử để tạo thành chuyên đề sửa tập trung. Sau khi bạn trả lời đổi đúng ở chế độ sửa sai, câu hỏi sẽ tự động dời ra khỏi danh sách lỗi!
                </p>
              </div>

              {wrongQuestions.length > 0 && (
                <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0 w-full md:w-auto">
                  <div className="flex items-center justify-between bg-zinc-50 border-2 border-black px-3 py-1.5 w-full sm:w-auto">
                    <div className="flex items-center gap-2">
                      <Shuffle className="w-4 h-4 text-purple-600" />
                      <span className="text-[11px] font-black uppercase text-zinc-800">XÁO TRỘN ĐỀ:</span>
                    </div>
                    <button
                      onClick={() => setWrongShuffle(prev => !prev)}
                      className={`w-10 h-6 border-2 border-black flex items-center p-0.5 ml-2 transition-colors relative cursor-pointer ${
                        wrongShuffle ? 'bg-purple-600 justify-end' : 'bg-zinc-300 justify-start'
                      }`}
                    >
                      <span className="w-3.5 h-3.5 bg-white border border-black inline-block" />
                    </button>
                  </div>

                  <button
                    onClick={() => onStartPractice('wrong', wrongShuffle)}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 py-2.5 px-5 bg-red-600 hover:bg-red-700 text-white font-black text-xs uppercase tracking-wide border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1.5px] hover:translate-y-[1.5px] hover:shadow-none transition-all cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" /> ÔN TẬP NGAY ({wrongQuestions.length} câu)
                  </button>
                </div>
              )}
            </div>

            {wrongQuestions.length === 0 ? (
              <div className="text-center py-16 px-4 bg-zinc-50 border-2 border-dashed border-zinc-300 flex flex-col items-center justify-center space-y-4">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-800 border-2 border-black flex items-center justify-center rounded-3xl shrink-0 shadow-[2px_2px_0px_0px_black]">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 stroke-[2px]" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-base font-black uppercase text-zinc-950">🎉 HOÀN TOÀN KHÔNG CÓ CÂU SAI NÀO!</h4>
                  <p className="text-xs text-zinc-500 font-bold max-w-sm mx-auto">
                    Thật tuyệt vời! Bộ nhớ học trình chưa ghi nhận bất kỳ một lỗi sai lý thuyết dạy tiếng Hàn nào. Hãy tiếp tục giải đề thi thử để đo nghiệm chính xác nhất!
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 bg-zinc-50 border-2 border-black p-3 text-xs font-bold">
                  <span className="font-black uppercase text-zinc-500 text-[10px]">CÁC CÂU LỖI ĐANG LƯU HỆ THỐNG ({wrongQuestions.length} câu)</span>
                  <button 
                    onClick={() => {
                      if (window.confirm("Bạn có muốn xóa toàn bộ ngân hàng câu hỏi sai? Thao tát này không thể phục hồi.")) {
                        setWrongQuestions([]);
                        localStorage.removeItem('korean_exam_wrong_history');
                      }
                    }}
                    className="text-[10px] uppercase font-black tracking-wider text-red-600 hover:underline cursor-pointer"
                  >
                    Xóa sạch ngân hàng lỗi 🗑️
                  </button>
                </div>

                {/* Question cards list */}
                <div className="grid grid-cols-1 gap-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                  {wrongQuestions.map((item, idx) => (
                    <div 
                      key={idx}
                      className="bg-white border-2 border-black p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:bg-zinc-50/50 transition-colors flex flex-col sm:flex-row justify-between items-start gap-4"
                    >
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap gap-2 items-center text-[9px] font-black uppercase tracking-wider">
                          <span className="bg-red-100 text-red-700 px-1.5 py-0.5 border border-red-200">
                            Chương {item.ch}
                          </span>
                          <span className="bg-zinc-100 text-zinc-600 px-1.5 py-0.5 border border-zinc-200">
                            ❌ Trượt {item.wrongCount || 1} lần
                          </span>
                          <span className="text-zinc-400">
                             • Lưu: {new Date(item.timestamp || new Date()).toLocaleDateString('vi-VN')}
                          </span>
                        </div>

                        <p className="text-xs md:text-sm font-extrabold text-zinc-900 leading-relaxed">
                          {item.q}
                        </p>

                        {/* Answer choice summary */}
                        <div className="bg-green-50 border-l-4 border-green-500 p-3 text-[11px] font-bold text-green-900 leading-normal">
                          <span className="text-[9px] uppercase font-black text-green-700 block mb-1">CÂU TRẢ LỜI ĐÚNG:</span>
                          {item.opts[item.ans]}
                        </div>
                      </div>

                      <button
                        onClick={() => handleRemoveWrong(item.q, item.ch)}
                        className="py-1.5 px-3 bg-zinc-100 hover:bg-red-50 hover:text-red-700 text-zinc-500 border-2 border-black text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer shrink-0 shadow-[2px_2px_0px_0px_black] hover:translate-x-[0.5px] hover:translate-y-[0.5px] hover:shadow-none"
                        title="Xóa câu này khỏi ngân hàng câu sai"
                      >
                        ĐÃ THUỘC (XÓA 🗑️)
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* TAB 3: KẾT QUẢ VÀ LỊCH SỬ THI THỬ */}
        {activeTab === 'history' && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border-4 border-black p-6 md:p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-6"
            id="examHistoryTabContent"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b-4 border-black pb-5">
              <div>
                <span className="text-[10px] bg-blue-600 border border-blue-500 text-white px-2.5 py-1 tracking-widest font-black uppercase inline-block mb-1.5 shadow-[1px_1px_0px_black]">
                  SỔ KHẢO THÍ
                </span>
                <h3 className="text-2xl font-black uppercase tracking-tight text-zinc-950 flex items-center gap-2">
                  📜 SỔ GHI ĐIỂM & ĐỀ THI ĐÃ NỘP
                </h3>
                <p className="text-xs text-zinc-600 font-bold mt-1">
                  Xếp loại thành tích và tổng hợp đáp án chi tiết các lược thi thử trắc nghiệm tính giờ đạt chuẩn của bạn.
                </p>
              </div>

              {examHistoryLogs.length > 0 && (
                <button
                  onClick={handleClearHistory}
                  className="py-2 px-4 bg-zinc-900 hover:bg-black text-white text-xs font-black uppercase border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1.5px] hover:translate-y-[1.5px] hover:shadow-none transition-all cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5 text-red-400" /> RESET DANH SÁCH THI
                </button>
              )}
            </div>

            {examHistoryLogs.length === 0 ? (
              <div className="text-center py-16 px-4 bg-zinc-50 border-2 border-dashed border-zinc-300 flex flex-col items-center justify-center space-y-4">
                <div className="w-16 h-16 bg-blue-55 text-blue-800 border-2 border-black flex items-center justify-center rounded-3xl shrink-0 shadow-[2px_2px_0px_0px_black]">
                  <History className="w-8 h-8 text-blue-600 stroke-[2px]" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-base font-black uppercase text-zinc-950">CHƯA CÓ LỚP THI ĐÃ NỘP</h4>
                  <p className="text-xs text-zinc-500 font-bold max-w-sm mx-auto">
                    Bạn chưa thực hiện đợt khảo thí nào. Hãy sang tab "Phòng Thi Chính", thiết lập cấu hình kiểm tra ở mục "Kiểm Tra" và nộp bài để thu toán điểm số tại đây!
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="text-[10px] font-black text-zinc-500 uppercase tracking-wider">
                  THÔNG TIN 15 KHÓA KHẢO THÍ GẦN NHẤT
                </div>

                <div className="grid grid-cols-1 gap-5">
                  {examHistoryLogs.map((log) => {
                    const grade = ((log.correctCount * 10) / log.totalQuestions).toFixed(1);
                    const scoreNum = parseFloat(grade);
                    
                    let gradeBadgeStyle = "bg-red-50 border-red-300 text-red-700";
                    if (scoreNum >= 8.0) {
                      gradeBadgeStyle = "bg-green-50 border-green-300 text-green-700";
                    } else if (scoreNum >= 5.0) {
                      gradeBadgeStyle = "bg-yellow-50 border-yellow-300 text-yellow-700";
                    }

                    return (
                      <div 
                        key={log.id}
                        className="bg-zinc-50 border-2 border-black p-5 shadow-[4px_4px_0px_0px_black] hover:bg-zinc-100/50 transition-colors flex flex-col md:flex-row items-center justify-between gap-5"
                      >
                        {/* Meta details */}
                        <div className="space-y-2 w-full md:flex-1">
                          <div className="flex flex-wrap items-center gap-2.5 text-[10px] font-black uppercase text-zinc-500">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-zinc-600" />
                              {new Date(log.submittedAt).toLocaleString('vi-VN')}
                            </span>
                            <span className="text-zinc-300">|</span>
                            <span className="bg-zinc-200 text-zinc-800 px-2 py-0.5 border border-zinc-350 font-black">
                              📂 {log.chapter === 'all' ? 'Tổng Hợp' : `Chuyên Chương ${log.chapter}`}
                            </span>
                          </div>

                          <h4 className="text-sm font-black uppercase tracking-tight text-zinc-900">
                            Đề thi bao gồm {log.totalQuestions} câu hỏi lý luận chuyên ngành
                          </h4>

                          <div className="flex flex-wrap gap-4 text-xs font-bold text-zinc-600 pt-1">
                            <div>
                              Đúng thực tế: <strong className="text-emerald-600 font-mono text-sm font-black">{log.correctCount}</strong> / {log.totalQuestions} câu
                            </div>
                            <div className="border-l border-zinc-200 pl-4">
                              Thời gian làm bài: <strong className="text-zinc-950 font-mono font-black">{Math.floor(log.elapsedSeconds / 60)}m {log.elapsedSeconds % 60}s</strong>
                            </div>
                          </div>
                        </div>

                        {/* Score badge & View detailed actions */}
                        <div className="flex flex-row md:flex-col items-center justify-between md:justify-center gap-4 w-full md:w-auto border-t md:border-t-0 border-dashed border-zinc-200 pt-4 md:pt-0 shrink-0">
                          <div className={`px-4 py-2 border-2 text-center rounded-xs shrink-0 w-28 ${gradeBadgeStyle}`}>
                            <span className="text-[8px] font-black uppercase tracking-wider block leading-none mb-0.5">XẾP HẠNG</span>
                            <strong className="text-xl font-mono font-black">{grade}</strong>
                            <span className="text-[10px] block leading-none font-extrabold">/ 10 ĐÚNG</span>
                          </div>

                          <div className="flex gap-2 w-full sm:w-auto">
                            <button
                              onClick={() => onViewHistoryExam(log)}
                              className="flex-1 text-center py-2 px-3 bg-white hover:bg-zinc-200 border-2 border-black text-[10px] font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_black] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all cursor-pointer whitespace-nowrap"
                            >
                              XEM LỜI GIẢI 🔍
                            </button>
                            <button
                              onClick={() => {
                                // Triggering exam retraining through the prop
                                onStartExam(log.chapter, false, log.questions.length);
                              }}
                              className="flex-1 text-center py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white border-2 border-black text-[10px] font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_black] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all cursor-pointer whitespace-nowrap"
                            >
                              THI LẠI 🔁
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>
        )}

      </div>
    </div>
  );
}
