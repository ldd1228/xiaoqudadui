import { useNavigate, useLocation } from 'react-router-dom';
import { XCircle, RotateCcw, Home } from 'lucide-react';
import type { GameMode } from '@/types/types';

export default function GameOverPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const state = location.state as {
    mode: GameMode;
    currentLevel: number;
    score: number;
    customIconUrls?: Record<number, string>;
  };

  const { mode, currentLevel, score, customIconUrls } = state || {};

  const handleRetry = () => {
    // 重玩当前关卡（已经是回退后的关卡）
    navigate('/game', {
      state: {
        mode,
        currentLevel,
        totalScore: score,
        customIconUrls, // 传递自定义图标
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
          {/* 失败图标 */}
          <div className="mb-6">
            <XCircle className="w-24 h-24 text-red-500 mx-auto" />
          </div>

          {/* 标题 */}
          <h1 className="text-3xl font-bold text-gray-800 mb-2">游戏结束</h1>
          <p className="text-gray-600 mb-6">无法继续移动了，已回退到上一关</p>

          {/* 分数 */}
          <div className="bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl p-6 mb-6">
            <div className="text-sm text-gray-600 mb-1">当前进度</div>
            <div className="text-2xl font-bold text-gray-700 mb-2">关卡 {currentLevel}</div>
            <div className="text-sm text-gray-600 mb-1">累计分数</div>
            <div className="text-3xl font-bold text-orange-500">{score}</div>
          </div>

          {/* 按钮 */}
          <div className="space-y-3">
            <button
              onClick={handleRetry}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center space-x-2"
            >
              <RotateCcw className="w-5 h-5" />
              <span>重玩关卡 {currentLevel}</span>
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
