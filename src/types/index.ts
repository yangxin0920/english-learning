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

// Achievement System
export interface Achievement {
  id: string;
  title: string;
  titleEn: string;
  description: string;
  icon: string; // emoji
  category: 'beginner' | 'combo' | 'streak' | 'mastery' | 'challenge' | 'special';
  condition: AchievementCondition;
  unlockedAt?: string; // ISO date string
  points: number; // bonus points for unlocking
}

export interface AchievementCondition {
  type: 'sentences_total' | 'combo_reach' | 'streak_days' | 'sss_count' | 'course_complete' | 'daily_challenge' | 'points_total' | 'perfect_session';
  value: number;
  courseId?: string; // for course_complete
}

// Level System
export interface LevelInfo {
  level: number;
  title: string;
  titleEn: string;
  icon: string;
  minXP: number;
  maxXp: number;
  color: string;
}

export interface UserLevel {
  xp: number;
  level: number;
  title: string;
  icon: string;
}

// Daily Challenge
export interface DailyChallenge {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  description: string;
  type: 'score' | 'combo' | 'sentences' | 'streak' | 'mode';
  target: number;
  mode?: PracticeMode;
  reward: number; // bonus points
  completed: boolean;
  progress: number;
}

// Wrong Answer Book
export interface WrongSentence {
  sentenceId: string;
  courseId: string;
  chinese: string;
  english: string;
  words: string[];
  wrongCount: number;
  lastWrongDate: string;
  correctCount: number;
  mastered: boolean; // true if answered correctly 3 times in a row
}

// Word Pass (闯关) System
export interface WordPassLevel {
  id: string;
  courseId: string;
  levelNumber: number;
  title: string;
  sentences: Sentence[];
  requiredStars: number; // stars needed to unlock next level (0 = always unlocked)
}

export interface WordPassProgress {
  levelId: string;
  stars: number; // 0-3
  bestScore: number;
  completed: boolean;
  completedAt?: string;
  attempts: number;
}

export interface WordPassSession {
  levelId: string;
  currentIndex: number;
  lives: number;
  maxLives: number;
  combo: number;
  maxCombo: number;
  score: number;
  correctCount: number;
  totalCount: number;
  startTime: number;
  results: SentenceResult[];
}
