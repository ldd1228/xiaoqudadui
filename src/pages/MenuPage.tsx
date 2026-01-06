import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Play, Image, Users, Trophy, Settings, LogOut, User, Download } from 'lucide-react';
import { audioManager } from '@/utils/AudioManager';

export default function MenuPage() {
  const navigate = useNavigate();
  const { user, profile, isGuest, signOut } = useAuth();

  const handleLogout = async () => {
    audioManager.playClick();
    try {
      await signOut();
      navigate('/login');
    } catch (error) {
      console.error('登出失败:', error);
    }
  };

  const handleNavigate = (path: string) => {
    audioManager.playClick();
    navigate(path);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-blue-50 to-orange-100">
      {/* 顶部用户信息 */}
      <div className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={() => !isGuest && navigate('/profile-edit')}
            className={`flex items-center space-x-3 ${!isGuest ? 'hover:bg-gray-50 rounded-lg p-2 -m-2 transition-colors' : ''}`}
          >
            {profile?.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt="头像"
                className="w-12 h-12 rounded-full object-cover"
              />
            ) : (
              <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center text-white text-xl font-bold">
                {isGuest ? '游' : (profile?.nickname?.[0] || '用')}
              </div>
            )}
            <div>
              <div className="font-semibold text-gray-800">
                {isGuest ? '游客模式' : (profile?.nickname || '未设置昵称')}
              </div>
              {!isGuest && profile?.phone && (
                <div className="text-sm text-gray-500">
                  {profile.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')}
                </div>
              )}
            </div>
          </button>
          
          <div className="flex items-center space-x-2">
            {isGuest ? (
              <button
                onClick={() => handleNavigate('/login')}
                className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-medium transition-colors"
              >
                登录账号
              </button>
            ) : (
              <button
                onClick={handleLogout}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="登出"
              >
                <LogOut className="w-5 h-5 text-gray-600" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 主内容 */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Logo 和标题 */}
        <div className="text-center mb-12">
          <div className="text-8xl mb-4">🏘️</div>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">小区大队合成大战</h1>
          <p className="text-gray-600">轻松合成，快乐社区</p>
        </div>

        {/* 菜单按钮 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {/* 开始游戏 */}
          <button
            onClick={() => handleNavigate('/mode-select')}
            className="bg-white hover:bg-orange-50 rounded-2xl shadow-lg p-8 transition-all hover:scale-105 group"
          >
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-orange-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <Play className="w-8 h-8 text-white" />
              </div>
              <div className="text-left">
                <div className="text-xl font-bold text-gray-800">开始游戏</div>
                <div className="text-sm text-gray-600">选择模式开始挑战</div>
              </div>
            </div>
          </button>

          {/* 图标管理 */}
          <button
            onClick={() => handleNavigate('/icons')}
            className="bg-white hover:bg-blue-50 rounded-2xl shadow-lg p-8 transition-all hover:scale-105 group"
          >
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <Image className="w-8 h-8 text-white" />
              </div>
              <div className="text-left">
                <div className="text-xl font-bold text-gray-800">图标管理</div>
                <div className="text-sm text-gray-600">自定义游戏图标</div>
              </div>
            </div>
          </button>

          {/* 接收图标 */}
          <button
            onClick={() => handleNavigate('/receive-icons')}
            className="bg-white hover:bg-teal-50 rounded-2xl shadow-lg p-8 transition-all hover:scale-105 group"
          >
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-br from-teal-400 to-teal-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <Download className="w-8 h-8 text-white" />
              </div>
              <div className="text-left">
                <div className="text-xl font-bold text-gray-800">接收图标</div>
                <div className="text-sm text-gray-600">输入分享码获取图标</div>
              </div>
            </div>
          </button>

          {/* 好友系统 */}
          <button
            onClick={() => handleNavigate('/friends')}
            className="bg-white hover:bg-green-50 rounded-2xl shadow-lg p-8 transition-all hover:scale-105 group"
          >
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-green-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <Users className="w-8 h-8 text-white" />
              </div>
              <div className="text-left">
                <div className="text-xl font-bold text-gray-800">好友</div>
                <div className="text-sm text-gray-600">添加好友，分享套装</div>
              </div>
            </div>
          </button>

          {/* 成就图鉴 */}
          <button
            onClick={() => handleNavigate('/achievements')}
            className="bg-white hover:bg-purple-50 rounded-2xl shadow-lg p-8 transition-all hover:scale-105 group"
          >
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-400 to-purple-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <Trophy className="w-8 h-8 text-white" />
              </div>
              <div className="text-left">
                <div className="text-xl font-bold text-gray-800">成就图鉴</div>
                <div className="text-sm text-gray-600">查看成就和图鉴</div>
              </div>
            </div>
          </button>
        </div>

        {/* 设置按钮 */}
        <div className="text-center">
          <button
            onClick={() => handleNavigate('/settings')}
            className="inline-flex items-center space-x-2 px-6 py-3 bg-white hover:bg-gray-50 rounded-xl shadow-md transition-colors"
          >
            <Settings className="w-5 h-5 text-gray-600" />
            <span className="text-gray-700 font-medium">设置</span>
          </button>
        </div>

        {/* 版权信息 */}
        <div className="text-center mt-12 text-sm text-gray-500">
          <p>© 2026 小区大队合成大战</p>
          <p className="mt-1">纯单机体验 · 无广告 · 无内购</p>
        </div>
      </div>
    </div>
  );
}
