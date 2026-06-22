import { Question } from './questions';

export type AppView = 'lobby' | 'practice' | 'exam';

export interface PracticeState {
  chapter: string;
  isShuffled: boolean;
  
  // All questions subset selected for this practice session
  questions: Question[];
  
  // We keep track of the user's answers.
  // Record of questionIndex (relative to questions array) -> selected option Index
  answers: Record<number, number>;
  
  // Index of the current question being answered
  currentIndex: number;

  // The review state variables:
  isReviewMode: boolean;
  
  // Indices (rel. to 'questions' array) of incorrect answers in the current batch
  wrongIndicesBatch: number[];
  
  // Current index inside the wrongIndicesBatch array that we are reviewing right now
  reviewIndex: number;
  
  // Tracks how many new questions have been answered since the last review phase.
  // The first batch takes 10 new questions. Subsequent batches take 5 new questions.
  newQuestionsAnsweredInBatchCount: number;
  
  // The target limit for the current batch (10 for first batch, 5 for subsequent ones)
  batchThreshold: number;

  // Track if they have submitted an answer for the current question in review mode
  reviewAnsweredOptionIdx: number | null;
  // Track if current review attempt was correct
  reviewIsCorrect: boolean | null;

  // Has completed the whole practice session
  isFinished: boolean;
}

export interface ExamState {
  chapter: string;
  isShuffled: boolean;
  totalLimit: number | 'all';
  
  questions: Question[];
  answers: Record<number, number>; // question Index -> selected option Index
  currentIndex: number;
  
  isSubmitted: boolean;
  submittedAt: string | null;
  elapsedSeconds: number;
}

export interface SavedSession {
  view: AppView;
  practiceState: PracticeState | null;
  examState: ExamState | null;
}
