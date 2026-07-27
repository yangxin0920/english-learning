import { Link } from 'react-router-dom';
import { courses, getDifficultyLabel } from '../data/courses';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { CourseProgress } from '../types';
import { useState } from 'react';

type FilterCategory = 'all' | '口语' | '旅行' | '词汇' | '商务' | '生活';

export function CourseListPage() {
  const [progress] = useLocalStorage<CourseProgress[]>('course-progress', []);
  const [filter, setFilter] = useState<FilterCategory>('all');

  const categories: { key: FilterCategory; label: string; icon: string }[] = [
    { key: 'all', label: '全部', icon: '📋' },
    { key: '口语', label: '口语', icon: '💬' },
    { key: '旅行', label: '旅行', icon: '✈️' },
    { key: '词汇', label: '词汇', icon: '📚' },
    { key: '商务', label: '商务', icon: '💼' },
    { key: '生活', label: '生活', icon: '🍕' },
  ];

  const filtered = filter === 'all' ? courses : courses.filter(c => c.category === filter);

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--foreground)' }}>课程中心</h1>
        <p className="opacity-60" style={{ color: 'var(--muted)' }}>选择适合你的课程，开始英语学习之旅</p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2 mb-8">
        {categories.map(cat => (
          <button
            key={cat.key}
            onClick={() => setFilter(cat.key)}
            className="px-4 py-2 rounded-xl text-sm font-medium border-0 cursor-pointer transition-all duration-200 hover:scale-105 flex items-center gap-1.5"
            style={{
              background: filter === cat.key ? 'var(--primary)' : 'var(--card)',
              color: filter === cat.key ? '#fff' : 'var(--foreground)',
              border: `1px solid ${filter === cat.key ? 'var(--primary)' : 'var(--card-border)'}`,
            }}
          >
            <span>{cat.icon}</span>
            <span>{cat.label}</span>
          </button>
        ))}
      </div>

      {/* Course Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map(course => {
          const courseProgress = progress.find(p => p.courseId === course.id);
          const completed = courseProgress?.completedSentenceIds.length || 0;
          const total = course.sentences.length;
          const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

          return (
            <Link
              key={course.id}
              to={`/course/${course.id}`}
              className="rounded-2xl border overflow-hidden no-underline transition-all duration-300 hover:scale-[1.02] hover:shadow-xl group"
              style={{ background: 'var(--card)', borderColor: 'var(--card-border)' }}
            >
              {/* Cover */}
              <div className="h-32 flex items-center justify-center relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${course.color}40, ${course.color}10)` }}>
                <span className="text-5xl group-hover:scale-125 transition-transform duration-500">{course.cover}</span>
                <div className="absolute top-3 right-3">
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold text-white" style={{ background: course.color }}>
                    {getDifficultyLabel(course.difficulty)}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-5">
                <h3 className="font-bold text-lg mb-1" style={{ color: 'var(--foreground)' }}>{course.title}</h3>
                <p className="text-xs opacity-50 mb-2" style={{ color: 'var(--muted)' }}>{course.titleEn}</p>
                <p className="text-sm opacity-60 mb-4 line-clamp-2 leading-relaxed" style={{ color: 'var(--muted)' }}>{course.description}</p>
                
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs opacity-50" style={{ color: 'var(--muted)' }}>{total} 个句子</span>
                  <span className="text-xs font-medium" style={{ color: course.color }}>{percent}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--muted-light)' }}>
                  <div 
                    className="h-full rounded-full transition-all duration-500" 
                    style={{ width: `${percent}%`, background: course.color }}
                  />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
