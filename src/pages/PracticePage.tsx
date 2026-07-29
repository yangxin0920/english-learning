import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getCourseById } from '../data/courses';
import type { Course } from '../types';

function getCustomCourseById(id: string): Course | undefined {
  try {
    const raw = localStorage.getItem('customCourses');
    const customs: Course[] = raw ? JSON.parse(raw) : [];
    return customs.find(c => c.id === id);
  } catch {
    return undefined;
  }
}
import { useLocalStorage } from '../hooks/useLocalStorage';
import { calculateRating, calculateScore, getComboLabel, getRatingColor } from '../utils/scoring';
import { speakSentence, playCorrectSound, playWrongSound, playComboSound, recognizeSpeech } from '../utils/speech';
import { checkAchievements } from '../data/achievements';
import { calculateXPGain, getLevelInfo } from '../utils/levels';
import { generateDailyChallenge, updateChallengeProgress, getTodayStr } from '../utils/challenges';
import type { PracticeMode, Sentence, UserStats, CourseProgress, DayStats, Rating, WrongSentence, DailyChallenge } from '../types';

function getDefaultStats(): UserStats {
  return { totalPoints: 0, totalSentences: 0, totalCombo: 0, maxCombo: 0, studyDays: {}, streak: 0, lastStudyDate: '' };
}

