import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { getGameProgress, getCustomIconUrls } from '@/db/api';
import { getLocalGameData } from '@/utils/localStorage';
import { LEVELS } from '@/config/gameConfig';
import { Play, Lock, Star, ArrowLeft } from 'lucide-react';
import type { GameMode } from '@/types/types';

export default function LevelMapPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isGuest } = useAuth();
  const [currentLevel, setCurrentLevel] = useState(1);
  const [totalScore, setTotalScore] = useState(0);
  const [loading, setLoading] = useState(true);

  const mode = (location.state as { mode: GameMode })?.mode || 'preset';

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    try {
      if (user) {
        const progress = await getGameProgress(user.id, mode);
        if (progress) {
          setCurrentLevel(progress.current_level);
          setTotalScore(progress.total_score);
        }
      } else if (isGuest) {
        const localData = getLocalGameData();
        if (localData) {
          setCurrentLevel(localData.progress[mode].currentLevel);
          setTotalScore(localData.progress[mode].totalScore);
        }
      }
    } catch (error) {
      console.error('加载进度失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStartLevel = async (level: number) => {
    if (level > currentLevel) return;

    // 如果是自定义模式，检查图标是否完整
    if (mode === 'custom' && user) {
      try {
        const customIconUrls = await getCustomIconUrls(user.id);
        const iconCount = Object.keys(customIconUrls).length;
        
        if (iconCount < 8) {
          alert(`自定义图标不完整！\n\n当前已上传 ${iconCount} 个图标，还需上传 ${8 - iconCount} 个图标。\n\n请前往"图标管理"页面上传全部 8 个等级的图标。`);
          return;
        }

        // 图标完整，开始游戏
        navigate('/game', {
          state: {
            mode,
            currentLevel: level,
            totalScore,
            customIconUrls,
          },
        });
      } catch (error) {
        console.error('加载自定义图标失败:', error);
        alert('加载自定义图标失败，请重试');
      }
    } else {
      // 预置模式或游客模式，直接开始
      navigate('/game', {
        state: {
          mode,
          currentLevel: level,
          totalScore,
        },
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-blue-50 to-orange-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-blue-50 to-orange-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* 顶部信息 */}
        <div className="bg-white rounded-xl shadow-lg p-4 mb-6 flex items-center justify-between">
          <button
            onClick={() => navigate('/mode-select')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          
          <div className="text-center">
            <div className="text-lg font-bold text-gray-800">
              {mode === 'preset' ? '预置图标模式' : '自定义图标模式'}
            </div>
            <div className="text-sm text-gray-600">
              当前进度：第 {currentLevel} 关 · 总分 {totalScore}
            </div>
          </div>
          
          <div className="w-10" />
        </div>

        {/* 关卡地图 */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {LEVELS.map((levelConfig) => {
            const isUnlocked = levelConfig.level <= currentLevel;
            const isCompleted = levelConfig.level < currentLevel;

            return (
              <button
                key={levelConfig.level}
                onClick={() => handleStartLevel(levelConfig.level)}
                disabled={!isUnlocked}
                className={`
                  relative bg-white rounded-xl shadow-lg p-6 transition-all
                  ${isUnlocked ? 'hover:scale-105 cursor-pointer' : 'opacity-50 cursor-not-allowed'}
                  ${isCompleted ? 'bg-gradient-to-br from-green-50 to-green-100' : ''}
                `}
              >
                {/* 关卡编号 */}
                <div className="text-3xl font-bold text-gray-800 mb-2">
                  {levelConfig.level}
                </div>

                {/* 目标分数 */}
                <div className="text-sm text-gray-600 mb-2">
                  目标: {levelConfig.targetScore}
                </div>

                {/* 状态图标 */}
                <div className="flex items-center justify-center">
                  {isCompleted ? (
                    <Star className="w-6 h-6 text-yellow-500 fill-yellow-500" />
                  ) : isUnlocked ? (
                    <Play className="w-6 h-6 text-orange-500" />
                  ) : (
                    <Lock className="w-6 h-6 text-gray-400" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
