import { Question, CH_FULL } from './questions';
import { SavedSession, PracticeState, ExamState } from './types';

/**
 * Dynamically generates a high-quality, education-aligned Vietnamese explanation 
 * for any question based on its chapter and text-based keywords.
 */
export function generateExplanation(q: Question): string {
  const correctOptionText = q.opts[q.ans];
  let conceptAnalysis = '';

  const qText = q.q.toLowerCase();

  // Keyword maps to custom explanations
  if (q.ch === 2) {
    conceptAnalysis = 'Đây là kiến thức thuộc Chương 2 về Nguyên lý cơ cấu câu tiếng Hàn. Tiếng Hàn tuân thủ trật tự cơ bản SOV (Chủ ngữ - Tân ngữ - Vị ngữ / 서술어 ở cuối). Nhờ các trợ từ (조사), trật tự từ có thể thay đổi tương đối tự do nhưng vị trí của vị ngữ hầu như luôn cố định ở cuối câu.';
    if (qText.includes('어순')) {
      conceptAnalysis += ' Câu hỏi đề cập cụ thể đến trật tự từ (어순). Trong phương pháp giảng dạy, học viên nên nắm rõ cấu trúc cơ bản SOV trước khi biến đổi theo ngữ cảnh.';
    } else if (qText.includes('병치') || qText.includes('juxtaposition')) {
      conceptAnalysis += ' Cú pháp đặt song song (Juxtaposition/병치문) giúp kết nối hai hay nhiều mệnh đề một cách bình đẳng tự nhiên và xuất hiện phổ biến trong giai đoạn đầu học ngôn ngữ.';
    }
  } else if (q.ch === 4) {
    conceptAnalysis = 'Đây là nội dung thuộc Chương 4 về Ngữ âm học và Giảng dạy Phát âm tiếng Hàn. Tiếng Hàn phân biệt các loại phụ âm dựa trên sức căng của luồng hơi (âm thường-평음, âm bật hơi-격음, âm căng-경음) và các hiện tượng biến âm tự nhiên.';
    if (qText.includes('연음') || qText.includes('바블') || qText.includes('바블')) {
      conceptAnalysis += ' Hiện tượng luyến âm (연음) xảy ra khi một âm tiết kết thúc bằng phụ âm (받침) gặp âm tiết tiếp theo bắt đầu bằng nguyên âm trống (ㅇ)';
    } else if (qText.includes('비음화') || qText.includes('궁물') || qText.includes('동닙')) {
      conceptAnalysis += ' Hiện tượng mũi hóa (비음화) là nét đặc thù khi các âm tắc gặp phụ âm mũi (ㄴ, ㅁ) và bị biến đổi thành âm mũi tương ứng (ㄱ->ㅇ, ㄷ->ㄴ, ㅂ->ㅁ) để dễ phát âm hơn.';
    } else if (qText.includes('유음화') || qText.includes('실라')) {
      conceptAnalysis += ' Hiện tượng hóa lỏng âm / âm bên (유음화) là biến âm xảy ra khi âm ㄴ gặp âm ㄹ, khi đó ㄴ biến đổi thành ㄹ (như 신라 -> [실라]).';
    } else if (qText.includes('분절음')) {
      conceptAnalysis += ' Âm đoạn tính (분절음) là phụ âm và nguyên âm đơn lẻ, phân biệt với siêu đoạn tính (초분절음) bao gồm các yếu tố như cao độ, trường độ, ngữ điệu và trọng âm.';
    }
  } else if (q.ch === 5) {
    conceptAnalysis = 'Đây là bài học thuộc Chương 5 về Từ vựng tiếng Hàn (어휘). Quan hệ ngữ nghĩa của từ vựng bao gồm: quan hệ đồng nghĩa (유의 관계), phản nghĩa (반의 관계), đa nghĩa (다의 관계) và đồng âm (동음이의 관계).';
    if (qText.includes('oxford') || qText.includes('chiến lược')) {
      conceptAnalysis += ' Các phương pháp ghi nhớ hiện đại áp dụng chiến lược học từ vựng của Oxford hoặc định luật lặp lại ngắt quãng (Spaced Repetition) để tối ưu việc lưu giữ thông tin dài hạn.';
    } else if (qText.includes('반의')) {
      conceptAnalysis += ' Quan hệ trái nghĩa bao gồm trái nghĩa cực độ có mức trung gian (như nóng-lạnh) và trái nghĩa bù trừ loại trừ tuyệt đối (như nam-nữ, sống-chết).';
    }
  } else if (q.ch === 6) {
    conceptAnalysis = 'Đây là chủ đề thuộc Chương 6 về Biểu hiện câu tiếng Hàn (높임법, 피동, 사동, 부정). Tiếng Hàn nổi tiếng với hệ thống kính ngữ phong phú bao gồm kính ngữ chủ thể (주체높임), kính ngữ đối tượng (객체높임) và kính ngữ đối phương (상대높임).';
    if (qText.includes('높임') || qText.includes('존경')) {
      conceptAnalysis += ' Kính ngữ chủ thể nâng cao vị thế người thực hiện bằng vĩ tố -(으)시. Thêm vào đó, việc dùng từ vựng kính ngữ đặc biệt (như 드시다, 여쭈다) biểu hiện thái độ tôn kính sâu sắc.';
    } else if (qText.includes('부정') || qText.includes('안') || qText.includes('못')) {
      conceptAnalysis += ' Phủ định trong tiếng Hàn gồm phủ định ý chí khách quan (안) và phủ định khả năng chủ quan/năng lực (못). Phủ định ngắn là đặt trước động từ, phủ định dài dùng đuôi -지 않다/못하다.';
    } else if (qText.includes('피동')) {
      conceptAnalysis += ' Thể bị động (피동) nhấn mạnh vào vật/người chịu tác động thay vì chủ thể thực hiện hành vi.';
    }
  } else if (q.ch === 7 || q.ch === 8) {
    conceptAnalysis = `Đây là bài giảng thuộc Chương ${q.ch} về Trợ từ (조사). Tiếng Hàn sử dụng Tiểu từ cách (격조사) để đánh dấu vai trò ngữ pháp của danh từ và Tiểu từ bổ trợ (보조사) để bổ sung thêm nét ý nghĩa đặc thù (như giới hạn, nhấn mạnh, đồng nhất).`;
    if (qText.includes('은/는')) {
      conceptAnalysis += ' Trợ từ "은/는" là trợ từ bổ trợ (보조사) để đánh dấu chủ đề tổng quát hoặc biểu thị ý nghĩa đối chiếu, so sánh, không thuần túy là trợ từ chủ ngữ như 이/가.';
    } else if (qText.includes('로서') || qText.includes('로써')) {
      conceptAnalysis += ' Phân biệt: "로서" đóng vai trò chỉ tư cách, thân thế, vị trí; còn "로써" chỉ phương tiện, công cụ, nguyên liệu, cách thức hành động.';
    } else if (qText.includes('밖에')) {
      conceptAnalysis += ' Trợ từ "밖에" (ngoài ra) mang ý nghĩa giới hạn duy nhất và bắt buộc phải đi kèm với câu ở thể phủ định ở phía sau.';
    }
  } else if (q.ch === 9 || q.ch === 10) {
    conceptAnalysis = `Đây là nội dung thuộc Chương ${q.ch} về Hệ thống Vĩ tố đuôi câu (어미). Nghiên cứu bao gồm Vĩ tố kết thúc câu (종결어미) tạo ra các kiểu câu khác nhau và Vĩ tố liên kết (연결어미) ghép các vế câu lại với nhau.`;
    if (qText.includes('종결')) {
      conceptAnalysis += ' Vĩ tố kết thúc quyết định mục đích giao tiếp (trần thuật, nghi vấn, mệnh lệnh - ra lệnh hoặc rủ rê - thanh dụ).';
    } else if (qText.includes('연결어미') || qText.includes('고') || qText.includes('어서')) {
      conceptAnalysis += ' Vĩ tố liên kết "-고" chỉ sự nối tiếp thời gian hoặc liệt kê đơn thuần, trong khi "-아서/-어서" biểu thị mối liên hệ nhân quả sâu hoặc hành động trước tiếp diễn sang hành động sau.';
    }
  } else if (q.ch === 11) {
    conceptAnalysis = 'Đây là nội dung thuộc Chương 11 về Các phương pháp giáo dục ngoại ngữ (교수법). Giảng dạy ngoại ngữ trải qua các giai đoạn từ dịch ngữ pháp cổ điển, nghe - nói phản xạ (Audilingual Method), phản xạ toàn thân (TPR) đến xu hướng Giao tiếp tích cực (CLT).';
    if (qText.includes('의사소통') || qText.includes('clt')) {
      conceptAnalysis += ' Phương pháp giao tiếp (CLT) đề cao việc giúp học viên tương tác và giải quyết vấn đề thực tế trong môi trường ngôn ngữ thực thay vì chỉ ghi nhớ các bộ quy tắc ngữ pháp.';
    } else if (qText.includes('직접')) {
      conceptAnalysis += ' Phương pháp trực tiếp (Direct Method) nghiêm cấm sử dụng tiếng mẹ đẻ trong giờ học, chỉ dùng ngôn ngữ đích để giảng dạy trực tiếp thông qua trực quan hoặc giải thích ngữ cảnh.';
    } else if (qText.includes('전신반응') || qText.includes('tpr')) {
      conceptAnalysis += ' Phương pháp Phản xạ toàn thân (TPR) kết hợp lời nói của giáo viên với hành động thể chất của học sinh để khắc sâu phản xạ mà không gây áp lực phát biểu sớm.';
    }
  } else if (q.ch === 12 || q.ch === 13) {
    conceptAnalysis = `Đây là kiến thức thuộc Chương ${q.ch} về Trình bày Đọc - Nghe - Viết - Nói tiếng Hàn. Đây là cốt lõi của giáo dục ngôn ngữ, chia thành kỹ năng thể hiện (말하기, 쓰기) và kỹ năng thấu hiểu (듣기, 읽기).`;
    if (qText.includes('과정 중심')) {
      conceptAnalysis += ' Phương pháp viết dựa trên tiến trình (과정 중심) coi viết là quá trình lặp đi lặp lại từ lập kế hoạch, nháp bài, chỉnh sửa đến biên tập, giúp học sinh phát triển tư duy sâu sắc hơn.';
    } else if (qText.includes('상향식') || qText.includes('bottom-up')) {
      conceptAnalysis += ' Quá trình đọc/nghe hướng lên (Bottom-up) đi từ mã hóa âm đoạn tính, từ vựng, cú pháp đến văn bản tổng thể. Ngược lại, hướng xuống (Top-down) tận dụng kiến thức nền tảng (Schema) để phán đoán văn cảnh nhanh chóng.';
    } else if (qText.includes('skimming') || qText.includes('scanning')) {
      conceptAnalysis += ' Kỹ thuật đọc nhanh: Skimming giúp nắm bắt ý chính toàn văn bản, hoạt động Scanning dùng để định vị nhanh dữ kiện cụ thể (như thời gian, chữ số, địa điểm) trong bài.';
    } else if (qText.includes('듣기 전') || qText.includes('읽기 전')) {
      conceptAnalysis += ' Hoạt động khởi động (Pre-activities) kích hoạt vốn tri thức nền (background knowledge) của học viên dồi dào, tạo động thế học tập hứng thú.';
    }
  } else if (q.ch === 14) {
    conceptAnalysis = 'Đây là nội dung cực kỳ quan trọng thuộc Chương 14 về Đánh giá và Khảo thí tiếng Hàn (평가). Hoạt động kiểm tra nhằm định vị năng lực, chẩn đoán điểm yếu (형성평가) và nghiệm thu kết quả tích lũy (총괄평가).';
    if (qText.includes('타당도') || qText.includes('타당성')) {
      conceptAnalysis += ' Độ hiệu lực / giá trị (타당도 / Validity) là chỉ số đo lường xem bài thi có phản ánh đúng và chính xác mục tiêu năng lực cần kiểm tra hay không.';
    } else if (qText.includes('신뢰도') || qText.includes('신뢰성')) {
      conceptAnalysis += ' Độ tin cậy (신뢰도 / Reliability) là mức độ nhất quán và ổn định của kết quả thi khi thực hiện nhiều lần đo lường trong cùng một điều kiện tương đương.';
    } else if (qText.includes('형성')) {
      conceptAnalysis += ' Đánh giá quá trình / chẩn đoán (형성평가) là công cụ thu nhận phản hồi liên tục để cải tiến việc dạy và học, khác với đánh giá tổng kết (총괄평가) xếp hạng cuối kỳ.';
    }
  }

  // Fallback concept explanation if generic
  if (!conceptAnalysis) {
    conceptAnalysis = `Đây là câu hỏi ôn tập thuộc Chương ${q.ch}: ${CH_FULL[q.ch] || 'Giáo trình câu hỏi'}. Câu hỏi kiểm tra trực tiếp kiến thức lý thuyết và thực hành sư phạm giảng dạy của giáo trình chuẩn quốc gia quy định cho môn học này.`;
  }

  return `✅ [GIẢI THÍCH CHUYÊN SÂU]: 
${conceptAnalysis}

🎯 Lựa chọn chính xác được xác định là phương án: "${correctOptionText}". Các lựa chọn khác không phản ánh đúng định nghĩa học thuật hoặc vi phạm ngữ pháp của từ vựng/cú pháp đã quy định ở tài liệu nguồn môn học.`;
}

