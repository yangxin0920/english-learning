import type { Rating } from '../types';

export function calculateRating(scorePercent: number): Rating {
  if (scorePercent >= 95) return 'SSS';
  if (scorePercent >= 85) return 'SS';
  if (scorePercent >= 75) return 'S';
  if (scorePercent >= 60) return 'A';
  if (scorePercent >= 40) return 'B';
  return 'C';
}

export function calculateScore(combo: number, attempts: number, timeSpent: number): number {
  const baseScore = 100;
  const comboMultiplier = 1 + (combo * 0.1);
  const attemptPenalty = Math.max(0.5, 1 - (attempts - 1) * 0.2);
  const timeBonus = timeSpent < 5 ? 1.5 : timeSpent < 10 ? 1.2 : timeSpent < 20 ? 1.0 : 0.8;
  return Math.round(baseScore * comboMultiplier * attemptPenalty * timeBonus);
}

export function getComboLabel(combo: number): { text: string; color: string } | null {
  if (combo >= 20) return { text: 'LEGENDARY!', color: '#fbbf24' };
  if (combo >= 15) return { text: 'UNSTOPPABLE!', color: '#ef4444' };
  if (combo >= 10) return { text: 'AMAZING!', color: '#8b5cf6' };
  if (combo >= 7) return { text: 'GREAT!', color: '#6366f1' };
  if (combo >= 5) return { text: 'PERFECT!', color: '#10b981' };
  if (combo >= 3) return { text: 'NICE!', color: '#3b82f6' };
  return null;
}

export function getRatingColor(rating: Rating): string {
  switch (rating) {
    case 'SSS': return '#fbbf24';
    case 'SS': return '#f59e0b';
    case 'S': return '#8b5cf6';
    case 'A': return '#10b981';
    case 'B': return '#3b82f6';
    case 'C': return '#94a3b8';
  }
}