export function PracticePage() {
  const { courseId, mode } = useParams<{ courseId: string; mode: PracticeMode }>();
  const navigate = useNavigate();

  // Wrongbook mode support
  const isWrongbookMode = courseId === 'wrongbook';
  const [wrongBookSentences, setWrongBookSentences] = useState<Sentence[]>([]);
  const [wrongBook, setWrongBook] = useLocalStorage<WrongSentence[]>('wrongBook', []);

  useEffect(() => {
    if (isWrongbookMode) {
      const unmastered = wrongBook.filter(w => !w.mastered);
      setWrongBookSentences(unmastered.map(w => ({
        id: w.sentenceId,
        chinese: w.chinese,
        english: w.english,
        words: w.words,
      })));
    }
  }, [isWrongbookMode, wrongBook]);

  const course = isWrongbookMode ? null : (getCourseById(courseId || '') || getCustomCourseById(courseId || ''));
  const sentences = isWrongbookMode ? wrongBookSentences : (course?.sentences || []);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [score, setScore] = useState(0);
  const [results, setResults] = useState<Array<{ sentenceId: string; correct: boolean; score: number; rating: Rating }>>([]);
  const [showResult, setShowResult] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [startTime] = useState(Date.now());
  const [newAchievements, setNewAchievements] = useState<string[]>([]);
  const [xpGained, setXpGained] = useState(0);
  const [challengeReward, setChallengeReward] = useState(0);

  const [, setStats] = useLocalStorage<UserStats>('user-stats', getDefaultStats());
  const [, setProgress] = useLocalStorage<CourseProgress[]>('course-progress', []);
  const [unlockedAchievements, setUnlockedAchievements] = useLocalStorage<string[]>('unlockedAchievements', []);
  const [sssCount, setSssCount] = useLocalStorage<number>('sssCount', 0);
  const [dailyChallenge, setDailyChallenge] = useLocalStorage<DailyChallenge | null>('dailyChallenge', generateDailyChallenge(getTodayStr()));

  if (!isWrongbookMode && !course) {
    return (
      <div className="text-center py-20">
        <div className="text-5xl mb-4">😕</div>
        <h2 className="text-xl font-bold mb-2" style={{ color: 'var(--foreground)' }}>课程未找到</h2>
        <button onClick={() => navigate('/courses')} className="bg-transparent border-0 cursor-pointer" style={{ color: 'var(--primary)' }}>返回课程列表</button>
      </div>
    );
  }

  if (isWrongbookMode && wrongBookSentences.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="text-5xl mb-4">🎉</div>
        <h2 className="text-xl font-bold mb-2" style={{ color: 'var(--foreground)' }}>错题本为空</h2>
        <p className="opacity-60 mb-4" style={{ color: 'var(--muted)' }}>太棒了！继续保持！</p>
        <button onClick={() => navigate('/achievements')} className="bg-transparent border-0 cursor-pointer" style={{ color: 'var(--primary)' }}>返回学习中心</button>
      </div>
    );
  }

  const currentSentence = sentences[currentIndex];
  const totalSentences = sentences.length;

  const handleSentenceComplete = useCallback((correct: boolean, attempts: number) => {
    if (!currentSentence) return;

    const timeSpent = (Date.now() - startTime) / 1000;
    const newCombo = correct ? combo + 1 : 0;
    const sentenceScore = correct ? calculateScore(combo, attempts, timeSpent) : 0;
    const rating = calculateRating(correct ? Math.max(50, 100 - (attempts - 1) * 20) : 0);

    setCombo(newCombo);
    if (newCombo > maxCombo) setMaxCombo(newCombo);
    setScore(prev => prev + sentenceScore);

    if (correct) {
      playCorrectSound();
      if (newCombo >= 3) playComboSound(newCombo);
    } else {
      playWrongSound();
    }

    // Track wrong answers
    if (!correct) {
      setWrongBook(prev => {
        const existing = prev.find(w => w.sentenceId === currentSentence.id);
        if (existing) {
          return prev.map(w => w.sentenceId === currentSentence.id ? {
            ...w,
            wrongCount: w.wrongCount + 1,
            lastWrongDate: new Date().toISOString(),
          } : w);
        }
        return [...prev, {
          sentenceId: currentSentence.id,
          courseId: course?.id || 'wrongbook',
          chinese: currentSentence.chinese,
          english: currentSentence.english,
          words: currentSentence.words,
          wrongCount: 1,
          lastWrongDate: new Date().toISOString(),
          correctCount: 0,
          mastered: false,
        }];
      });
    } else {
      // Update correct count for mastery
      setWrongBook(prev => {
        const existing = prev.find(w => w.sentenceId === currentSentence.id);
        if (existing) {
          const newCorrectCount = existing.correctCount + 1;
          return prev.map(w => w.sentenceId === currentSentence.id ? {
            ...w,
            correctCount: newCorrectCount,
            mastered: newCorrectCount >= 3,
          } : w);
        }
        return prev;
      });
    }

    // Update daily challenge progress
    if (dailyChallenge && !dailyChallenge.completed) {
      setDailyChallenge(prev => {
        if (!prev || prev.completed) return prev;
        let updated = prev;
        if (prev.type === 'score') {
          updated = updateChallengeProgress(prev, { type: 'score', value: sentenceScore });
        } else if (prev.type === 'combo') {
          updated = updateChallengeProgress(prev, { type: 'combo', value: newCombo });
        } else if (prev.type === 'sentences') {
          updated = updateChallengeProgress(prev, { type: 'sentences', value: 1 });
        } else if (prev.type === 'mode' && mode === prev.mode) {
          updated = updateChallengeProgress(prev, { type: 'mode', value: 1, mode });
        }
        if (updated.completed && !prev.completed) {
          setChallengeReward(prev.reward);
        }
        return updated;
      });
    }

    setResults(prev => [...prev, { sentenceId: currentSentence.id, correct, score: sentenceScore, rating }]);

    setTimeout(() => {
      if (currentIndex + 1 >= totalSentences) {
        setIsFinished(true);
        setShowResult(true);
      } else {
        setCurrentIndex(prev => prev + 1);
        setShowResult(false);
      }
    }, correct ? 1200 : 2000);
  }, [combo, maxCombo, currentIndex, totalSentences, currentSentence, startTime, course, mode, dailyChallenge]);

  // Save progress when finished
  useEffect(() => {
    if (!isFinished || (!course && !isWrongbookMode)) return;

    const today = getTodayStr();
    const completedIds = results.filter(r => r.correct).map(r => r.sentenceId);
    const elapsedMinutes = Math.round((Date.now() - startTime) / 60000);
    const sssResults = results.filter(r => r.rating === 'SSS');
    const isPerfectSession = results.length >= 5 && sssResults.length === results.length;

    // Update course progress
    if (course) {
      setProgress(prev => {
        const existing = prev.find(p => p.courseId === course.id);
        if (existing) {
          return prev.map(p => p.courseId === course.id ? {
            ...p,
            completedSentenceIds: [...new Set([...p.completedSentenceIds, ...completedIds])],
            bestScores: { ...p.bestScores },
            lastPracticeDate: today,
          } : p);
        }
        return [...prev, { courseId: course.id, completedSentenceIds: completedIds, bestScores: {}, lastPracticeDate: today }];
      });
    }

    // Calculate total XP gained
    let totalXP = 0;
    results.forEach(r => {
      if (r.correct) {
        totalXP += calculateXPGain(r.score, 0, r.rating);
      }
    });
    // Challenge reward XP
    if (challengeReward > 0) {
      totalXP += Math.round(challengeReward / 5);
    }
    setXpGained(totalXP);

    // Update user stats
    setStats(prev => {
      const dayStats: DayStats = prev.studyDays[today] || { date: today, sentencesCompleted: 0, timeSpent: 0, maxCombo: 0, points: 0 };
      const newStreak = prev.lastStudyDate === today ? prev.streak : 
        prev.lastStudyDate === new Date(Date.now() - 86400000).toISOString().split('T')[0] ? prev.streak + 1 : 1;

      const newTotalPoints = prev.totalPoints + score + challengeReward;
      const newTotalSentences = prev.totalSentences + completedIds.length;
      const newMaxCombo = Math.max(prev.maxCombo, maxCombo);

      // Check achievements
      const newUnlocked = checkAchievements(
        {
          totalSentences: newTotalSentences,
          maxCombo: newMaxCombo,
          streak: newStreak,
          totalPoints: newTotalPoints,
          sssCount: sssCount + sssResults.length,
          perfectSession: isPerfectSession,
        },
        unlockedAchievements
      );

      if (newUnlocked.length > 0) {
        const newIds = [...unlockedAchievements, ...newUnlocked.map(a => a.id)];
        setUnlockedAchievements(newIds);
        setNewAchievements(newUnlocked.map(a => `${a.icon} ${a.title}`));
        // Achievement bonus points
        const bonusPoints = newUnlocked.reduce((sum, a) => sum + a.points, 0);
        setScore(prev => prev + bonusPoints);
      }

      // Update SSS count
      if (sssResults.length > 0) {
        setSssCount(prev => prev + sssResults.length);
      }

      return {
        totalPoints: newTotalPoints,
        totalSentences: newTotalSentences,
        totalCombo: prev.totalCombo + maxCombo,
        maxCombo: newMaxCombo,
        streak: newStreak,
        lastStudyDate: today,
        studyDays: {
          ...prev.studyDays,
          [today]: {
            ...dayStats,
            sentencesCompleted: dayStats.sentencesCompleted + completedIds.length,
            timeSpent: dayStats.timeSpent + elapsedMinutes,
            maxCombo: Math.max(dayStats.maxCombo, maxCombo),
            points: dayStats.points + score + challengeReward,
          },
        },
      };
    });
  }, [isFinished]);

  if (isFinished && showResult) {
    const correctCount = results.filter(r => r.correct).length;
    const overallRating = calculateRating(Math.round((correctCount / totalSentences) * 100));
    const levelInfo = getLevelInfo(score);

    return (
      <div className="max-w-lg mx-auto py-8 animate-scale-in">
        <div className="rounded-2xl p-8 border text-center" style={{ background: 'var(--card)', borderColor: 'var(--card-border)' }}>
          <div className="text-6xl mb-4 animate-bounce-in">🏆</div>
          <h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--foreground)' }}>练习完成！</h2>
          <p className="text-sm opacity-60 mb-6" style={{ color: 'var(--muted)' }}>{isWrongbookMode ? '错题复习' : course?.title}</p>

          {/* Rating */}
          <div className="mb-6">
            <div className="text-5xl font-extrabold animate-bounce-in" style={{ color: getRatingColor(overallRating) }}>
              {overallRating}
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="rounded-xl p-3" style={{ background: 'var(--muted-light)' }}>
              <div className="text-xl font-bold" style={{ color: 'var(--primary)' }}>{score}</div>
              <div className="text-xs opacity-60" style={{ color: 'var(--muted)' }}>总积分</div>
            </div>
            <div className="rounded-xl p-3" style={{ background: 'var(--muted-light)' }}>
              <div className="text-xl font-bold" style={{ color: 'var(--success)' }}>{correctCount}/{totalSentences}</div>
              <div className="text-xs opacity-60" style={{ color: 'var(--muted)' }}>正确率</div>
            </div>
            <div className="rounded-xl p-3" style={{ background: 'var(--muted-light)' }}>
              <div className="text-xl font-bold" style={{ color: 'var(--warning)' }}>{maxCombo}</div>
              <div className="text-xs opacity-60" style={{ color: 'var(--muted)' }}>最高连击</div>
            </div>
            <div className="rounded-xl p-3" style={{ background: 'var(--muted-light)' }}>
              <div className="text-xl font-bold" style={{ color: 'var(--accent)' }}>+{xpGained} XP</div>
              <div className="text-xs opacity-60" style={{ color: 'var(--muted)' }}>经验值</div>
            </div>
          </div>

          {/* Level Progress */}
          <div className="rounded-xl p-3 mb-4" style={{ background: 'var(--muted-light)' }}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-medium" style={{ color: 'var(--foreground)' }}>
                {levelInfo.icon} Lv.{levelInfo.level} {levelInfo.title}
              </span>
            </div>
          </div>

          {/* New Achievements */}
          {newAchievements.length > 0 && (
            <div className="rounded-xl p-4 mb-4 border-2" style={{ borderColor: 'var(--warning)', background: 'rgba(245, 158, 11, 0.05)' }}>
              <div className="text-sm font-bold mb-2" style={{ color: 'var(--warning)' }}>🎉 新成就解锁！</div>
              {newAchievements.map((ach, i) => (
                <div key={i} className="text-sm font-medium animate-bounce-in" style={{ color: 'var(--foreground)' }}>
                  {ach}
                </div>
              ))}
            </div>
          )}

          {/* Challenge Completed */}
          {challengeReward > 0 && (
            <div className="rounded-xl p-3 mb-4" style={{ background: 'rgba(16, 185, 129, 0.05)', border: '1px solid var(--success)' }}>
              <div className="text-sm font-bold" style={{ color: 'var(--success)' }}>🎯 每日挑战完成！+{challengeReward} 积分</div>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={() => navigate(isWrongbookMode ? '/achievements' : `/course/${course?.id}`)}
              className="flex-1 py-3 rounded-xl font-semibold border-0 cursor-pointer transition-all hover:scale-105"
              style={{ background: 'var(--muted-light)', color: 'var(--foreground)' }}
            >
              {isWrongbookMode ? '返回' : '返回课程'}
            </button>
            <button
              onClick={() => {
                setCurrentIndex(0);
                setCombo(0);
                setMaxCombo(0);
                setScore(0);
                setResults([]);
                setIsFinished(false);
                setShowResult(false);
                setNewAchievements([]);
                setXpGained(0);
                setChallengeReward(0);
              }}
              className="flex-1 py-3 rounded-xl font-semibold text-white border-0 cursor-pointer transition-all hover:scale-105"
              style={{ background: 'var(--primary)' }}
            >
              再来一次
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-4 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button onClick={() => navigate(-1)} className="bg-transparent border-0 cursor-pointer text-sm flex items-center gap-1 hover:opacity-70" style={{ color: 'var(--muted)' }}>
          ← 退出
        </button>
        <div className="flex items-center gap-3">
          {/* Combo */}
          {combo >= 3 && (
            <div className="animate-bounce-in flex items-center gap-1 px-3 py-1 rounded-full" style={{ background: 'var(--warning-light)', color: 'var(--warning)' }}>
              <span className="font-bold text-sm">🔥 {combo}</span>
            </div>
          )}
          <div className="text-sm font-medium px-3 py-1 rounded-full" style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
            {currentIndex + 1} / {totalSentences}
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 rounded-full mb-8 overflow-hidden" style={{ background: 'var(--muted-light)' }}>
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${((currentIndex) / totalSentences) * 100}%`, background: 'var(--primary)' }} />
      </div>

      {/* Practice Area */}
      {currentSentence && (
        <PracticeModeComponent
          key={currentSentence.id}
          sentence={currentSentence}
          mode={mode as PracticeMode}
          combo={combo}
          onComplete={handleSentenceComplete}
        />
      )}
    </div>
  );
}

interface PracticeModeProps {
  sentence: Sentence;
  mode: PracticeMode;
  combo: number;
  onComplete: (correct: boolean, attempts: number) => void;
}

function PracticeModeComponent({ sentence, mode, combo, onComplete }: PracticeModeProps) {
  switch (mode) {
    case 'build':
      return <BuildMode sentence={sentence} combo={combo} onComplete={onComplete} />;
    case 'translate':
      return <TranslateMode sentence={sentence} combo={combo} onComplete={onComplete} />;
    case 'dictation':
      return <DictationMode sentence={sentence} combo={combo} onComplete={onComplete} />;
    default:
      return <BuildMode sentence={sentence} combo={combo} onComplete={onComplete} />;
  }
}

// ========== Build Mode: 连词成句 ==========
function BuildMode({ sentence, combo, onComplete }: { sentence: Sentence; combo: number; onComplete: (correct: boolean, attempts: number) => void }) {
  const [builtWords, setBuiltWords] = useState<string[]>([]);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [input, setInput] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [isComplete, setIsComplete] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const comboLabel = getComboLabel(combo);

  const targetWord = sentence.words[currentWordIndex];

  const handleVoiceInput = async () => {
    setIsRecording(true);
    const text = await recognizeSpeech();
    setIsRecording(false);
    if (text) {
      // Take the first word from recognized speech
      const firstWord = text.trim().split(/\s+/)[0] || '';
      setInput(firstWord);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetWord || isComplete) return;

    const userWord = input.trim();
    if (!userWord) return;

    if (userWord.toLowerCase() === targetWord.toLowerCase()) {
      setFeedback('correct');
      setBuiltWords(prev => [...prev, targetWord]);
      setInput('');
      setAttempts(prev => prev + 1);

      if (currentWordIndex + 1 >= sentence.words.length) {
        setIsComplete(true);
        setTimeout(() => onComplete(true, attempts + 1), 800);
      } else {
        setCurrentWordIndex(prev => prev + 1);
        setTimeout(() => setFeedback(null), 400);
      }
    } else {
      setFeedback('wrong');
      setAttempts(prev => prev + 1);
      setTimeout(() => setFeedback(null), 600);
    }
  };

  const handleSkip = () => {
    if (!targetWord) return;
    setBuiltWords(prev => [...prev, targetWord]);
    setInput('');
    if (currentWordIndex + 1 >= sentence.words.length) {
      setIsComplete(true);
      setTimeout(() => onComplete(false, attempts + 1), 500);
    } else {
      setCurrentWordIndex(prev => prev + 1);
    }
  };

  return (
    <div className="animate-fade-in">
      {/* Combo Effect */}
      {comboLabel && (
        <div className="text-center mb-4 animate-bounce-in">
          <span className="text-2xl font-extrabold" style={{ color: comboLabel.color }}>{comboLabel.text}</span>
        </div>
      )}

      {/* Chinese Prompt */}
      <div className="text-center mb-8">
        <div className="text-sm opacity-50 mb-2" style={{ color: 'var(--muted)' }}>请将以下中文翻译成英文</div>
        <div className="text-2xl font-bold" style={{ color: 'var(--foreground)' }}>{sentence.chinese}</div>
      </div>

      {/* Built Sentence */}
      <div className="rounded-2xl p-6 mb-6 min-h-[80px] flex flex-wrap items-center gap-2 border" style={{ background: 'var(--card)', borderColor: feedback === 'correct' ? 'var(--success)' : feedback === 'wrong' ? 'var(--danger)' : 'var(--card-border)' }}>
        {builtWords.map((word, i) => (
          <span key={i} className="px-3 py-1.5 rounded-lg text-base font-medium animate-scale-in" style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
            {word}
          </span>
        ))}
        {targetWord && !isComplete && (
          <span className="px-3 py-1.5 rounded-lg text-base font-medium border-2 border-dashed animate-pulse-custom" style={{ borderColor: 'var(--primary)', color: 'var(--primary)', opacity: 0.5 }}>
            {targetWord}
          </span>
        )}
        {isComplete && (
          <span className="text-lg font-bold animate-bounce-in" style={{ color: 'var(--success)' }}>✓</span>
        )}
      </div>

      {/* Input */}
      {!isComplete && (
        <form onSubmit={handleSubmit} className="flex gap-2 mb-4">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder={`输入第 ${currentWordIndex + 1} 个单词...`}
            autoFocus
            className={`flex-1 px-4 py-3 rounded-xl border text-base outline-none transition-all duration-200 ${feedback === 'wrong' ? 'animate-shake' : ''}`}
            style={{
              background: 'var(--card)',
              borderColor: feedback === 'wrong' ? 'var(--danger)' : feedback === 'correct' ? 'var(--success)' : 'var(--card-border)',
              color: 'var(--foreground)',
            }}
          />
          <button
            type="button"
            onClick={handleVoiceInput}
            disabled={isRecording}
            className={`px-3 py-3 rounded-xl border-0 cursor-pointer transition-all hover:scale-105 text-lg ${isRecording ? 'animate-pulse-custom' : ''}`}
            style={{
              background: isRecording ? 'var(--danger-light)' : 'var(--muted-light)',
              color: isRecording ? 'var(--danger)' : 'var(--foreground)',
            }}
            title="语音输入"
          >
            {isRecording ? '🔴' : '🎤'}
          </button>
          <button
            type="submit"
            className="px-6 py-3 rounded-xl font-semibold text-white border-0 cursor-pointer transition-all hover:scale-105"
            style={{ background: 'var(--primary)' }}
          >
            确认
          </button>
        </form>
      )}

      {/* Hint & Skip */}
      {!isComplete && (
        <div className="flex justify-between items-center">
          <button
            onClick={() => { if (inputRef.current) inputRef.current.focus(); }}
            className="text-xs bg-transparent border-0 cursor-pointer opacity-50 hover:opacity-100"
            style={{ color: 'var(--muted)' }}
          >
            提示: 第 {currentWordIndex + 1}/{sentence.words.length} 个词
          </button>
          <button
            onClick={handleSkip}
            className="text-xs bg-transparent border-0 cursor-pointer opacity-50 hover:opacity-100"
            style={{ color: 'var(--muted)' }}
          >
            跳过 →
          </button>
        </div>
      )}
    </div>
  );
}

// ========== Translate Mode: 中译英 ==========
function TranslateMode({ sentence, combo, onComplete }: { sentence: Sentence; combo: number; onComplete: (correct: boolean, attempts: number) => void }) {
  const [input, setInput] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const comboLabel = getComboLabel(combo);

  const normalizeStr = (s: string) => s.toLowerCase().replace(/[.,!?;:'"]/g, '').replace(/\s+/g, ' ').trim();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const userInput = normalizeStr(input);
    const target = normalizeStr(sentence.english);

    if (!userInput) return;

    if (userInput === target) {
      setFeedback('correct');
      setTimeout(() => onComplete(true, attempts + 1), 800);
    } else {
      setFeedback('wrong');
      setAttempts(prev => prev + 1);
      if (attempts >= 2) setShowAnswer(true);
      setTimeout(() => setFeedback(null), 600);
    }
  };

  const handleVoiceInput = async () => {
    setIsRecording(true);
    const text = await recognizeSpeech();
    setIsRecording(false);
    if (text) {
      setInput(text);
    }
  };

  return (
    <div className="animate-fade-in">
      {comboLabel && (
        <div className="text-center mb-4 animate-bounce-in">
          <span className="text-2xl font-extrabold" style={{ color: comboLabel.color }}>{comboLabel.text}</span>
        </div>
      )}

      {/* Chinese Prompt */}
      <div className="text-center mb-8">
        <div className="text-sm opacity-50 mb-2" style={{ color: 'var(--muted)' }}>请将以下中文翻译成英文</div>
        <div className="text-2xl font-bold mb-4" style={{ color: 'var(--foreground)' }}>{sentence.chinese}</div>
        <button
          onClick={() => speakSentence(sentence.english)}
          className="px-4 py-2 rounded-xl text-sm border-0 cursor-pointer transition-all hover:scale-105"
          style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}
        >
          🔊 听发音
        </button>
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="mb-4">
        <textarea
          ref={inputRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="输入完整的英文句子，或点击麦克风语音输入..."
          autoFocus
          rows={3}
          className={`w-full px-4 py-3 rounded-xl border text-base outline-none transition-all duration-200 resize-none ${feedback === 'wrong' ? 'animate-shake' : ''}`}
          style={{
            background: 'var(--card)',
            borderColor: feedback === 'wrong' ? 'var(--danger)' : feedback === 'correct' ? 'var(--success)' : 'var(--card-border)',
            color: 'var(--foreground)',
          }}
        />
        <div className="flex justify-between items-center mt-3">
          <button
            type="button"
            onClick={handleVoiceInput}
            disabled={isRecording}
            className={`px-4 py-2 rounded-xl text-sm border-0 cursor-pointer transition-all hover:scale-105 flex items-center gap-1.5 ${isRecording ? 'animate-pulse-custom' : ''}`}
            style={{
              background: isRecording ? 'var(--danger-light)' : 'var(--muted-light)',
              color: isRecording ? 'var(--danger)' : 'var(--foreground)',
            }}
          >
            {isRecording ? '🔴 录音中...' : '🎤 语音输入'}
          </button>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl font-semibold text-white border-0 cursor-pointer transition-all hover:scale-105"
            style={{ background: 'var(--primary)' }}
          >
            提交
          </button>
        </div>
      </form>

      {/* Show Answer */}
      {showAnswer && (
        <div className="rounded-xl p-4 mt-4 animate-slide-up border" style={{ background: 'var(--warning-light)', borderColor: 'var(--warning)' }}>
          <div className="text-xs font-medium mb-1" style={{ color: 'var(--warning)' }}>参考答案:</div>
          <div className="text-base font-medium" style={{ color: 'var(--foreground)' }}>{sentence.english}</div>
          <button
            onClick={() => { setShowAnswer(false); setInput(''); setAttempts(0); if (inputRef.current) inputRef.current.focus(); }}
            className="mt-2 text-xs bg-transparent border-0 cursor-pointer underline"
            style={{ color: 'var(--primary)' }}
          >
            继续尝试
          </button>
        </div>
      )}

      {feedback === 'correct' && (
        <div className="text-center mt-4 animate-bounce-in">
          <span className="text-3xl font-bold" style={{ color: 'var(--success)' }}>✓ 正确!</span>
        </div>
      )}
    </div>
  );
}

// ========== Dictation Mode: 听写模式 ==========
function DictationMode({ sentence, combo, onComplete }: { sentence: Sentence; combo: number; onComplete: (correct: boolean, attempts: number) => void }) {
  const [input, setInput] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [playCount, setPlayCount] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const comboLabel = getComboLabel(combo);

  const normalizeStr = (s: string) => s.toLowerCase().replace(/[.,!?;:'"]/g, '').replace(/\s+/g, ' ').trim();

  const handlePlay = async () => {
    setIsPlaying(true);
    try {
      await speakSentence(sentence.english);
    } catch {
      // speech not supported
    }
    setIsPlaying(false);
    setPlayCount(prev => prev + 1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const userInput = normalizeStr(input);
    const target = normalizeStr(sentence.english);

    if (!userInput) return;

    if (userInput === target) {
      setFeedback('correct');
      setTimeout(() => onComplete(true, attempts + 1), 800);
    } else {
      setFeedback('wrong');
      setAttempts(prev => prev + 1);
      if (attempts >= 2) setShowAnswer(true);
      setTimeout(() => setFeedback(null), 600);
    }
  };

  const handleVoiceInput = async () => {
    setIsRecording(true);
    const text = await recognizeSpeech();
    setIsRecording(false);
    if (text) {
      setInput(text);
    }
  };

  // Auto play on mount
  useEffect(() => {
    const timer = setTimeout(() => handlePlay(), 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="animate-fade-in">
      {comboLabel && (
        <div className="text-center mb-4 animate-bounce-in">
          <span className="text-2xl font-extrabold" style={{ color: comboLabel.color }}>{comboLabel.text}</span>
        </div>
      )}

      {/* Audio Section */}
      <div className="text-center mb-8">
        <div className="text-sm opacity-50 mb-4" style={{ color: 'var(--muted)' }}>听发音，写出你听到的英文句子</div>
        
        <button
          onClick={handlePlay}
          disabled={isPlaying}
          className={`w-24 h-24 rounded-full border-0 cursor-pointer transition-all duration-300 flex items-center justify-center text-4xl ${isPlaying ? 'animate-pulse-custom scale-110' : 'hover:scale-110'}`}
          style={{
            background: `linear-gradient(135deg, var(--primary), var(--accent))`,
            boxShadow: isPlaying ? '0 0 30px rgba(99,102,241,0.5)' : '0 4px 20px rgba(99,102,241,0.2)',
          }}
        >
          {isPlaying ? '🔊' : '▶️'}
        </button>
        
        <div className="mt-3 text-xs opacity-50" style={{ color: 'var(--muted)' }}>
          已播放 {playCount} 次 {playCount === 0 && '(点击播放)'}
        </div>
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="mb-4">
        <textarea
          ref={inputRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="输入你听到的英文句子，或点击麦克风语音输入..."
          autoFocus
          rows={3}
          className={`w-full px-4 py-3 rounded-xl border text-base outline-none transition-all duration-200 resize-none ${feedback === 'wrong' ? 'animate-shake' : ''}`}
          style={{
            background: 'var(--card)',
            borderColor: feedback === 'wrong' ? 'var(--danger)' : feedback === 'correct' ? 'var(--success)' : 'var(--card-border)',
            color: 'var(--foreground)',
          }}
        />
        <div className="flex justify-between items-center mt-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handlePlay}
              className="px-4 py-2 rounded-xl text-sm border-0 cursor-pointer transition-all hover:scale-105"
              style={{ background: 'var(--muted-light)', color: 'var(--foreground)' }}
            >
              🔊 再听一次
            </button>
            <button
              type="button"
              onClick={handleVoiceInput}
              disabled={isRecording}
              className={`px-4 py-2 rounded-xl text-sm border-0 cursor-pointer transition-all hover:scale-105 flex items-center gap-1.5 ${isRecording ? 'animate-pulse-custom' : ''}`}
              style={{
                background: isRecording ? 'var(--danger-light)' : 'var(--muted-light)',
                color: isRecording ? 'var(--danger)' : 'var(--foreground)',
              }}
            >
              {isRecording ? '🔴 录音中...' : '🎤 语音输入'}
            </button>
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl font-semibold text-white border-0 cursor-pointer transition-all hover:scale-105"
            style={{ background: 'var(--primary)' }}
          >
            提交
          </button>
        </div>
      </form>

      {/* Show Answer */}
      {showAnswer && (
        <div className="rounded-xl p-4 mt-4 animate-slide-up border" style={{ background: 'var(--warning-light)', borderColor: 'var(--warning)' }}>
          <div className="text-xs font-medium mb-1" style={{ color: 'var(--warning)' }}>正确答案:</div>
          <div className="text-base font-medium" style={{ color: 'var(--foreground)' }}>{sentence.english}</div>
          <button
            onClick={() => { setShowAnswer(false); setInput(''); setAttempts(0); if (inputRef.current) inputRef.current.focus(); }}
            className="mt-2 text-xs bg-transparent border-0 cursor-pointer underline"
            style={{ color: 'var(--primary)' }}
          >
            继续尝试
          </button>
        </div>
      )}

      {feedback === 'correct' && (
        <div className="text-center mt-4 animate-bounce-in">
          <span className="text-3xl font-bold" style={{ color: 'var(--success)' }}>✓ 正确!</span>
        </div>
      )}
    </div>
  );
}
