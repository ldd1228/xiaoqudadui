import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, UserPlus, Users as UsersIcon, X, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { searchUserByPhone, addFriend, getFriends } from '@/db/api';
import { achievementManager } from '@/utils/AchievementManager';
import type { Friend } from '@/types/types';

export default function FriendsPage() {
  const navigate = useNavigate();
  const { user, isGuest } = useAuth();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [phone, setPhone] = useState('');
  const [searching, setSearching] = useState(false);
  const [adding, setAdding] = useState(false);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFriends();
  }, [user]);

  const loadFriends = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      const data = await getFriends(user.id);
      setFriends(data);
    } catch (error) {
      console.error('加载好友列表失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddFriend = async () => {
    if (!user) {
      alert('请先登录');
      return;
    }

    if (!phone.trim()) {
      alert('请输入手机号');
      return;
    }

    // 验证手机号格式
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      alert('请输入正确的手机号');
      return;
    }

    try {
      setSearching(true);

      // 搜索用户
      const foundUser = await searchUserByPhone(phone);
      if (!foundUser) {
        alert('未找到该用户');
        return;
      }

      if (foundUser.id === user.id) {
        alert('不能添加自己为好友');
        return;
      }

      // 检查是否已经是好友
      const isAlreadyFriend = friends.some(f => f.friend_id === foundUser.id);
      if (isAlreadyFriend) {
        alert('已经是好友了');
        return;
      }

      // 添加好友
      setAdding(true);
      await addFriend(user.id, foundUser.id, foundUser.nickname || undefined, foundUser.phone || undefined);
      
      // 检查并解锁好友成就
      const achievementName = await achievementManager.checkFriendAchievements(user.id);
      if (achievementName) {
        console.log('🏆 解锁好友成就:', achievementName);
      }
      
      alert(`成功添加好友：${foundUser.nickname || '未设置昵称'}`);
      setShowAddDialog(false);
      setPhone('');
      loadFriends();
    } catch (error) {
      console.error('添加好友失败:', error);
      alert('添加好友失败，请重试');
    } finally {
      setSearching(false);
      setAdding(false);
    }
  };

  if (isGuest) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-blue-50 to-orange-100 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-xl shadow-lg p-4 mb-6 flex items-center justify-between">
            <button
              onClick={() => navigate('/menu')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <h1 className="text-xl font-bold text-gray-800">好友</h1>
            <div className="w-10" />
          </div>
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <UsersIcon className="w-16 h-16 mx-auto mb-4 text-gray-400" />
            <p className="text-gray-600 mb-4">游客模式无法使用好友功能</p>
            <button
              onClick={() => navigate('/login')}
              className="px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-medium transition-colors"
            >
              登录账号
            </button>
          </div>
        </div>
      </div>
    );
  }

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
          
          <h1 className="text-xl font-bold text-gray-800">好友</h1>
          
          <button
            onClick={() => setShowAddDialog(true)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <UserPlus className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* 好友列表 */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          {loading ? (
            <div className="text-center py-12">
              <Loader2 className="w-8 h-8 mx-auto mb-4 animate-spin text-gray-400" />
              <p className="text-gray-500">加载中...</p>
            </div>
          ) : friends.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <UsersIcon className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p>还没有好友</p>
              <p className="text-sm mt-2">点击右上角添加好友</p>
            </div>
          ) : (
            <div className="space-y-4">
              {friends.map((friend) => (
                <div
                  key={friend.id}
                  className="flex items-center space-x-4 p-4 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white text-xl font-bold">
                    {friend.friend_nickname?.[0] || '友'}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-800">
                      {friend.friend_nickname || '未设置昵称'}
                    </div>
                    <div className="text-sm text-gray-500">
                      {friend.friend_phone?.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 添加好友对话框 */}
      {showAddDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-800">添加好友</h2>
              <button
                onClick={() => {
                  setShowAddDialog(false);
                  setPhone('');
                }}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                手机号
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="请输入对方手机号"
                maxLength={11}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => {
                  setShowAddDialog(false);
                  setPhone('');
                }}
                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleAddFriend}
                disabled={searching || adding}
                className="flex-1 px-4 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {searching || adding ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {searching ? '搜索中...' : '添加中...'}
                  </>
                ) : (
                  '添加'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
