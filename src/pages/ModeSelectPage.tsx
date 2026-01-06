import { useNavigate } from 'react-router-dom';
import { Gamepad2 } from 'lucide-react';

export default function ModeSelectPage() {
  const navigate = useNavigate();

  const handleSelectMode = (mode: 'preset' | 'custom') => {
    navigate('/level-map', { state: { mode } });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-blue-50 to-orange-100 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <div className="text-center mb-8">
          <Gamepad2 className="w-16 h-16 text-orange-500 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gray-800 mb-2">选择游戏模式</h1>
          <p className="text-gray-600">两种模式，独立进度</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 预置图标模式 */}
          <button
            onClick={() => handleSelectMode('preset')}
            className="bg-white hover:bg-orange-50 rounded-2xl shadow-lg p-8 transition-all hover:scale-105 group"
          >
            <div className="text-6xl mb-4">🏘️</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">预置图标</h2>
            <p className="text-gray-600 mb-4">使用经典卡通图标</p>
            <div className="flex flex-wrap gap-2 justify-center">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((level) => (
                <div key={level} className="w-8 h-8 bg-gray-200 rounded-lg" />
              ))}
            </div>
          </button>

          {/* 自定义图标模式 */}
          <button
            onClick={() => handleSelectMode('custom')}
            className="bg-white hover:bg-blue-50 rounded-2xl shadow-lg p-8 transition-all hover:scale-105 group"
          >
            <div className="text-6xl mb-4">🎨</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">自定义图标</h2>
            <p className="text-gray-600 mb-4">使用你上传的图标</p>
            <div className="text-sm text-gray-500">
              需要先上传 8 个等级的图标
            </div>
          </button>
        </div>

        <div className="text-center mt-8">
          <button
            onClick={() => navigate('/menu')}
            className="text-gray-600 hover:text-gray-800 font-medium"
          >
            返回主菜单
          </button>
        </div>
      </div>
    </div>
  );
}
