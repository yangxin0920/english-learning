import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ACHIEVEMENTS } from '../data/achievements';
import { LEVELS, getLevelInfo, getLevelProgress } from '../utils/levels';
import type { UserStats, WrongSentence, DailyChallenge } from '../types';

interface AchievementsPageProps {
  stats: UserStats;
  unlockedAchievements: string[];
  wrongBook: WrongSentence[];
  dailyChallenge: DailyChallenge | null;
}

const CATEGORY_LABELS: Record<string, { title: string; icon: string }> = {
  beginner: { title: '成长之路', icon: '🌱' },
  combo: { title: '连击大师', icon: '🔥' },
  streak: { title: '坚持打卡', icon: '📅' },
  mastery: { title: '精通之路', icon: '✨' },
  special: { title: '特别成就', icon: '🏆' },
  challenge: { title: '挑战成就', icon: '🎯' },
};

export default function AchievementsPage({ stats, unlockedAchievements, wrongBook, dailyChallenge }: AchievementsPageProps) {
  const [activeTab, setActiveTab] = useState<'achievements' | 'level' | 'wrongbook' | 'challenge'>('achievements');
  const [newlyUnlocked, setNewlyUnlocked] = useState<string[]>([]);

  useEffect(() => {
    // Check for newly unlocked achievements (show animation)
    const stored = localStorage.getItem('seenAchievements');
    const seen = stored ? JSON.parse(stored) as string[] : [];
    const newOnes = unlockedAchievements.filter(id => !seen.includes(id));
    if (newOnes.length > 0) {
      setNewlyUnlocked(newOnes);
      localStorage.setItem('seenAchievements', JSON.stringify(unlockedAchievements));
      // Clear animation after 3 seconds
      setTimeout(() => setNewlyUnlocked([]), 3000);
    }
  }, [unlockedAchievements]);

  const levelInfo = getLevelInfo(stats.totalPoints);
  const levelProgress = getLevelProgress(stats.totalPoints);
  const currentLevelData = LEVELS[levelInfo.level - 1];

  const categories = ['beginner', 'combo', 'streak', 'mastery', 'special'] as const;

  const tabs = [
    { id: 'achievements' as const, label: '成就', icon: '🏆' },
    { id: 'level' as const, label: '等级', icon: '⭐' },
    { id: 'wrongbook' as const, label: `错题本(${wrongBook.filter(w => !w.mastered).length})`, icon: '📝' },
    { id: 'challenge' as const, label: '每日挑战', icon: '🎯' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-foreground mb-2">学习中心</h1>
        <p className="text-muted-foreground">成就、等级、错题本，见证你的成长</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 justify-center flex-wrap">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-xl font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-primary text-primary-foreground shadow-md'
                : 'bg-card text-muted-foreground hover:bg-accent'
            }`}
          >
            <span className="mr-1">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Achievements Tab */}
      {activeTab === 'achievements' && (
        <div className="space-y-6">
          {/* Summary */}
          <div className="bg-card rounded-2xl p-4 text-center">
            <div className="text-2xl font-bold text-primary">
              {unlockedAchievements.length} / {ACHIEVEMENTS.length}
            </div>
            <div className="text-sm text-muted-foreground">已解锁成就</div>
            <div className="mt-2 h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-500"
                style={{ width: `${(unlockedAchievements.length / ACHIEVEMENTS.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Achievement categories */}
          {categories.map(category => {
            const categoryAchievements = ACHIEVEMENTS.filter(a => a.category === category);
            const categoryLabel = CATEGORY_LABELS[category];
            return (
              <div key={category}>
                <h3 className="text-lg font-bold text-foreground mb-3">
                  {categoryLabel.icon} {categoryLabel.title}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {categoryAchievements.map(achievement => {
                    const unlocked = unlockedAchievements.includes(achievement.id);
                    const isNew = newlyUnlocked.includes(achievement.id);
                    return (
                      <div
                        key={achievement.id}
                        className={`relative p-4 rounded-2xl border-2 transition-all duration-300 ${
                          unlocked
                            ? 'border-primary/30 bg-primary/5'
                            : 'border-border bg-card opacity-60'
                        } ${isNew ? 'animate-bounce-in ring-2 ring-primary ring-offset-2 ring-offset-background' : ''}`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`text-3xl ${unlocked ? '' : 'grayscale opacity-50'}`}>
                            {achievement.icon}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-bold text-foreground truncate">
                              {achievement.title}
                              {isNew && <span className="ml-2 text-xs text-primary animate-pulse">NEW!</span>}
                            </div>
                            <div className="text-xs text-muted-foreground truncate">{achievement.description}</div>
                            <div className="text-xs text-primary font-medium mt-0.5">
                              +{achievement.points} 积分
                            </div>
                          </div>
                          {unlocked && (
                            <div className="text-success text-xl">✓</div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Level Tab */}
      {activeTab === 'level' && (
        <div className="space-y-6">
          {/* Current Level Card */}
          <div className="bg-card rounded-2xl p-6 text-center border-2 border-primary/20">
            <div className="text-5xl mb-2">{currentLevelData.icon}</div>
            <div className="text-2xl font-bold" style={{ color: currentLevelData.color }}>
              Lv.{levelInfo.level} {levelInfo.title}
            </div>
            <div className="text-sm text-muted-foreground mt-1">{currentLevelData.titleEn}</div>

            {/* XP Progress */}
            <div className="mt-4">
              <div className="flex justify-between text-sm text-muted-foreground mb-1">
                <span>经验值</span>
                <span>{levelProgress.current} / {levelProgress.needed} XP</span>
              </div>
              <div className="h-3 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${levelProgress.percent}%`,
                    backgroundColor: currentLevelData.color,
                  }}
                />
              </div>
            </div>

            {/* Stats Summary */}
            <div className="grid grid-cols-3 gap-4 mt-6">
              <div>
                <div className="text-xl font-bold text-foreground">{stats.totalPoints}</div>
                <div className="text-xs text-muted-foreground">总积分</div>
              </div>
              <div>
                <div className="text-xl font-bold text-foreground">{stats.totalSentences}</div>
                <div className="text-xs text-muted-foreground">完成句子</div>
              </div>
              <div>
                <div className="text-xl font-bold text-foreground">{stats.streak}</div>
                <div className="text-xs text-muted-foreground">连续天数</div>
              </div>
            </div>
          </div>

          {/* All Levels */}
          <div>
            <h3 className="text-lg font-bold text-foreground mb-3">等级路线</h3>
            <div className="space-y-2">
              {LEVELS.map(level => {
                const isCurrentLevel = level.level === levelInfo.level;
                const isPassed = level.level < levelInfo.level;
                return (
                  <div
                    key={level.level}
                    className={`flex items-center gap-3 p-3 rounded-xl transition-all ${
                      isCurrentLevel ? 'bg-primary/10 border-2 border-primary/30' : isPassed ? 'bg-card opacity-70' : 'bg-card opacity-40'
                    }`}
                  >
                    <div className="text-2xl">{level.icon}</div>
                    <div className="flex-1">
                      <div className="font-bold text-foreground" style={{ color: isPassed || isCurrentLevel ? level.color : undefined }}>
                        Lv.{level.level} {level.title}
                      </div>
                      <div className="text-xs text-muted-foreground">{level.minXP} XP</div>
                    </div>
                    {isPassed && <div className="text-success">✓</div>}
                    {isCurrentLevel && <div className="text-primary text-sm font-medium">当前</div>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Wrong Answer Book Tab */}
      {activeTab === 'wrongbook' && (
        <div className="space-y-4">
          {wrongBook.filter(w => !w.mastered).length === 0 ? (
            <div className="text-center py-12">
              <div className="text-5xl mb-4">🎉</div>
              <h3 className="text-xl font-bold text-foreground mb-2">错题本为空</h3>
              <p className="text-muted-foreground">太棒了！继续保持！</p>
              <Link to="/courses" className="inline-block mt-4 px-6 py-2 bg-primary text-primary-foreground rounded-xl font-medium hover:opacity-90 transition-opacity">
                去练习
              </Link>
            </div>
          ) : (
            <>
              <div className="bg-card rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <div className="font-bold text-foreground">未掌握: {wrongBook.filter(w => !w.mastered).length} 句</div>
                  <div className="text-sm text-muted-foreground">已掌握: {wrongBook.filter(w => w.mastered).length} 句</div>
                </div>
                <Link
                  to="/practice/wrongbook"
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-xl font-medium hover:opacity-90 transition-opacity text-sm"
                >
                  开始复习
                </Link>
              </div>

              <div className="space-y-2">
                {wrongBook.filter(w => !w.mastered).map((item) => (
                  <div key={item.sentenceId} className="bg-card rounded-xl p-4 border border-border">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="text-foreground font-medium">{item.chinese}</div>
                        <div className="text-sm text-muted-foreground mt-1">{item.english}</div>
                      </div>
                      <div className="text-xs text-danger bg-danger/10 px-2 py-1 rounded-lg">
                        错 {item.wrongCount} 次
                      </div>
                    </div>
                    {/* Mastery progress */}
                    <div className="mt-2 flex items-center gap-2">
                      <div className="text-xs text-muted-foreground">掌握度</div>
                      <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-success rounded-full transition-all"
                          style={{ width: `${Math.min(100, (item.correctCount / 3) * 100)}%` }}
                        />
                      </div>
                      <div className="text-xs text-muted-foreground">{item.correctCount}/3</div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* Daily Challenge Tab */}
      {activeTab === 'challenge' && (
        <div className="space-y-4">
          {dailyChallenge ? (
            <>
              <div className={`bg-card rounded-2xl p-6 border-2 ${dailyChallenge.completed ? 'border-success/30 bg-success/5' : 'border-primary/20'}`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="text-sm text-muted-foreground">{dailyChallenge.date}</div>
                  {dailyChallenge.completed && (
                    <div className="text-success font-bold text-sm">✓ 已完成</div>
                  )}
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">
                  🎯 {dailyChallenge.title}
                </h3>
                <p className="text-muted-foreground mb-4">{dailyChallenge.description}</p>

                {/* Progress */}
                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">进度</span>
                    <span className="text-foreground font-medium">
                      {dailyChallenge.progress} / {dailyChallenge.target}
                    </span>
                  </div>
                  <div className="h-3 bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        dailyChallenge.completed ? 'bg-success' : 'bg-primary'
                      }`}
                      style={{ width: `${Math.min(100, (dailyChallenge.progress / dailyChallenge.target) * 100)}%` }}
                    />
                  </div>
                </div>

                {/* Reward */}
                <div className="flex items-center justify-between">
                  <div className="text-sm text-muted-foreground">完成奖励</div>
                  <div className="text-primary font-bold">+{dailyChallenge.reward} 积分</div>
                </div>
              </div>

              {!dailyChallenge.completed && (
                <Link
                  to="/courses"
                  className="block w-full text-center px-6 py-3 bg-primary text-primary-foreground rounded-2xl font-bold hover:opacity-90 transition-opacity"
                >
                  去完成任务
                </Link>
              )}
            </>
          ) : (
            <div className="text-center py-12">
              <div className="text-5xl mb-4">🎯</div>
              <h3 className="text-xl font-bold text-foreground mb-2">今日挑战</h3>
              <p className="text-muted-foreground">开始练习后自动生成每日挑战</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
