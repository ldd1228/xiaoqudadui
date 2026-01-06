import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

// 公开路由（不需要登录）
const PUBLIC_ROUTES = ['/login', '/', '/menu', '/mode-select', '/level-map', '/game', '/level-complete', '/game-over', '/icons', '/friends', '/achievements', '/settings'];

export function RouteGuard({ children }: { children: React.ReactNode }) {
  const { user, loading, isGuest } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (loading) return;

    const isPublicRoute = PUBLIC_ROUTES.includes(location.pathname);

    // 如果不是公开路由，且用户未登录也不是游客模式，跳转到登录页
    if (!isPublicRoute && !user && !isGuest) {
      navigate('/login', { state: { from: location.pathname } });
    }
  }, [user, loading, isGuest, location, navigate]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">加载中...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
