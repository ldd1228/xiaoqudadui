import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Trophy, Lock } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { achievementManager } from '@/utils/AchievementManager';
import { ACHIEVEMENTS } from '@/config/gameConfig';

export default function AchievementsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [achievements, setAchievements] = useState(
    ACHIEVEMENTS.map((a) => ({ ...a, unlocked: false }))
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAchievements();
  }, [user]);

  const loadAchievements = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      await achievementManager.loadAchievements(user.id);
      const achievementsStatus = achievementManager.getAllAchievementsStatus();
      setAchievements(achievementsStatus);
    } catch (error) {
      console.error('加载成就失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const totalCount = achievements.length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-blue-50 to-orange-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* 顶部导航 */}
        <div className="bg-white rounded-xl shadow-lg p-4 mb-6 flex items-center justify-between">
          <button
            onClick={() => navigate('/menu')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          
          <h1 className="text-xl font-bold text-gray-800">成就图鉴</h1>
          
          <div className="w-10" />
        </div>

        {/* 成就统计 */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-600 mb-1">成就进度</div>
              <div className="text-2xl font-bold text-gray-800">
                {unlockedCount} / {totalCount}
              </div>
            </div>
            <div className="text-5xl">
              {unlockedCount === totalCount ? '👑' : '🏆'}
            </div>
          </div>
          <div className="mt-4 bg-gray-200 rounded-full h-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-orange-400 to-orange-600 h-full transition-all duration-500"
              style={{ width: `${(unlockedCount / totalCount) * 100}%` }}
            />
          </div>
        </div>

        {/* 成就列表 */}
        {loading ? (
          <div className="text-center py-12">
            <div className="text-gray-500">加载中...</div>
          </div>
        ) : (
          <div className="space-y-4">
            {achievements.map((achievement) => (
              <div
                key={achievement.id}
                className={`bg-white rounded-xl shadow-lg p-6 flex items-center space-x-4 transition-all ${
                  achievement.unlocked
                    ? 'opacity-100'
                    : 'opacity-50 grayscale'
                }`}
              >
                <div className="text-4xl">{achievement.icon}</div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-800">
                    {achievement.name}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {achievement.description}
                  </p>
                  {achievement.unlocked && (
                    <div className="mt-2 inline-flex items-center space-x-1 text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
                      <Trophy className="w-3 h-3" />
                      <span>已解锁</span>
                    </div>
                  )}
                </div>
                <div
                  className={
                    achievement.unlocked ? 'text-yellow-500' : 'text-gray-300'
                  }
                >
                  {achievement.unlocked ? (
                    <Trophy className="w-6 h-6" />
                  ) : (
                    <Lock className="w-6 h-6" />
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {!user && !loading && (
          <div className="text-center py-12">
            <div className="text-gray-500 mb-4">
              登录后即可查看成就进度
            </div>
            <button
              onClick={() => navigate('/login')}
              className="px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-medium transition-colors"
            >
              立即登录
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
