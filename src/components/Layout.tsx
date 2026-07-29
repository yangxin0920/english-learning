import { Link, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { getSupabaseBrowserClientWithRetry } from '@/lib/supabase-browser';
import type { User } from '@supabase/supabase-js';
import type { ReactNode } from 'react';

interface LayoutProps {
  children: ReactNode;
  isDark: boolean;
  toggleTheme: () => void;
}

export function Layout({ children, isDark, toggleTheme }: LayoutProps) {
  const location = useLocation();
  const isHome = location.pathname === '/';
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const supabase = await getSupabaseBrowserClientWithRetry();
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    } catch {
      // Not logged in
    }
  };

  const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || '';
  const initial = displayName ? displayName.charAt(0).toUpperCase() : '?';

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--background)', color: 'var(--foreground)' }}>
      {/* Navigation */}
      <nav className="sticky top-0 z-50 backdrop-blur-xl border-b" style={{
        background: isDark ? 'rgba(15,23,42,0.85)' : 'rgba(255,255,255,0.85)',
        borderColor: 'var(--card-border)'
      }}>
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-bold text-lg no-underline" style={{ color: 'var(--primary)' }}>
            <span className="text-2xl">📝</span>
            <span className="hidden sm:inline">SentenceBuilder</span>
          </Link>

          <div className="flex items-center gap-1 sm:gap-3">
            <NavLink to="/" active={location.pathname === '/'} label="首页" icon="🏠" />
            <NavLink to="/courses" active={location.pathname.startsWith('/course') || (location.pathname.startsWith('/practice') && location.pathname !== '/practice/wrongbook')} label="课程" icon="📚" />
            <NavLink to="/achievements" active={location.pathname === '/achievements'} label="成就" icon="🏆" />
            <NavLink to="/stats" active={location.pathname === '/stats'} label="数据" icon="📊" />

            <button
              onClick={toggleTheme}
              className="w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 hover:scale-110 border-0 cursor-pointer"
              style={{ background: 'var(--muted-light)', color: 'var(--foreground)' }}
              title={isDark ? '切换亮色' : '切换暗色'}
            >
              {isDark ? '☀️' : '🌙'}
            </button>

            {user ? (
              <Link
                to="/profile"
                className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold no-underline transition-all hover:scale-110"
                style={{ background: 'var(--primary)', color: '#fff' }}
                title="个人中心"
              >
                {initial}
              </Link>
            ) : (
              <Link
                to="/login"
                className="px-3 py-1.5 rounded-xl text-sm font-medium no-underline transition-all hover:scale-105"
                style={{ background: 'var(--primary)', color: '#fff' }}
              >
                登录
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className={`flex-1 ${isHome ? '' : 'max-w-6xl mx-auto w-full px-4 py-6'}`}>
        {children}
      </main>
    </div>
  );
}

function NavLink({ to, active, label, icon }: { to: string; active: boolean; label: string; icon: string }) {
  return (
    <Link
      to={to}
      className={`px-2.5 py-1.5 rounded-lg text-sm font-medium no-underline transition-all duration-200 flex items-center gap-1.5 ${
        active ? 'scale-105' : 'opacity-60 hover:opacity-100'
      }`}
      style={{
        background: active ? 'var(--primary-light)' : 'transparent',
        color: active ? 'var(--primary)' : 'var(--foreground)',
      }}
    >
      <span className="text-base">{icon}</span>
      <span className="hidden sm:inline">{label}</span>
    </Link>
  );
}
