import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { receiveIconSet } from '@/db/api';

export default function ReceiveIconSetPage() {
  const navigate = useNavigate();
  const { user, isGuest } = useAuth();
  const [shareCode, setShareCode] = useState('');
  const [receiving, setReceiving] = useState(false);

  const handleReceive = async () => {
    if (isGuest) {
      alert('游客模式无法接收图标，请先登录');
      return;
    }

    if (!user) return;

    if (!shareCode.trim()) {
      alert('请输入分享码');
      return;
    }

    try {
      setReceiving(true);
      
      const newIcons = await receiveIconSet(shareCode.trim().toUpperCase(), user.id);
      
      alert(`成功接收 ${newIcons.length} 个图标！\n\n你的自定义图标已更新，现在可以使用这套图标开始游戏了。`);
      
      // 跳转到图标管理页面
      navigate('/icons');
    } catch (error) {
      console.error('接收失败:', error);
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      alert(`接收失败: ${errorMessage}`);
    } finally {
      setReceiving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-blue-50 to-orange-100 p-4">
      <div className="max-w-md mx-auto">
        {/* 顶部导航 */}
        <div className="bg-white rounded-xl shadow-lg p-4 mb-6 flex items-center justify-between">
          <button
            onClick={() => navigate('/menu')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          
          <h1 className="text-xl font-bold text-gray-800">接收图标套装</h1>
          
          <div className="w-10" />
        </div>

        {/* 内容区域 */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="text-center mb-6">
            <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Download className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">接收好友分享</h2>
            <p className="text-gray-600">输入好友的分享码，获取他们的图标套装</p>
          </div>

          {/* 输入分享码 */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              分享码
            </label>
            <input
              type="text"
              value={shareCode}
              onChange={(e) => setShareCode(e.target.value.toUpperCase())}
              placeholder="请输入 6 位分享码"
              maxLength={6}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-center text-2xl font-bold tracking-widest uppercase"
            />
            <p className="text-xs text-gray-500 mt-2">
              分享码由 6 位字母和数字组成
            </p>
          </div>

          {/* 接收按钮 */}
          <button
            onClick={handleReceive}
            disabled={receiving || !shareCode.trim()}
            className="w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {receiving ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>接收中...</span>
              </>
            ) : (
              <>
                <Download className="w-5 h-5" />
                <span>接收图标套装</span>
              </>
            )}
          </button>

          {/* 说明 */}
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h3 className="text-sm font-semibold text-gray-800 mb-2">接收说明</h3>
            <ul className="text-xs text-gray-600 space-y-1">
              <li>• 接收后会替换你当前的自定义图标</li>
              <li>• 每个分享码最多可被接收 50 次</li>
              <li>• 分享码有效期为 30 天</li>
              <li>• 接收的图标可以继续分享给其他好友</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
