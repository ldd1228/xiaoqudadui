import { useNavigate, useLocation } from 'react-router-dom';
import { Trophy, ArrowRight, RotateCcw, Home } from 'lucide-react';
import type { GameMode } from '@/types/types';

export default function LevelCompletePage() {
  const navigate = useNavigate();
  const location = useLocation();

  const state = location.state as {
    mode: GameMode;
    currentLevel: number;
    nextLevel: number;
    score: number;
    gridState?: (number | null)[][];
    customIconUrls?: Record<number, string>;
  };

  const { mode, currentLevel, nextLevel, score, gridState, customIconUrls } = state || {};

  const handleNextLevel = () => {
    navigate('/game', {
      state: {
        mode,
        currentLevel: nextLevel,
        totalScore: score,
        gridState, // 传递网格状态到下一关
        customIconUrls, // 传递自定义图标
      },
    });
  };

  const handleRetry = () => {
    navigate('/game', {
      state: {
        mode,
        currentLevel,
        totalScore: score,
        customIconUrls, // 传递自定义图标
        // 重玩本关不传递网格状态，从头开始
      },
    });
  };

  const handleBackToMap = () => {
    navigate('/level-map', { state: { mode } });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-blue-50 to-orange-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-2xl p-8 text-center">
          {/* 胜利图标 */}
          <div className="mb-6">
            <Trophy className="w-24 h-24 text-yellow-500 mx-auto animate-bounce" />
          </div>

          {/* 标题 */}
          <h1 className="text-3xl font-bold text-gray-800 mb-2">关卡完成！</h1>
          <p className="text-gray-600 mb-6">恭喜通过第 {currentLevel} 关</p>

          {/* 分数 */}
          <div className="bg-gradient-to-br from-orange-100 to-orange-200 rounded-xl p-6 mb-6">
            <div className="text-sm text-gray-600 mb-1">当前总分</div>
            <div className="text-4xl font-bold text-orange-600">{score}</div>
          </div>

          {/* 按钮 */}
          <div className="space-y-3">
            {nextLevel <= 30 && (
              <button
                onClick={handleNextLevel}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center space-x-2"
              >
                <span>下一关</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}

            <button
              onClick={handleRetry}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center space-x-2"
            >
              <RotateCcw className="w-5 h-5" />
              <span>重玩本关</span>
            </button>

            <button
              onClick={handleBackToMap}
              className="w-full bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-3 rounded-lg transition-colors flex items-center justify-center space-x-2"
            >
              <Home className="w-5 h-5" />
              <span>返回地图</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
