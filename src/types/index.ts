// Course & Sentence types
export interface Sentence {
  id: string;
  chinese: string;
  english: string;
  words: string[];
}

export interface Course {
  id: string;
  title: string;
  titleEn: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  category: string;
  cover: string;
  color: string;
  sentences: Sentence[];
}

export type PracticeMode = 'build' | 'translate' | 'dictation';

export interface PracticeSession {
  courseId: string;
  mode: PracticeMode;
  currentIndex: number;
  combo: number;
  maxCombo: number;
  score: number;
  totalScore: number;
  correctCount: number;
  totalCount: number;
  startTime: number;
  results: SentenceResult[];
}

export interface SentenceResult {
  sentenceId: string;
  correct: boolean;
  attempts: number;
  timeSpent: number;
  score: number;
  rating: Rating;
}

export type Rating = 'C' | 'B' | 'A' | 'S' | 'SS' | 'SSS';

export interface UserStats {
  totalPoints: number;
  totalSentences: number;
  totalCombo: number;
  maxCombo: number;
  studyDays: Record<string, DayStats>;
  streak: number;
  lastStudyDate: string;
}

export interface DayStats {
  date: string;
  sentencesCompleted: number;
  timeSpent: number; // minutes
  maxCombo: number;
  points: number;
}

export interface CourseProgress {
  courseId: string;
  completedSentenceIds: string[];
  bestScores: Record<string, number>;
  lastPracticeDate: string;
}
