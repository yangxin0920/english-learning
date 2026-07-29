import type { LevelInfo, UserLevel } from '../types';

export const LEVELS: LevelInfo[] = [
  { level: 1, title: '英语萌新', titleEn: 'Newbie', icon: '🌱', minXP: 0, maxXp: 50, color: '#94a3b8' },
  { level: 2, title: '入门学徒', titleEn: 'Apprentice', icon: '📗', minXP: 50, maxXp: 120, color: '#22c55e' },
  { level: 3, title: '初级学者', titleEn: 'Learner', icon: '📘', minXP: 120, maxXp: 220, color: '#3b82f6' },
  { level: 4, title: '进阶达人', titleEn: 'Advanced', icon: '📙', minXP: 220, maxXp: 350, color: '#8b5cf6' },
  { level: 5, title: '英语能手', titleEn: 'Proficient', icon: '🏅', minXP: 350, maxXp: 520, color: '#f59e0b' },
  { level: 6, title: '熟练高手', titleEn: 'Expert', icon: '🎖️', minXP: 520, maxXp: 730, color: '#ef4444' },
  { level: 7, title: '英语精英', titleEn: 'Elite', icon: '💎', minXP: 730, maxXp: 1000, color: '#ec4899' },
  { level: 8, title: '语言大师', titleEn: 'Master', icon: '👑', minXP: 1000, maxXp: 1350, color: '#f97316' },
  { level: 9, title: '英语宗师', titleEn: 'Grandmaster', icon: '🌟', minXP: 1350, maxXp: 1800, color: '#14b8a6' },
  { level: 10, title: '传奇学者', titleEn: 'Legend', icon: '🏆', minXP: 1800, maxXp: 2400, color: '#eab308' },
  { level: 11, title: '英语之神', titleEn: 'Deity', icon: '⚡', minXP: 2400, maxXp: 99999, color: '#a855f7' },
];

export function getLevelInfo(xp: number): UserLevel {
  let currentLevel = LEVELS[0];
  for (const level of LEVELS) {
    if (xp >= level.minXP) {
      currentLevel = level;
    } else {
      break;
    }
  }
  return {
    xp,
    level: currentLevel.level,
    title: currentLevel.title,
    icon: currentLevel.icon,
  };
}

export function getLevelProgress(xp: number): { current: number; needed: number; percent: number } {
  const info = getLevelInfo(xp);
  const levelData = LEVELS[info.level - 1];
  const current = xp - levelData.minXP;
  const needed = levelData.maxXp - levelData.minXP;
  return {
    current,
    needed,
    percent: Math.min(100, Math.round((current / needed) * 100)),
  };
}

export function getNextLevel(currentLevel: number): LevelInfo | null {
  return LEVELS.find(l => l.level === currentLevel + 1) || null;
}

export function calculateXPGain(score: number, combo: number, rating: string): number {
  let xp = Math.round(score / 10);
  // Combo bonus
  if (combo >= 10) xp += 5;
  else if (combo >= 5) xp += 3;
  else if (combo >= 3) xp += 1;
  // Rating bonus
  if (rating === 'SSS') xp += 5;
  else if (rating === 'SS') xp += 3;
  else if (rating === 'S') xp += 2;
  return Math.max(1, xp);
}
