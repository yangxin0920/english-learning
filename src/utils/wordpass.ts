import { Course, WordPassLevel, WordPassProgress } from '../types';
import { courses } from '../data/courses';

const SENTENCES_PER_LEVEL = 5;

export function generateLevels(course: Course): WordPassLevel[] {
  const levels: WordPassLevel[] = [];
  const totalSentences = course.sentences.length;

  for (let i = 0; i < totalSentences; i += SENTENCES_PER_LEVEL) {
    const levelSentences = course.sentences.slice(i, i + SENTENCES_PER_LEVEL);
    const levelNumber = Math.floor(i / SENTENCES_PER_LEVEL) + 1;

    levels.push({
      id: `${course.id}-level-${levelNumber}`,
      courseId: course.id,
      levelNumber,
      title: `第 ${levelNumber} 关`,
      sentences: levelSentences,
      requiredStars: levelNumber === 1 ? 0 : 1, // first level always unlocked
    });
  }

  return levels;
}

export function getLevelProgress(
  courseId: string,
  levelId: string
): WordPassProgress | null {
  const key = `wordpass_progress_${courseId}`;
  const raw = localStorage.getItem(key);
  if (!raw) return null;

  try {
    const allProgress: Record<string, WordPassProgress> = JSON.parse(raw);
    return allProgress[levelId] || null;
  } catch {
    return null;
  }
}

export function getAllLevelProgress(
  courseId: string
): Record<string, WordPassProgress> {
  const key = `wordpass_progress_${courseId}`;
  const raw = localStorage.getItem(key);
  if (!raw) return {};

  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export function saveLevelProgress(
  courseId: string,
  levelId: string,
  progress: WordPassProgress
): void {
  const key = `wordpass_progress_${courseId}`;
  const allProgress = getAllLevelProgress(courseId);
  allProgress[levelId] = progress;
  localStorage.setItem(key, JSON.stringify(allProgress));
}

export function calculateStars(
  correctCount: number,
  totalCount: number,
  lives: number,
  maxLives: number
): number {
  if (correctCount === 0) return 0;

  const accuracy = correctCount / totalCount;
  const lifeRatio = lives / maxLives;

  if (accuracy >= 0.9 && lifeRatio >= 0.8) return 3;
  if (accuracy >= 0.7 && lifeRatio >= 0.5) return 2;
  if (accuracy >= 0.5) return 1;
  return 0;
}

export function isLevelUnlocked(
  level: WordPassLevel,
  allProgress: Record<string, WordPassProgress>
): boolean {
  if (level.levelNumber === 1) return true;

  // Find previous level
  const prevLevelId = level.id.replace(
    /level-\d+$/,
    `level-${level.levelNumber - 1}`
  );
  const prevProgress = allProgress[prevLevelId];

  if (!prevProgress) return false;
  if (!prevProgress.completed) return false;

  // Check if previous level has enough stars
  return prevProgress.stars >= level.requiredStars;
}

export function getCourseWordPassStats(courseId: string): {
  totalLevels: number;
  completedLevels: number;
  totalStars: number;
  maxStars: number;
} {
  const allProgress = getAllLevelProgress(courseId);
  const progressValues = Object.values(allProgress);

  const completedLevels = progressValues.filter((p) => p.completed).length;
  const totalStars = progressValues.reduce((sum, p) => sum + p.stars, 0);
  const maxStars = Object.keys(allProgress).length * 3;

  // Get total levels from course
  const courseKey = `custom_courses`;
  const customCoursesRaw = localStorage.getItem(courseKey);
  let totalLevels = 0;

  if (customCoursesRaw) {
    try {
      const customCourses: Course[] = JSON.parse(customCoursesRaw);
      const course = customCourses.find((c) => c.id === courseId);
      if (course) {
        totalLevels = Math.ceil(course.sentences.length / SENTENCES_PER_LEVEL);
      }
    } catch {
      // ignore
    }
  }

  // Also check built-in courses
  if (totalLevels === 0) {
    const course = courses.find((c: Course) => c.id === courseId);
    if (course) {
      totalLevels = Math.ceil(course.sentences.length / SENTENCES_PER_LEVEL);
    }
  }

  return { totalLevels, completedLevels, totalStars, maxStars };
}