/**
 * Saves both state tables back to LocalStorage securely.
 */
export function saveSessionToLocalStorage(session: SavedSession): void {
  try {
    localStorage.setItem('korean_exam_v2_session', JSON.stringify(session));
  } catch (err) {
    console.warn('Could not save session to LocalStorage:', err);
  }
}

/**
 * Clears saved LocalStorage session.
 */
export function clearSessionFromLocalStorage(): void {
  try {
    localStorage.removeItem('korean_exam_v2_session');
  } catch (err) {
    console.warn('Could not clear LocalStorage:', err);
  }
}

/**
 * Loads and restores saved session if matches structure.
 */
export function loadSessionFromLocalStorage(): SavedSession | null {
  try {
    const data = localStorage.getItem('korean_exam_v2_session');
    if (!data) return null;
    const parsed = JSON.parse(data) as SavedSession;
    if (parsed && (parsed.view === 'lobby' || parsed.view === 'practice' || parsed.view === 'exam')) {
      return parsed;
    }
    return null;
  } catch (err) {
    console.warn('Could not load session from LocalStorage:', err);
    return null;
  }
}

/**
 * Saves a wrong question into the persistent error bank (localStorage: 'korean_exam_wrong_history')
 */
export function saveWrongQuestionToBank(q: Question): void {
  try {
    const dataStr = localStorage.getItem('korean_exam_wrong_history') || '[]';
    const errorBank: Array<{ ch: number; q: string; opts: string[]; ans: number; wrongCount: number; timestamp: string }> = JSON.parse(dataStr);
    
    // Find if already exists by checking question text and chapter
    const existingIndex = errorBank.findIndex(item => item.ch === q.ch && item.q.trim().toLowerCase() === q.q.trim().toLowerCase());
    
    if (existingIndex > -1) {
      errorBank[existingIndex].wrongCount += 1;
      errorBank[existingIndex].timestamp = new Date().toISOString();
    } else {
      errorBank.push({
        ch: q.ch,
        q: q.q,
        opts: q.opts,
        ans: q.ans,
        wrongCount: 1,
        timestamp: new Date().toISOString()
      });
    }
    
    localStorage.setItem('korean_exam_wrong_history', JSON.stringify(errorBank));
  } catch (err) {
    console.warn('Could not save wrong question to bank:', err);
  }
}

/**
 * Removes a question from the persistent error bank or decrements its count after a successful correction.
 */
export function removeWrongQuestionFromBank(qText: string, ch: number): void {
  try {
    const dataStr = localStorage.getItem('korean_exam_wrong_history') || '[]';
    let errorBank: Array<{ ch: number; q: string; opts: string[]; ans: number; wrongCount: number; timestamp: string }> = JSON.parse(dataStr);
    
    // Filter out the corrected question
    errorBank = errorBank.filter(item => !(item.ch === ch && item.q.trim().toLowerCase() === qText.trim().toLowerCase()));
    
    localStorage.setItem('korean_exam_wrong_history', JSON.stringify(errorBank));
  } catch (err) {
    console.warn('Could not remove wrong question from bank:', err);
  }
}
