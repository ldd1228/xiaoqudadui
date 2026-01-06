import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Volume2, VolumeX, Info, RotateCcw, Music, Music2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { STORAGE_KEYS } from '@/config/gameConfig';
import { audioManager } from '@/utils/AudioManager';

export default function SettingsPage() {
  const navigate = useNavigate();
  const [settings, setSettings] = useState(audioManager.getSettings());

  useEffect(() => {
    // 初始化音频系统（需要用户交互）
    const initAudio = async () => {
      if (!settings.initialized) {
        await audioManager.init();
        setSettings(audioManager.getSettings());
      }
    };

    // 点击任意位置初始化音频
    const handleFirstClick = () => {
      initAudio();
      document.removeEventListener('click', handleFirstClick);
    };

    document.addEventListener('click', handleFirstClick);

    return () => {
      document.removeEventListener('click', handleFirstClick);
    };
  }, [settings.initialized]);

  const handleToggleBGM = () => {
    const enabled = audioManager.toggleBGM();
    setSettings(audioManager.getSettings());
    if (enabled) {
      audioManager.playClick();
    }
  };

  const handleToggleSFX = () => {
    const enabled = audioManager.toggleSFX();
    setSettings(audioManager.getSettings());
    if (enabled) {
      audioManager.playClick();
    }
  };

  const handleResetFirstMerge = () => {
    if (confirm('确定要重置首次合成记录吗？重置后可以再次看到恭喜特效。')) {
      localStorage.removeItem(STORAGE_KEYS.FIRST_MERGE_FLAGS);
      audioManager.playClick();
      alert('首次合成记录已重置！');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-blue-50 to-orange-100 p-4">
      <div className="max-w-2xl mx-auto">
        {/* 顶部导航 */}
        <div className="bg-white rounded-xl shadow-lg p-4 mb-6 flex items-center justify-between">
          <button
            onClick={() => navigate('/menu')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          
          <h1 className="text-xl font-bold text-gray-800">设置</h1>
          
          <div className="w-10" />
        </div>

        {/* 设置项 */}
        <div className="bg-white rounded-xl shadow-lg divide-y">
          {/* 音效 */}
          <div className="p-6 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {settings.sfxMuted ? (
                <VolumeX className="w-6 h-6 text-gray-400" />
              ) : (
                <Volume2 className="w-6 h-6 text-orange-600" />
              )}
              <div>
                <div className="font-semibold text-gray-800">游戏音效</div>
                <div className="text-sm text-gray-600">合成、点击等音效</div>
              </div>
            </div>
            <button
              onClick={handleToggleSFX}
              className={`w-14 h-8 rounded-full transition-colors ${
                settings.sfxMuted ? 'bg-gray-300' : 'bg-orange-500'
              }`}
            >
              <div
                className={`w-6 h-6 bg-white rounded-full transition-transform ${
                  settings.sfxMuted ? 'translate-x-1' : 'translate-x-7'
                }`}
              />
            </button>
          </div>

          {/* 背景音乐 */}
          <div className="p-6 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {settings.bgmMuted ? (
                <Music className="w-6 h-6 text-gray-400" />
              ) : (
                <Music2 className="w-6 h-6 text-blue-600" />
              )}
              <div>
                <div className="font-semibold text-gray-800">背景音乐</div>
                <div className="text-sm text-gray-600">游戏背景音乐</div>
              </div>
            </div>
            <button
              onClick={handleToggleBGM}
              className={`w-14 h-8 rounded-full transition-colors ${
                settings.bgmMuted ? 'bg-gray-300' : 'bg-blue-500'
              }`}
            >
              <div
                className={`w-6 h-6 bg-white rounded-full transition-transform ${
                  settings.bgmMuted ? 'translate-x-1' : 'translate-x-7'
                }`}
              />
            </button>
          </div>

          {/* 关于 */}
          <button className="p-6 flex items-center justify-between w-full hover:bg-gray-50 transition-colors">
            <div className="flex items-center space-x-3">
              <Info className="w-6 h-6 text-gray-600" />
              <div className="text-left">
                <div className="font-semibold text-gray-800">关于游戏</div>
                <div className="text-sm text-gray-600">版本 1.0.0</div>
              </div>
            </div>
          </button>

          {/* 重置首次合成记录 */}
          <button 
            onClick={handleResetFirstMerge}
            className="p-6 flex items-center justify-between w-full hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center space-x-3">
              <RotateCcw className="w-6 h-6 text-orange-600" />
              <div className="text-left">
                <div className="font-semibold text-gray-800">重置恭喜特效</div>
                <div className="text-sm text-gray-600">清除首次合成记录</div>
              </div>
            </div>
          </button>
        </div>

        {/* 版权信息 */}
        <div className="text-center mt-8 text-sm text-gray-500">
          <p>© 2026 小区大队合成大战</p>
          <p className="mt-2">纯单机体验 · 无广告 · 无内购</p>
        </div>
      </div>
    </div>
  );
}
