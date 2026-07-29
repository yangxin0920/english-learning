import type { Achievement } from '../types';

export const ACHIEVEMENTS: Achievement[] = [
  // Beginner achievements
  {
    id: 'first_sentence',
    title: '初出茅庐',
    titleEn: 'First Step',
    description: '完成第一句练习',
    icon: '🌱',
    category: 'beginner',
    condition: { type: 'sentences_total', value: 1 },
    points: 10,
  },
  {
    id: 'sentences_10',
    title: '小有所成',
    titleEn: 'Getting Started',
    description: '累计完成 10 句练习',
    icon: '📖',
    category: 'beginner',
    condition: { type: 'sentences_total', value: 10 },
    points: 20,
  },
  {
    id: 'sentences_50',
    title: '学而不厌',
    titleEn: 'Dedicated Learner',
    description: '累计完成 50 句练习',
    icon: '📚',
    category: 'beginner',
    condition: { type: 'sentences_total', value: 50 },
    points: 50,
  },
  {
    id: 'sentences_200',
    title: '博学多才',
    titleEn: 'Scholar',
    description: '累计完成 200 句练习',
    icon: '🎓',
    category: 'beginner',
    condition: { type: 'sentences_total', value: 200 },
    points: 100,
  },
  {
    id: 'sentences_500',
    title: '学富五车',
    titleEn: 'Master Scholar',
    description: '累计完成 500 句练习',
    icon: '👑',
    category: 'beginner',
    condition: { type: 'sentences_total', value: 500 },
    points: 200,
  },
  // Combo achievements
  {
    id: 'combo_5',
    title: '初露锋芒',
    titleEn: 'On Fire',
    description: '达成 5 连击',
    icon: '🔥',
    category: 'combo',
    condition: { type: 'combo_reach', value: 5 },
    points: 20,
  },
  {
    id: 'combo_10',
    title: '势如破竹',
    titleEn: 'Unstoppable',
    description: '达成 10 连击',
    icon: '💥',
    category: 'combo',
    condition: { type: 'combo_reach', value: 10 },
    points: 50,
  },
  {
    id: 'combo_20',
    title: '无人能挡',
    titleEn: 'Legendary',
    description: '达成 20 连击',
    icon: '⚡',
    category: 'combo',
    condition: { type: 'combo_reach', value: 20 },
    points: 100,
  },
  {
    id: 'combo_50',
    title: '神级连击',
    titleEn: 'Godlike',
    description: '达成 50 连击',
    icon: '🌟',
    category: 'combo',
    condition: { type: 'combo_reach', value: 50 },
    points: 200,
  },
  // Streak achievements
  {
    id: 'streak_3',
    title: '三日不辍',
    titleEn: '3-Day Streak',
    description: '连续学习 3 天',
    icon: '📅',
    category: 'streak',
    condition: { type: 'streak_days', value: 3 },
    points: 30,
  },
  {
    id: 'streak_7',
    title: '一周坚持',
    titleEn: 'Week Warrior',
    description: '连续学习 7 天',
    icon: '🗓️',
    category: 'streak',
    condition: { type: 'streak_days', value: 7 },
    points: 70,
  },
  {
    id: 'streak_30',
    title: '月度达人',
    titleEn: 'Monthly Master',
    description: '连续学习 30 天',
    icon: '🏆',
    category: 'streak',
    condition: { type: 'streak_days', value: 30 },
    points: 200,
  },
  {
    id: 'streak_100',
    title: '百日精进',
    titleEn: 'Century Streak',
    description: '连续学习 100 天',
    icon: '💎',
    category: 'streak',
    condition: { type: 'streak_days', value: 100 },
    points: 500,
  },
  // Mastery achievements
  {
    id: 'sss_1',
    title: '完美一击',
    titleEn: 'Perfect Score',
    description: '获得第一个 SSS 评级',
    icon: '✨',
    category: 'mastery',
    condition: { type: 'sss_count', value: 1 },
    points: 30,
  },
  {
    id: 'sss_10',
    title: '十全十美',
    titleEn: 'Perfectionist',
    description: '累计获得 10 次 SSS 评级',
    icon: '💫',
    category: 'mastery',
    condition: { type: 'sss_count', value: 10 },
    points: 100,
  },
  {
    id: 'sss_50',
    title: '炉火纯青',
    titleEn: 'Masterful',
    description: '累计获得 50 次 SSS 评级',
    icon: '🌠',
    category: 'mastery',
    condition: { type: 'sss_count', value: 50 },
    points: 300,
  },
  {
    id: 'perfect_session',
    title: '全对通关',
    titleEn: 'Flawless',
    description: '一次练习全部 SSS（至少5句）',
    icon: '🎯',
    category: 'mastery',
    condition: { type: 'perfect_session', value: 5 },
    points: 150,
  },
  // Points achievements
  {
    id: 'points_100',
    title: '百分积累',
    titleEn: 'Century Points',
    description: '累计获得 100 积分',
    icon: '⭐',
    category: 'special',
    condition: { type: 'points_total', value: 100 },
    points: 20,
  },
  {
    id: 'points_1000',
    title: '千分达人',
    titleEn: 'Thousand Points',
    description: '累计获得 1000 积分',
    icon: '🌟',
    category: 'special',
    condition: { type: 'points_total', value: 1000 },
    points: 100,
  },
  {
    id: 'points_5000',
    title: '积分之王',
    titleEn: 'Points King',
    description: '累计获得 5000 积分',
    icon: '🏅',
    category: 'special',
    condition: { type: 'points_total', value: 5000 },
    points: 300,
  },
];

export function checkAchievements(
  stats: {
    totalSentences: number;
    maxCombo: number;
    streak: number;
    totalPoints: number;
    sssCount: number;
    perfectSession: boolean;
  },
  unlockedIds: string[]
): Achievement[] {
  const newlyUnlocked: Achievement[] = [];

  for (const achievement of ACHIEVEMENTS) {
    if (unlockedIds.includes(achievement.id)) continue;

    const { type, value } = achievement.condition;
    let unlocked = false;

    switch (type) {
      case 'sentences_total':
        unlocked = stats.totalSentences >= value;
        break;
      case 'combo_reach':
        unlocked = stats.maxCombo >= value;
        break;
      case 'streak_days':
        unlocked = stats.streak >= value;
        break;
      case 'sss_count':
        unlocked = stats.sssCount >= value;
        break;
      case 'points_total':
        unlocked = stats.totalPoints >= value;
        break;
      case 'perfect_session':
        unlocked = stats.perfectSession;
        break;
      default:
        break;
    }

    if (unlocked) {
      newlyUnlocked.push(achievement);
    }
  }

  return newlyUnlocked;
}
