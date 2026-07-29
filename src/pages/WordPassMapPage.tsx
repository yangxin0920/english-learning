import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Course, WordPassLevel, WordPassProgress } from '../types';
import { courses } from '../data/courses';
import {
  generateLevels,
  getAllLevelProgress,
  isLevelUnlocked,
} from '../utils/wordpass';

export default function WordPassMapPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [levels, setLevels] = useState<WordPassLevel[]>([]);
  const [progress, setProgress] = useState<Record<string, WordPassProgress>>({});

  useEffect(() => {
    if (!courseId) return;

    // Find course from built-in or custom courses
    let found = courses.find((c) => c.id === courseId);
    if (!found) {
      const customRaw = localStorage.getItem('custom_courses');
      if (customRaw) {
        try {
          const customCourses: Course[] = JSON.parse(customRaw);
          found = customCourses.find((c) => c.id === courseId);
        } catch {
          // ignore
        }
      }
    }

    if (found) {
      setCourse(found);
      const generatedLevels = generateLevels(found);
      setLevels(generatedLevels);
      setProgress(getAllLevelProgress(found.id));
    }
  }, [courseId]);

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">课程未找到</p>
      </div>
    );
  }

  const totalStars = Object.values(progress).reduce(
    (sum, p) => sum + p.stars,
    0
  );
  const maxStars = levels.length * 3;
  const completedCount = Object.values(progress).filter(
    (p) => p.completed
  ).length;

  return (
    <div className="min-h-screen pb-8">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary/10 to-primary/5 border-b border-border">
        <div className="max-w-2xl mx-auto px-4 py-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-4"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            返回
          </button>

          <div className="flex items-center gap-4">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl"
              style={{ backgroundColor: course.color + '20' }}
            >
              {course.cover}
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">{course.title}</h1>
              <p className="text-muted-foreground text-sm mt-1">
                {course.titleEn}
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="flex gap-6 mt-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-amber-500">
                {totalStars}
              </div>
              <div className="text-xs text-muted-foreground">总星星</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">
                {completedCount}/{levels.length}
              </div>
              <div className="text-xs text-muted-foreground">已通关</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-emerald-500">
                {maxStars > 0 ? Math.round((totalStars / maxStars) * 100) : 0}%
              </div>
              <div className="text-xs text-muted-foreground">完成度</div>
            </div>
          </div>
        </div>
      </div>

      {/* Level Map */}
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="space-y-4">
          {levels.map((level) => {
            const levelProgress = progress[level.id];
            const unlocked = isLevelUnlocked(level, progress);
            const isCompleted = levelProgress?.completed ?? false;
            const stars = levelProgress?.stars ?? 0;

            return (
              <button
                key={level.id}
                onClick={() => {
                  if (unlocked) {
                    navigate(`/wordpass/${courseId}/play/${level.id}`);
                  }
                }}
                disabled={!unlocked}
                className={`w-full p-4 rounded-2xl border-2 transition-all text-left ${
                  !unlocked
                    ? 'border-border/50 bg-muted/30 opacity-60 cursor-not-allowed'
                    : isCompleted
                      ? 'border-emerald-500/50 bg-emerald-500/5 hover:bg-emerald-500/10 hover:scale-[1.01]'
                      : 'border-primary/30 bg-primary/5 hover:bg-primary/10 hover:scale-[1.01]'
                }`}
              >
                <div className="flex items-center gap-4">
                  {/* Level Number / Lock Icon */}
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold ${
                      !unlocked
                        ? 'bg-muted text-muted-foreground'
                        : isCompleted
                          ? 'bg-emerald-500 text-white'
                          : 'bg-primary text-white'
                    }`}
                  >
                    {!unlocked ? (
                      <svg
                        className="w-6 h-6"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                        />
                      </svg>
                    ) : (
                      level.levelNumber
                    )}
                  </div>

                  {/* Level Info */}
                  <div className="flex-1">
                    <div className="font-semibold">{level.title}</div>
                    <div className="text-sm text-muted-foreground">
                      {level.sentences.length} 个句子
                    </div>
                  </div>

                  {/* Stars */}
                  <div className="flex gap-1">
                    {[1, 2, 3].map((star) => (
                      <svg
                        key={star}
                        className={`w-6 h-6 ${
                          star <= stars
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-muted-foreground/30'
                        }`}
                        viewBox="0 0 24 24"
                        fill={star <= stars ? 'currentColor' : 'none'}
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                        />
                      </svg>
                    ))}
                  </div>

                  {/* Arrow */}
                  {unlocked && (
                    <svg
                      className="w-5 h-5 text-muted-foreground"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  )}
                </div>

                {/* Progress bar for completed levels */}
                {isCompleted && levelProgress && (
                  <div className="mt-3 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all"
                      style={{
                        width: `${(levelProgress.bestScore / 100) * 100}%`,
                      }}
                    />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Connector lines between levels */}
        {levels.length > 1 && (
          <div className="relative -mt-[calc(100%-2rem)] pointer-events-none">
            {levels.slice(0, -1).map((_, index) => {
              const nextUnlocked = isLevelUnlocked(
                levels[index + 1],
                progress
              );
              return (
                <div
                  key={index}
                  className={`h-8 w-0.5 mx-auto ${
                    nextUnlocked ? 'bg-primary/30' : 'bg-muted'
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
