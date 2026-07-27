import { useLocalStorage } from '../hooks/useLocalStorage';
import type { UserStats } from '../types';
import { useMemo } from 'react';

function getDefaultStats(): UserStats {
  return { totalPoints: 0, totalSentences: 0, totalCombo: 0, maxCombo: 0, studyDays: {}, streak: 0, lastStudyDate: '' };
}

export function StatsPage() {
  const [stats] = useLocalStorage<UserStats>('user-stats', getDefaultStats());

  // Generate calendar data for the last 12 weeks
  const calendarData = useMemo(() => {
    const weeks: Array<Array<{ date: string; count: number; isToday: boolean }>> = [];
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    
    // Start from 12 weeks ago, aligned to Sunday
    const startDate = new Date(today);
    startDate.setDate(startDate.getDate() - (12 * 7) - startDate.getDay());

    let currentWeek: Array<{ date: string; count: number; isToday: boolean }> = [];
    
    for (let i = 0; i < 13 * 7; i++) {
      const d = new Date(startDate);
      d.setDate(d.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      const dayStats = stats.studyDays[dateStr];
      const count = dayStats?.sentencesCompleted || 0;
      
      currentWeek.push({
        date: dateStr,
        count,
        isToday: dateStr === todayStr,
      });

      if (currentWeek.length === 7) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    }
    if (currentWeek.length > 0) {
      weeks.push(currentWeek);
    }

    return weeks;
  }, [stats.studyDays]);

  const getColorIntensity = (count: number): string => {
    if (count === 0) return 'var(--muted-light)';
    if (count <= 3) return '#86efac';
    if (count <= 6) return '#4ade80';
    if (count <= 10) return '#22c55e';
    return '#16a34a';
  };

  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

  // Recent activity
  const recentDays = Object.values(stats.studyDays)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 7);

  const totalStudyTime = Object.values(stats.studyDays).reduce((sum, d) => sum + d.timeSpent, 0);

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--foreground)' }}>学习数据</h1>
        <p className="opacity-60" style={{ color: 'var(--muted)' }}>记录你的英语学习历程</p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        <div className="rounded-2xl p-5 border text-center" style={{ background: 'var(--card)', borderColor: 'var(--card-border)' }}>
          <div className="text-3xl mb-2">🔥</div>
          <div className="text-2xl font-bold" style={{ color: 'var(--danger)' }}>{stats.streak}</div>
          <div className="text-xs opacity-60 mt-1" style={{ color: 'var(--muted)' }}>连续学习天数</div>
        </div>
        <div className="rounded-2xl p-5 border text-center" style={{ background: 'var(--card)', borderColor: 'var(--card-border)' }}>
          <div className="text-3xl mb-2">⭐</div>
          <div className="text-2xl font-bold" style={{ color: 'var(--warning)' }}>{stats.totalPoints}</div>
          <div className="text-xs opacity-60 mt-1" style={{ color: 'var(--muted)' }}>总积分</div>
        </div>
        <div className="rounded-2xl p-5 border text-center" style={{ background: 'var(--card)', borderColor: 'var(--card-border)' }}>
          <div className="text-3xl mb-2">📝</div>
          <div className="text-2xl font-bold" style={{ color: 'var(--primary)' }}>{stats.totalSentences}</div>
          <div className="text-xs opacity-60 mt-1" style={{ color: 'var(--muted)' }}>已学句子</div>
        </div>
        <div className="rounded-2xl p-5 border text-center" style={{ background: 'var(--card)', borderColor: 'var(--card-border)' }}>
          <div className="text-3xl mb-2">🎯</div>
          <div className="text-2xl font-bold" style={{ color: 'var(--success)' }}>{stats.maxCombo}</div>
          <div className="text-xs opacity-60 mt-1" style={{ color: 'var(--muted)' }}>最高连击</div>
        </div>
      </div>

      {/* Study Heatmap */}
      <div className="rounded-2xl p-6 border mb-8" style={{ background: 'var(--card)', borderColor: 'var(--card-border)' }}>
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--foreground)' }}>
          <span>📅</span> 学习热力图
        </h2>
        
        <div className="overflow-x-auto">
          <div className="flex gap-1 min-w-[500px]">
            {/* Day labels */}
            <div className="flex flex-col gap-1 mr-2 text-xs" style={{ color: 'var(--muted)' }}>
              {weekDays.map((day, i) => (
                <div key={i} className="h-3.5 flex items-center" style={{ fontSize: '10px' }}>
                  {i % 2 === 0 ? day : ''}
                </div>
              ))}
            </div>
            
            {/* Calendar grid */}
            <div className="flex gap-1">
              {calendarData.map((week, weekIndex) => (
                <div key={weekIndex} className="flex flex-col gap-1">
                  {week.map((day, dayIndex) => (
                    <div
                      key={`${weekIndex}-${dayIndex}`}
                      className="w-3.5 h-3.5 rounded-sm transition-all duration-200 hover:scale-150 cursor-pointer relative group"
                      style={{
                        background: getColorIntensity(day.count),
                        outline: day.isToday ? '2px solid var(--primary)' : 'none',
                        outlineOffset: '-1px',
                      }}
                      title={`${day.date}: ${day.count} 个句子`}
                    >
                      {/* Tooltip */}
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 rounded text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10"
                        style={{ background: 'var(--foreground)', color: 'var(--background)' }}>
                        {day.count > 0 ? `${day.count} 句` : '无学习'}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-2 mt-4 text-xs justify-end" style={{ color: 'var(--muted)' }}>
          <span>少</span>
          {[0, 1, 3, 6, 10].map(count => (
            <div key={count} className="w-3.5 h-3.5 rounded-sm" style={{ background: getColorIntensity(count) }} />
          ))}
          <span>多</span>
        </div>
      </div>

      {/* Total Study Time */}
      <div className="rounded-2xl p-6 border mb-8" style={{ background: 'var(--card)', borderColor: 'var(--card-border)' }}>
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--foreground)' }}>
          <span>⏱️</span> 学习时长
        </h2>
        <div className="text-3xl font-bold" style={{ color: 'var(--primary)' }}>
          {totalStudyTime} <span className="text-lg font-normal opacity-60">分钟</span>
        </div>
        <div className="text-sm opacity-50 mt-1" style={{ color: 'var(--muted)' }}>
          累计学习 {Math.round(totalStudyTime / 60 * 10) / 10} 小时
        </div>
      </div>

      {/* Recent Activity */}
      {recentDays.length > 0 && (
        <div className="rounded-2xl p-6 border" style={{ background: 'var(--card)', borderColor: 'var(--card-border)' }}>
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--foreground)' }}>
            <span>📋</span> 最近学习记录
          </h2>
          <div className="space-y-3">
            {recentDays.map(day => (
              <div key={day.date} className="flex items-center justify-between py-2 border-b last:border-b-0" style={{ borderColor: 'var(--card-border)' }}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center text-lg" style={{ background: 'var(--primary-light)' }}>
                    📝
                  </div>
                  <div>
                    <div className="text-sm font-medium" style={{ color: 'var(--foreground)' }}>
                      {new Date(day.date).toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'short' })}
                    </div>
                    <div className="text-xs opacity-50" style={{ color: 'var(--muted)' }}>
                      完成 {day.sentencesCompleted} 句 · 最高连击 {day.maxCombo}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold" style={{ color: 'var(--primary)' }}>+{day.points}</div>
                  <div className="text-xs opacity-50" style={{ color: 'var(--muted)' }}>{day.timeSpent}分钟</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {recentDays.length === 0 && (
        <div className="rounded-2xl p-12 border text-center" style={{ background: 'var(--card)', borderColor: 'var(--card-border)' }}>
          <div className="text-5xl mb-4">📊</div>
          <h3 className="text-lg font-bold mb-2" style={{ color: 'var(--foreground)' }}>还没有学习记录</h3>
          <p className="text-sm opacity-60" style={{ color: 'var(--muted)' }}>开始学习后，你的数据将在这里展示</p>
        </div>
      )}
    </div>
  );
}
