import { useState, useEffect } from 'react';
import { Volume2, VolumeX, Music, Music2 } from 'lucide-react';
import { audioManager } from '@/utils/AudioManager';

export default function AudioSettings() {
  const [settings, setSettings] = useState(audioManager.getSettings());
  const [showSettings, setShowSettings] = useState(false);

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

  const handleBGMVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const volume = parseFloat(e.target.value);
    audioManager.setBGMVolume(volume);
    setSettings(audioManager.getSettings());
  };

  const handleSFXVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const volume = parseFloat(e.target.value);
    audioManager.setSFXVolume(volume);
    setSettings(audioManager.getSettings());
    audioManager.playClick();
  };

  return (
    <div className="fixed top-4 right-4 z-50">
      {/* 音效按钮 */}
      <button
        onClick={() => {
          setShowSettings(!showSettings);
          audioManager.playClick();
        }}
        className="bg-white rounded-full p-3 shadow-lg hover:shadow-xl transition-all"
        aria-label="音效设置"
      >
        {settings.sfxMuted && settings.bgmMuted ? (
          <VolumeX className="w-6 h-6 text-gray-600" />
        ) : (
          <Volume2 className="w-6 h-6 text-blue-600" />
        )}
      </button>

      {/* 设置面板 */}
      {showSettings && (
        <div className="absolute top-16 right-0 bg-white rounded-xl shadow-2xl p-4 w-64">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">音效设置</h3>

          {/* 背景音乐 */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                {settings.bgmMuted ? (
                  <Music className="w-5 h-5 text-gray-400" />
                ) : (
                  <Music2 className="w-5 h-5 text-blue-600" />
                )}
                <span className="text-sm font-medium text-gray-700">背景音乐</span>
              </div>
              <button
                onClick={handleToggleBGM}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                  settings.bgmMuted
                    ? 'bg-gray-200 text-gray-600'
                    : 'bg-blue-500 text-white'
                }`}
              >
                {settings.bgmMuted ? '关闭' : '开启'}
              </button>
            </div>
            {!settings.bgmMuted && (
              <input
                type="range"
                min="0"
                max="0.3"
                step="0.01"
                value={settings.bgmVolume}
                onChange={handleBGMVolumeChange}
                className="w-full"
              />
            )}
          </div>

          {/* 音效 */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                {settings.sfxMuted ? (
                  <VolumeX className="w-5 h-5 text-gray-400" />
                ) : (
                  <Volume2 className="w-5 h-5 text-blue-600" />
                )}
                <span className="text-sm font-medium text-gray-700">游戏音效</span>
              </div>
              <button
                onClick={handleToggleSFX}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                  settings.sfxMuted
                    ? 'bg-gray-200 text-gray-600'
                    : 'bg-blue-500 text-white'
                }`}
              >
                {settings.sfxMuted ? '关闭' : '开启'}
              </button>
            </div>
            {!settings.sfxMuted && (
              <input
                type="range"
                min="0"
                max="0.5"
                step="0.01"
                value={settings.sfxVolume}
                onChange={handleSFXVolumeChange}
                className="w-full"
              />
            )}
          </div>

          {!settings.initialized && (
            <p className="text-xs text-gray-500 mt-3">
              点击任意位置以启用音效
            </p>
          )}
        </div>
      )}
    </div>
  );
}
