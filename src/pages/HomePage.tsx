import { Link } from 'react-router-dom';
import { courses } from '../data/courses';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { UserStats, CourseProgress, DailyChallenge } from '../types';
import { getDifficultyLabel } from '../data/courses';
import { getLevelInfo, getLevelProgress, LEVELS } from '../utils/levels';
import { generateDailyChallenge, getTodayStr } from '../utils/challenges';

function getDefaultStats(): UserStats {
  return {
    totalPoints: 0,
    totalSentences: 0,
    totalCombo: 0,
    maxCombo: 0,
    studyDays: {},
    streak: 0,
    lastStudyDate: '',
  };
}

export function HomePage() {
  const [stats] = useLocalStorage<UserStats>('user-stats', getDefaultStats());
  const [progress] = useLocalStorage<CourseProgress[]>('course-progress', []);
  const [dailyChallenge] = useLocalStorage<DailyChallenge | null>('dailyChallenge', generateDailyChallenge(getTodayStr()));

  const today = getTodayStr();
  const todayStats = stats.studyDays[today];
  const totalCompleted = progress.reduce((sum, p) => sum + p.completedSentenceIds.length, 0);
  const levelInfo = getLevelInfo(stats.totalPoints);
  const levelProgress = getLevelProgress(stats.totalPoints);
  const currentLevelData = LEVELS[levelInfo.level - 1];
  const nextLevelData = LEVELS[levelInfo.level] || null;

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 sm:py-24 px-4">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 text-6xl animate-float" style={{ animationDelay: '0s' }}>📝</div>
          <div className="absolute top-40 right-20 text-5xl animate-float" style={{ animationDelay: '0.5s' }}>🎯</div>
          <div className="absolute bottom-20 left-1/4 text-4xl animate-float" style={{ animationDelay: '1s' }}>✨</div>
          <div className="absolute bottom-40 right-1/3 text-5xl animate-float" style={{ animationDelay: '1.5s' }}>🏆</div>
        </div>
        
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h1 className="text-4xl sm:text-6xl font-extrabold mb-4 animate-fade-in" style={{ color: 'var(--foreground)' }}>
            连词成句
            <span className="block mt-2" style={{ color: 'var(--primary)' }}>轻松学英语</span>
          </h1>
          <p className="text-lg sm:text-xl mb-8 animate-slide-up opacity-70 max-w-2xl mx-auto" style={{ color: 'var(--muted)' }}>
            通过逐词拼接的方式，自然记忆英语句型。支持连词成句、中译英、听写三种模式，
            配合游戏化连击系统，让学习更有趣。
          </p>
          <div className="flex flex-wrap gap-4 justify-center animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <Link
              to="/courses"
              className="px-8 py-3.5 rounded-2xl font-semibold text-white no-underline transition-all duration-200 hover:scale-105 hover:shadow-xl"
              style={{ background: 'var(--primary)', boxShadow: '0 4px 20px rgba(99,102,241,0.3)' }}
            >
              开始学习 →
            </Link>
            <Link
              to="/stats"
              className="px-8 py-3.5 rounded-2xl font-semibold no-underline transition-all duration-200 hover:scale-105 border"
              style={{ background: 'var(--card)', color: 'var(--foreground)', borderColor: 'var(--card-border)' }}
            >
              学习数据
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="max-w-4xl mx-auto px-4 -mt-4 mb-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard icon="🔥" label="连续学习" value={`${stats.streak} 天`} color="#ef4444" />
          <StatCard icon="⭐" label="总积分" value={stats.totalPoints.toString()} color="#fbbf24" />
          <StatCard icon="📝" label="已学句子" value={totalCompleted.toString()} color="#6366f1" />
          <StatCard icon="🎯" label="最高连击" value={stats.maxCombo.toString()} color="#10b981" />
        </div>
      </section>

      {/* Level & Daily Challenge */}
      <section className="max-w-4xl mx-auto px-4 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Level Card */}
          <Link to="/achievements" className="no-underline">
            <div className="rounded-2xl p-5 border transition-all duration-300 hover:scale-[1.02] hover:shadow-lg cursor-pointer" style={{ background: 'var(--card)', borderColor: 'var(--card-border)' }}>
              <div className="flex items-center gap-3 mb-3">
                <div className="text-3xl">{currentLevelData.icon}</div>
                <div>
                  <div className="text-sm opacity-60" style={{ color: 'var(--muted)' }}>当前等级</div>
                  <div className="font-bold text-lg" style={{ color: currentLevelData.color }}>
                    Lv.{levelInfo.level} {levelInfo.title}
                  </div>
                </div>
              </div>
              <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--muted-light)' }}>
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${levelProgress.percent}%`, background: currentLevelData.color }}
                />
              </div>
              <div className="text-xs mt-1.5 opacity-50" style={{ color: 'var(--muted)' }}>
                {levelProgress.current} / {levelProgress.needed} XP
                {nextLevelData && ` → Lv.${nextLevelData.level} ${nextLevelData.title}`}
              </div>
            </div>
          </Link>

          {/* Daily Challenge Card */}
          <Link to="/achievements" className="no-underline">
            <div className="rounded-2xl p-5 border transition-all duration-300 hover:scale-[1.02] hover:shadow-lg cursor-pointer" style={{ background: 'var(--card)', borderColor: dailyChallenge?.completed ? 'var(--success)' : 'var(--card-border)' }}>
              <div className="flex items-center gap-3 mb-3">
                <div className="text-3xl">🎯</div>
                <div>
                  <div className="text-sm opacity-60" style={{ color: 'var(--muted)' }}>每日挑战</div>
                  <div className="font-bold text-lg" style={{ color: 'var(--foreground)' }}>
                    {dailyChallenge?.title || '今日挑战'}
                  </div>
                </div>
              </div>
              {dailyChallenge && (
                <>
                  <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--muted-light)' }}>
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, (dailyChallenge.progress / dailyChallenge.target) * 100)}%`,
                        background: dailyChallenge.completed ? 'var(--success)' : 'var(--primary)'
                      }}
                    />
                  </div>
                  <div className="text-xs mt-1.5 opacity-50" style={{ color: 'var(--muted)' }}>
                    {dailyChallenge.completed ? '✓ 已完成' : `${dailyChallenge.progress} / ${dailyChallenge.target}`}
                    {' · '}奖励 +{dailyChallenge.reward} 积分
                  </div>
                </>
              )}
            </div>
          </Link>
        </div>
      </section>

      {/* Today's Progress */}
      {todayStats && (
        <section className="max-w-4xl mx-auto px-4 mb-12">
          <div className="rounded-2xl p-6 border" style={{ background: 'var(--card)', borderColor: 'var(--card-border)' }}>
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--foreground)' }}>
              <span>📅</span> 今日学习
            </h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold" style={{ color: 'var(--primary)' }}>{todayStats.sentencesCompleted}</div>
                <div className="text-sm opacity-60" style={{ color: 'var(--muted)' }}>完成句子</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold" style={{ color: 'var(--success)' }}>{todayStats.timeSpent}m</div>
                <div className="text-sm opacity-60" style={{ color: 'var(--muted)' }}>学习时长</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold" style={{ color: 'var(--warning)' }}>{todayStats.maxCombo}</div>
                <div className="text-sm opacity-60" style={{ color: 'var(--muted)' }}>最高连击</div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Course Preview */}
      <section className="max-w-4xl mx-auto px-4 mb-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold" style={{ color: 'var(--foreground)' }}>热门课程</h2>
          <Link to="/courses" className="text-sm font-medium no-underline hover:underline" style={{ color: 'var(--primary)' }}>
            查看全部 →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.slice(0, 3).map(course => {
            const courseProgress = progress.find(p => p.courseId === course.id);
            const completed = courseProgress?.completedSentenceIds.length || 0;
            const total = course.sentences.length;
            const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

            return (
              <Link
                key={course.id}
                to={`/course/${course.id}`}
                className="rounded-2xl p-5 border no-underline transition-all duration-300 hover:scale-[1.02] hover:shadow-lg group"
                style={{ background: 'var(--card)', borderColor: 'var(--card-border)' }}
              >
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl" style={{ background: course.color + '20' }}>
                    {course.cover}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-base truncate" style={{ color: 'var(--foreground)' }}>{course.title}</h3>
                    <p className="text-xs opacity-60" style={{ color: 'var(--muted)' }}>{course.titleEn}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-2 py-0.5 rounded-full text-xs font-medium" style={{ 
                    background: course.color + '20', 
                    color: course.color 
                  }}>
                    {getDifficultyLabel(course.difficulty)}
                  </span>
                  <span className="text-xs opacity-50" style={{ color: 'var(--muted)' }}>{total} 句</span>
                </div>
                <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--muted-light)' }}>
                  <div 
                    className="h-full rounded-full transition-all duration-500" 
                    style={{ width: `${percent}%`, background: course.color }}
                  />
                </div>
                <div className="text-xs mt-1.5 opacity-50" style={{ color: 'var(--muted)' }}>{percent}% 完成</div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-4xl mx-auto px-4 mb-16">
        <h2 className="text-2xl font-bold text-center mb-8" style={{ color: 'var(--foreground)' }}>三种学习模式</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FeatureCard
            icon="🧩"
            title="连词成句"
            desc="逐词输入英文，系统逐步拼接，自然记忆句型结构"
            color="#6366f1"
          />
          <FeatureCard
            icon="🔄"
            title="中译英"
            desc="看中文打英文，输入正确进入下一步，强化翻译能力"
            color="#10b981"
          />
          <FeatureCard
            icon="🎧"
            title="听写模式"
            desc="听英文发音，写出听到的内容，训练听力与拼写"
            color="#f59e0b"
          />
        </div>
      </section>
    </div>
  );
}

function StatCard({ icon, label, value, color }: { icon: string; label: string; value: string; color: string }) {
  return (
    <div className="rounded-xl p-4 border text-center transition-all duration-200 hover:scale-105" style={{ background: 'var(--card)', borderColor: 'var(--card-border)' }}>
      <div className="text-2xl mb-1">{icon}</div>
      <div className="text-xl font-bold" style={{ color }}>{value}</div>
      <div className="text-xs opacity-60" style={{ color: 'var(--muted)' }}>{label}</div>
    </div>
  );
}

function FeatureCard({ icon, title, desc, color }: { icon: string; title: string; desc: string; color: string }) {
  return (
    <div className="rounded-2xl p-5 border transition-all duration-300 hover:scale-[1.02]" style={{ background: 'var(--card)', borderColor: 'var(--card-border)' }}>
      <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-3" style={{ background: color + '20' }}>
        {icon}
      </div>
      <h3 className="font-bold mb-2" style={{ color: 'var(--foreground)' }}>{title}</h3>
      <p className="text-sm opacity-60 leading-relaxed" style={{ color: 'var(--muted)' }}>{desc}</p>
    </div>
  );
}
