import type { DailyChallenge, PracticeMode } from '../types';

const CHALLENGE_TEMPLATES = [
  { type: 'score' as const, titles: ['积分猎人', '得分高手', '积分收割机'], descriptions: ['今日累计获得 {target} 积分', '在练习中拿到 {target} 分', '今日积分目标：{target} 分'] },
  { type: 'combo' as const, titles: ['连击达人', '连续正确', '火力全开'], descriptions: ['达成 {target} 连击', '连续答对 {target} 题', '挑战 {target} 连击'] },
  { type: 'sentences' as const, titles: ['勤学苦练', '句不离口', '量变到质变'], descriptions: ['完成 {target} 句练习', '今日练习 {target} 个句子', '完成 {target} 句打卡'] },
  { type: 'mode' as const, titles: ['模式专精', '专项突破', '全能挑战'], descriptions: ['完成 {target} 句{mode}练习', '用{mode}模式练习 {target} 句', '{mode}模式完成 {target} 句'] },
];

const MODE_NAMES: Record<PracticeMode, string> = {
  build: '连词成句',
  translate: '中译英',
  dictation: '听写',
};

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

export function generateDailyChallenge(date: string): DailyChallenge {
  // Use date as seed for consistent daily challenge
  const seed = date.split('-').reduce((acc, part) => acc * 31 + parseInt(part, 10), 0);
  const random = seededRandom(seed);

  const templateIndex = Math.floor(random() * CHALLENGE_TEMPLATES.length);
  const template = CHALLENGE_TEMPLATES[templateIndex];
  const titleIndex = Math.floor(random() * template.titles.length);

  let target: number;
  let mode: PracticeMode | undefined;

  switch (template.type) {
    case 'score':
      target = [50, 80, 100, 150, 200][Math.floor(random() * 5)];
      break;
    case 'combo':
      target = [3, 5, 8, 10, 15][Math.floor(random() * 5)];
      break;
    case 'sentences':
      target = [5, 8, 10, 15, 20][Math.floor(random() * 5)];
      break;
    case 'mode': {
      target = [3, 5, 8][Math.floor(random() * 3)];
      const modes: PracticeMode[] = ['build', 'translate', 'dictation'];
      mode = modes[Math.floor(random() * modes.length)];
      break;
    }
    default:
      target = 10;
  }

  const title = template.titles[titleIndex];
  let description = template.descriptions[titleIndex % template.descriptions.length];
  description = description.replace('{target}', String(target));
  if (mode) {
    description = description.replace('{mode}', MODE_NAMES[mode]);
  }

  const reward = Math.round(target * (template.type === 'combo' ? 5 : 2));

  return {
    id: `challenge_${date}`,
    date,
    title,
    description,
    type: template.type,
    target,
    mode,
    reward,
    completed: false,
    progress: 0,
  };
}

export function updateChallengeProgress(
  challenge: DailyChallenge,
  event: { type: 'score' | 'combo' | 'sentences' | 'mode'; value: number; mode?: PracticeMode }
): DailyChallenge {
  if (challenge.completed) return challenge;

  let newProgress = challenge.progress;

  if (challenge.type === 'score' && event.type === 'score') {
    newProgress += event.value;
  } else if (challenge.type === 'combo' && event.type === 'combo') {
    newProgress = Math.max(newProgress, event.value);
  } else if (challenge.type === 'sentences' && event.type === 'sentences') {
    newProgress += event.value;
  } else if (challenge.type === 'mode' && event.type === 'mode' && event.mode === challenge.mode) {
    newProgress += event.value;
  }

  const completed = newProgress >= challenge.target;

  return {
    ...challenge,
    progress: newProgress,
    completed,
  };
}

export function getTodayStr(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}
