import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSupabaseBrowserClientWithRetry } from '@/lib/supabase-browser';
import type { User } from '@supabase/supabase-js';

export function ProfilePage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const supabase = await getSupabaseBrowserClientWithRetry();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate('/login');
        return;
      }
      setUser(user);
    } catch {
      navigate('/login');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      const supabase = await getSupabaseBrowserClientWithRetry();
      await supabase.auth.signOut();
      navigate('/login');
    } catch {
      // Ignore error
    }
    setShowLogoutConfirm(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--background)' }}>
        <div className="text-lg" style={{ color: 'var(--muted-foreground)' }}>加载中...</div>
      </div>
    );
  }

  if (!user) return null;

  const displayName = user.user_metadata?.full_name || user.email?.split('@')[0] || '用户';
  const email = user.email || '';

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold" style={{ color: 'var(--foreground)' }}>个人中心</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--muted-foreground)' }}>管理你的账号和学习数据</p>
      </div>

      {/* Profile Card */}
      <div className="rounded-2xl p-6 mb-6" style={{ background: 'var(--card)', border: '1px solid var(--card-border)' }}>
        <div className="flex items-center gap-4 mb-6">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold"
            style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}
          >
            {displayName.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-lg font-bold" style={{ color: 'var(--foreground)' }}>{displayName}</h2>
            <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>{email}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-xl p-4" style={{ background: 'var(--muted-light)' }}>
            <div className="text-2xl font-bold" style={{ color: 'var(--primary)' }}>--</div>
            <div className="text-xs mt-1" style={{ color: 'var(--muted-foreground)' }}>总积分</div>
          </div>
          <div className="rounded-xl p-4" style={{ background: 'var(--muted-light)' }}>
            <div className="text-2xl font-bold" style={{ color: 'var(--success)' }}>--</div>
            <div className="text-xs mt-1" style={{ color: 'var(--muted-foreground)' }}>学习天数</div>
          </div>
        </div>
      </div>

      {/* Settings */}
      <div className="rounded-2xl p-6 mb-6" style={{ background: 'var(--card)', border: '1px solid var(--card-border)' }}>
        <h3 className="text-base font-bold mb-4" style={{ color: 'var(--foreground)' }}>账号设置</h3>

        <div className="space-y-3">
          <button
            className="w-full flex items-center justify-between p-3 rounded-xl transition-all hover:scale-[1.01]"
            style={{ background: 'var(--muted-light)' }}
          >
            <span className="text-sm" style={{ color: 'var(--foreground)' }}>修改昵称</span>
            <span style={{ color: 'var(--muted-foreground)' }}>›</span>
          </button>

          <button
            className="w-full flex items-center justify-between p-3 rounded-xl transition-all hover:scale-[1.01]"
            style={{ background: 'var(--muted-light)' }}
          >
            <span className="text-sm" style={{ color: 'var(--foreground)' }}>修改密码</span>
            <span style={{ color: 'var(--muted-foreground)' }}>›</span>
          </button>
        </div>
      </div>

      {/* Logout Button */}
      <button
        onClick={() => setShowLogoutConfirm(true)}
        className="w-full py-3 rounded-xl text-sm font-bold transition-all"
        style={{ background: 'var(--destructive-light)', color: 'var(--destructive)' }}
      >
        退出登录
      </button>

      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="rounded-2xl p-6 max-w-sm w-full" style={{ background: 'var(--card)', border: '1px solid var(--card-border)' }}>
            <h3 className="text-lg font-bold mb-2" style={{ color: 'var(--foreground)' }}>确认退出</h3>
            <p className="text-sm mb-6" style={{ color: 'var(--muted-foreground)' }}>退出后需要重新登录才能继续使用</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium transition-all"
                style={{ background: 'var(--muted-light)', color: 'var(--foreground)' }}
              >
                取消
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 py-2.5 rounded-xl text-sm font-bold transition-all"
                style={{ background: 'var(--destructive)', color: '#fff' }}
              >
                确认退出
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
