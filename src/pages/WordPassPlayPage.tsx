import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Course,
  WordPassLevel,
  WordPassSession,
  WordPassProgress,
  SentenceResult,
} from '../types';
import { courses } from '../data/courses';
import {
  generateLevels,
  saveLevelProgress,
  calculateStars,
} from '../utils/wordpass';
import { calculateRating, calculateScore } from '../utils/scoring';
import { speakSentence } from '../utils/speech';

type GameState = 'playing' | 'correct' | 'wrong' | 'gameover' | 'complete';

export default function WordPassPlayPage() {
  const { courseId, levelId } = useParams<{
    courseId: string;
    levelId: string;
  }>();
  const navigate = useNavigate();

  if (!courseId || !levelId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">参数缺失</p>
      </div>
    );
  }

  const [course, setCourse] = useState<Course | null>(null);
  const [level, setLevel] = useState<WordPassLevel | null>(null);
  const [session, setSession] = useState<WordPassSession | null>(null);
  const [gameState, setGameState] = useState<GameState>('playing');
  const [userInput, setUserInput] = useState('');
  const [feedback, setFeedback] = useState<string>('');
  const [showHint, setShowHint] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load course and level
  useEffect(() => {
    if (!courseId || !levelId) return;

    let found: Course | undefined = courses.find((c) => c.id === courseId);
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
      const levels = generateLevels(found);
      const foundLevel = levels.find((l) => l.id === levelId);
      if (foundLevel) {
        setLevel(foundLevel);
        setSession({
          levelId,
          currentIndex: 0,
          lives: 3,
          maxLives: 3,
          combo: 0,
          maxCombo: 0,
          score: 0,
          correctCount: 0,
          totalCount: 0,
          startTime: Date.now(),
          results: [],
        });
      }
    }
  }, [courseId, levelId]);

  const currentSentence = session && level?.sentences[session.currentIndex];

  const handleCheck = useCallback(() => {
    if (!session || !currentSentence || gameState !== 'playing') return;

    const input = userInput.trim().toLowerCase();
    const expected = currentSentence.english.toLowerCase();

    if (!input) return;

    const isCorrect = input === expected;
    const attempts = isCorrect ? 1 : 2; // simplified
    const timeSpent = 0; // could track this
    const score = isCorrect ? calculateScore(session.combo + 1, attempts, timeSpent) : 0;
    const rating = isCorrect ? calculateRating(100) : 'C';

    const result: SentenceResult = {
      sentenceId: currentSentence.id,
      correct: isCorrect,
      attempts,
      timeSpent,
      score,
      rating,
    };

    if (isCorrect) {
      setFeedback('correct');
      setGameState('correct');

      const newCombo = session.combo + 1;
      const newSession = {
        ...session,
        combo: newCombo,
        maxCombo: Math.max(session.maxCombo, newCombo),
        score: session.score + score,
        correctCount: session.correctCount + 1,
        totalCount: session.totalCount + 1,
        results: [...session.results, result],
      };

      setTimeout(() => {
        if (session.currentIndex + 1 >= level!.sentences.length) {
          // Level complete
          const stars = calculateStars(
            newSession.correctCount,
            newSession.totalCount,
            newSession.lives,
            newSession.maxLives
          );
          const progress: WordPassProgress = {
            levelId: session.levelId,
            stars,
            bestScore: Math.min(100, newSession.score),
            completed: true,
            completedAt: new Date().toISOString(),
            attempts: 1,
          };
          saveLevelProgress(courseId!, session.levelId, progress);
          setSession(newSession);
          setGameState('complete');
        } else {
          setSession({
            ...newSession,
            currentIndex: session.currentIndex + 1,
          });
          setUserInput('');
          setFeedback('');
          setGameState('playing');
          inputRef.current?.focus();
        }
      }, 800);
    } else {
      setFeedback('wrong');
      setGameState('wrong');

      const newLives = session.lives - 1;
      const newSession = {
        ...session,
        lives: newLives,
        combo: 0,
        totalCount: session.totalCount + 1,
        results: [...session.results, result],
      };

      setTimeout(() => {
        if (newLives <= 0) {
          setSession(newSession);
          setGameState('gameover');
        } else {
          setSession(newSession);
          setUserInput('');
          setFeedback('');
          setGameState('playing');
          inputRef.current?.focus();
        }
      }, 1000);
    }
  }, [session, currentSentence, userInput, gameState, courseId, level]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && gameState === 'playing') {
      handleCheck();
    }
  };

  if (!course || !level || !session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">加载中...</p>
      </div>
    );
  }

  // Game Over Screen
  if (gameState === 'gameover') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center space-y-6 max-w-sm">
          <div className="text-6xl">💔</div>
          <h2 className="text-2xl font-bold">生命值耗尽</h2>
          <p className="text-muted-foreground">
            完成了 {session.correctCount}/{level.sentences.length} 个句子
          </p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => navigate(`/wordpass/${courseId}`)}
              className="px-6 py-3 rounded-xl border border-border hover:bg-muted transition-colors"
            >
              返回地图
            </button>
            <button
              onClick={() => {
                setSession({
                  levelId,
                  currentIndex: 0,
                  lives: 3,
                  maxLives: 3,
                  combo: 0,
                  maxCombo: 0,
                  score: 0,
                  correctCount: 0,
                  totalCount: 0,
                  startTime: Date.now(),
                  results: [],
                });
                setUserInput('');
                setFeedback('');
                setGameState('playing');
              }}
              className="px-6 py-3 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
            >
              重新挑战
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Complete Screen
  if (gameState === 'complete') {
    const stars = calculateStars(
      session.correctCount,
      session.totalCount,
      session.lives,
      session.maxLives
    );

    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center space-y-6 max-w-sm">
          <div className="text-6xl">🎉</div>
          <h2 className="text-2xl font-bold">通关成功！</h2>

          {/* Stars */}
          <div className="flex justify-center gap-2">
            {[1, 2, 3].map((star) => (
              <svg
                key={star}
                className={`w-12 h-12 transition-all duration-500 ${
                  star <= stars
                    ? 'text-amber-400 fill-amber-400 scale-110'
                    : 'text-muted-foreground/30'
                }`}
                style={{ transitionDelay: `${star * 200}ms` }}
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

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-lg font-bold text-emerald-500">
                {session.correctCount}/{session.totalCount}
              </div>
              <div className="text-xs text-muted-foreground">正确率</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-lg font-bold text-amber-500">
                {session.maxCombo}
              </div>
              <div className="text-xs text-muted-foreground">最高连击</div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50">
              <div className="text-lg font-bold text-primary">
                {session.score}
              </div>
              <div className="text-xs text-muted-foreground">得分</div>
            </div>
          </div>

          <div className="flex gap-3 justify-center">
            <button
              onClick={() => navigate(`/wordpass/${courseId}`)}
              className="px-6 py-3 rounded-xl border border-border hover:bg-muted transition-colors"
            >
              返回地图
            </button>
            <button
              onClick={() => {
                setSession({
                  levelId,
                  currentIndex: 0,
                  lives: 3,
                  maxLives: 3,
                  combo: 0,
                  maxCombo: 0,
                  score: 0,
                  correctCount: 0,
                  totalCount: 0,
                  startTime: Date.now(),
                  results: [],
                });
                setUserInput('');
                setFeedback('');
                setGameState('playing');
              }}
              className="px-6 py-3 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
            >
              再玩一次
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-8">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-xl border-b border-border">
        <div className="max-w-2xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate(`/wordpass/${courseId}`)}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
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
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>

            {/* Lives */}
            <div className="flex gap-1">
              {Array.from({ length: session.maxLives }).map((_, i) => (
                <svg
                  key={i}
                  className={`w-6 h-6 transition-all ${
                    i < session.lives
                      ? 'text-red-500 fill-red-500'
                      : 'text-muted-foreground/30'
                  }`}
                  viewBox="0 0 24 24"
                  fill={i < session.lives ? 'currentColor' : 'none'}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                  />
                </svg>
              ))}
            </div>

            {/* Combo */}
            {session.combo >= 3 && (
              <div className="text-amber-500 font-bold text-sm animate-bounce">
                {session.combo} 连击!
              </div>
            )}
          </div>

          {/* Progress */}
          <div className="mt-3 h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-300"
              style={{
                width: `${((session.currentIndex + 1) / level.sentences.length) * 100}%`,
              }}
            />
          </div>
          <div className="text-xs text-muted-foreground mt-1 text-center">
            {session.currentIndex + 1} / {level.sentences.length}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-2xl mx-auto px-4 py-8">
        {currentSentence && (
          <div className="space-y-6">
            {/* Chinese sentence */}
            <div className="text-center">
              <p className="text-2xl font-medium">{currentSentence.chinese}</p>
            </div>

            {/* Feedback */}
            {feedback && (
              <div
                className={`text-center py-3 rounded-xl font-semibold text-lg animate-[bounceIn_0.5s_ease-out] ${
                  feedback === 'correct'
                    ? 'bg-emerald-500/10 text-emerald-500'
                    : 'bg-red-500/10 text-red-500'
                }`}
              >
                {feedback === 'correct' ? (
                  <span>
                    {session.combo >= 10
                      ? '🔥 LEGENDARY!'
                      : session.combo >= 7
                        ? '⚡ UNSTOPPABLE!'
                        : session.combo >= 5
                          ? '🌟 AMAZING!'
                          : session.combo >= 3
                            ? '✨ GREAT!'
                            : '✓ PERFECT!'}
                  </span>
                ) : (
                  <span>再试一次 </span>
                )}
              </div>
            )}

            {/* Input */}
            <div className="space-y-3">
              <input
                ref={inputRef}
                type="text"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="输入英文句子..."
                disabled={gameState !== 'playing'}
                className={`w-full px-4 py-4 rounded-2xl border-2 text-lg bg-background text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 transition-all ${
                  feedback === 'correct'
                    ? 'border-emerald-500 focus:ring-emerald-500/50'
                    : feedback === 'wrong'
                      ? 'border-red-500 focus:ring-red-500/50 animate-[shake_0.5s_ease-in-out]'
                      : 'border-border focus:ring-primary/50 focus:border-primary'
                }`}
                autoFocus
              />

              <div className="flex gap-3">
                <button
                  onClick={() => speakSentence(currentSentence.english)}
                  className="px-4 py-3 rounded-xl border border-border hover:bg-muted transition-colors flex items-center gap-2"
                  title="播放发音"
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
                      d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
                    />
                  </svg>
                  发音
                </button>

                <button
                  onClick={() => setShowHint(!showHint)}
                  className="px-4 py-3 rounded-xl border border-border hover:bg-muted transition-colors flex items-center gap-2"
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
                      d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                    />
                  </svg>
                  提示
                </button>

                <button
                  onClick={handleCheck}
                  disabled={gameState !== 'playing' || !userInput.trim()}
                  className="flex-1 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  检查
                </button>
              </div>
            </div>

            {/* Hint */}
            {showHint && currentSentence && (
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30">
                <p className="text-sm text-amber-600 dark:text-amber-400">
                  提示：{currentSentence.words.slice(0, Math.ceil(currentSentence.words.length / 2)).join(' ')}...
                </p>
              </div>
            )}

            {/* Score display */}
            <div className="flex justify-center gap-6 text-sm text-muted-foreground">
              <span>得分: {session.score}</span>
              <span>连击: {session.combo}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
