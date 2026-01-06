import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function SplashPage() {
  const navigate = useNavigate();

  useEffect(() => {
    // 3 秒后跳转到主菜单
    const timer = setTimeout(() => {
      navigate('/menu');
    }, 3000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-400 via-orange-500 to-orange-600 flex items-center justify-center">
      <div className="text-center animate-pulse">
        <div className="text-9xl mb-8">🏘️</div>
        <h1 className="text-5xl font-bold text-white mb-4">小区大队合成大战</h1>
        <p className="text-xl text-orange-100">轻松合成，快乐社区</p>
      </div>
    </div>
  );
}
