import { useParams, Link, useNavigate } from 'react-router-dom';
import { getCourseById, getDifficultyLabel } from '../data/courses';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { Course, CourseProgress, PracticeMode } from '../types';

function getCustomCourseById(id: string): Course | undefined {
  try {
    const raw = localStorage.getItem('customCourses');
    const customs: Course[] = raw ? JSON.parse(raw) : [];
    return customs.find(c => c.id === id);
  } catch {
    return undefined;
  }
}

export function CourseDetailPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const [progress, setProgress] = useLocalStorage<CourseProgress[]>('course-progress', []);
  
  const builtinCourse = getCourseById(courseId || '');
  const customCourse = getCustomCourseById(courseId || '');
  const course = builtinCourse || customCourse;
  const isCustom = Boolean(customCourse);
  if (!course) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <div className="text-5xl mb-4">😕</div>
        <h2 className="text-xl font-bold mb-2" style={{ color: 'var(--foreground)' }}>课程未找到</h2>
        <Link to="/courses" className="no-underline" style={{ color: 'var(--primary)' }}>返回课程列表</Link>
      </div>
    );
  }

  const courseProgress = progress.find(p => p.courseId === course.id);
  const completed = courseProgress?.completedSentenceIds.length || 0;
  const total = course.sentences.length;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  const modes: { key: PracticeMode; title: string; icon: string; desc: string; color: string }[] = [
    { key: 'build', title: '连词成句', icon: '🧩', desc: '逐词输入，系统拼接', color: '#6366f1' },
    { key: 'translate', title: '中译英', icon: '🔄', desc: '看中文打英文', color: '#10b981' },
    { key: 'dictation', title: '听写模式', icon: '🎧', desc: '听发音写句子', color: '#f59e0b' },
  ];

  const handleResetProgress = () => {
    if (window.confirm('确定要重置该课程的学习进度吗？')) {
      setProgress(prev => prev.filter(p => p.courseId !== course.id));
    }
  };

  return (
    <div className="animate-fade-in">
      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-sm font-medium mb-6 bg-transparent border-0 cursor-pointer hover:opacity-70 transition-opacity"
        style={{ color: 'var(--muted)' }}
      >
        ← 返回
      </button>

      {/* Header */}
      <div className="rounded-2xl overflow-hidden border mb-8" style={{ background: 'var(--card)', borderColor: 'var(--card-border)' }}>
        <div className="h-40 flex items-center justify-center relative" style={{ background: `linear-gradient(135deg, ${course.color}30, ${course.color}10)` }}>
          <span className="text-7xl">{course.cover}</span>
          <div className="absolute top-4 right-4">
            <span className="px-3 py-1.5 rounded-full text-sm font-semibold text-white" style={{ background: course.color }}>
              {getDifficultyLabel(course.difficulty)}
            </span>
          </div>
        </div>
        <div className="p-6">
          <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--foreground)' }}>{course.title}</h1>
          <p className="text-sm opacity-50 mb-3" style={{ color: 'var(--muted)' }}>{course.titleEn}</p>
          <p className="text-sm opacity-70 mb-4 leading-relaxed" style={{ color: 'var(--muted)' }}>{course.description}</p>
          
          <div className="flex items-center gap-4 mb-4">
            <div className="text-center">
              <div className="text-lg font-bold" style={{ color: course.color }}>{completed}/{total}</div>
              <div className="text-xs opacity-50" style={{ color: 'var(--muted)' }}>已完成</div>
            </div>
            <div className="flex-1">
              <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: 'var(--muted-light)' }}>
                <div className="h-full rounded-full transition-all duration-500" style={{ width: `${percent}%`, background: course.color }} />
              </div>
            </div>
            <div className="text-lg font-bold" style={{ color: course.color }}>{percent}%</div>
          </div>

          <div className="flex items-center gap-3">
            {completed > 0 && (
              <button
                onClick={handleResetProgress}
                className="text-xs bg-transparent border-0 cursor-pointer opacity-50 hover:opacity-100 transition-opacity"
                style={{ color: 'var(--danger)' }}
              >
                重置进度
              </button>
            )}
            {isCustom && (
              <Link
                to={`/courses/edit/${course.id}`}
                className="text-xs no-underline opacity-50 hover:opacity-100 transition-opacity"
                style={{ color: 'var(--primary)' }}
              >
                编辑课程
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Practice Modes */}
      <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--foreground)' }}>选择学习模式</h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
        {modes.map(mode => (
          <Link
            key={mode.key}
            to={`/practice/${course.id}/${mode.key}`}
            className="rounded-2xl p-6 border no-underline transition-all duration-300 hover:scale-[1.03] hover:shadow-lg group text-center"
            style={{ background: 'var(--card)', borderColor: 'var(--card-border)' }}
          >
            <div className="text-4xl mb-3 group-hover:scale-110 transition-transform duration-300">{mode.icon}</div>
            <h3 className="font-bold text-base mb-1" style={{ color: 'var(--foreground)' }}>{mode.title}</h3>
            <p className="text-xs opacity-60" style={{ color: 'var(--muted)' }}>{mode.desc}</p>
            <div className="mt-3 w-full h-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{ background: mode.color }} />
          </Link>
        ))}
      </div>

      {/* Word Pass Mode */}
      <Link
        to={`/wordpass/${course.id}`}
        className="block rounded-2xl p-6 border no-underline transition-all duration-300 hover:scale-[1.02] hover:shadow-lg mb-8"
        style={{ background: 'linear-gradient(135deg, var(--primary)15, var(--primary)05)', borderColor: 'var(--primary)40' }}
      >
        <div className="flex items-center gap-4">
          <div className="text-5xl">🏆</div>
          <div className="flex-1">
            <h3 className="font-bold text-lg" style={{ color: 'var(--foreground)' }}>单词通关</h3>
            <p className="text-sm opacity-60" style={{ color: 'var(--muted)' }}>
              游戏化闯关 · 生命值挑战 · 星星评级 · 解锁下一关
            </p>
          </div>
          <svg className="w-6 h-6 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: 'var(--primary)' }}>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </Link>

      {/* Sentence List */}
      <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--foreground)' }}>句子列表</h2>
      <div className="space-y-2">
        {course.sentences.map((sentence, index) => {
          const isCompleted = courseProgress?.completedSentenceIds.includes(sentence.id);
          const bestScore = courseProgress?.bestScores[sentence.id];

          return (
            <div
              key={sentence.id}
              className="rounded-xl p-4 border flex items-center gap-4 transition-all duration-200 hover:scale-[1.01]"
              style={{ background: 'var(--card)', borderColor: isCompleted ? 'var(--success)' : 'var(--card-border)' }}
            >
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0" style={{
                background: isCompleted ? 'var(--success)' : 'var(--muted-light)',
                color: isCompleted ? '#fff' : 'var(--muted)',
              }}>
                {isCompleted ? '✓' : index + 1}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate" style={{ color: 'var(--foreground)' }}>{sentence.chinese}</div>
                <div className="text-xs opacity-50 truncate mt-0.5" style={{ color: 'var(--muted)' }}>{sentence.english}</div>
              </div>
              {bestScore !== undefined && (
                <div className="text-xs font-bold px-2 py-1 rounded-lg flex-shrink-0" style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
                  {bestScore}分
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
