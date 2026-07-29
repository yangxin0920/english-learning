import { Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { CourseListPage } from './pages/CourseListPage';
import { CourseDetailPage } from './pages/CourseDetailPage';
import { PracticePage } from './pages/PracticePage';
import { StatsPage } from './pages/StatsPage';
import AchievementsPage from './pages/AchievementsPage';
import CreateCoursePage from './pages/CreateCoursePage';
import WordPassMapPage from './pages/WordPassMapPage';
import WordPassPlayPage from './pages/WordPassPlayPage';
import LoginPage from './pages/LoginPage';
import { ProfilePage } from './pages/ProfilePage';
import { useTheme, useLocalStorage } from './hooks/useLocalStorage';
import type { UserStats, WrongSentence, DailyChallenge } from './types';
import { generateDailyChallenge } from './utils/challenges';
import { getTodayStr } from './utils/challenges';

export default function App() {
  const { isDark, toggleTheme } = useTheme();
  const [stats] = useLocalStorage<UserStats>('englishStats', {
    totalPoints: 0,
    totalSentences: 0,
    totalCombo: 0,
    maxCombo: 0,
    studyDays: {},
    streak: 0,
    lastStudyDate: '',
  });
  const [unlockedAchievements] = useLocalStorage<string[]>('unlockedAchievements', []);
  const [wrongBook] = useLocalStorage<WrongSentence[]>('wrongBook', []);

  // Generate daily challenge
  const today = getTodayStr();
  const [dailyChallenge] = useLocalStorage<DailyChallenge | null>(
    'dailyChallenge',
    generateDailyChallenge(today)
  );

  return (
    <>
      <Layout isDark={isDark} toggleTheme={toggleTheme}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/courses" element={<CourseListPage />} />
          <Route path="/courses/create" element={<CreateCoursePage />} />
          <Route path="/courses/edit/:courseId" element={<CreateCoursePage />} />
          <Route path="/course/:courseId" element={<CourseDetailPage />} />
          <Route path="/practice/:courseId/:mode" element={<PracticePage />} />
          <Route path="/practice/wrongbook" element={<PracticePage />} />
          <Route path="/stats" element={<StatsPage />} />
          <Route
            path="/achievements"
            element={
              <AchievementsPage
                stats={stats}
                unlockedAchievements={unlockedAchievements}
                wrongBook={wrongBook}
                dailyChallenge={dailyChallenge}
              />
            }
          />
          <Route path="/wordpass/:courseId" element={<WordPassMapPage />} />
          <Route
            path="/wordpass/:courseId/play/:levelId"
            element={<WordPassPlayPage />}
          />
          <Route path="/profile" element={<ProfilePage />} />
        </Routes>
      </Layout>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
      </Routes>
    </>
  );
}
