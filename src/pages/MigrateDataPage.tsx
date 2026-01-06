import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { getLocalGameData, clearLocalGameData } from '@/utils/localStorage';
import { upsertGameProgress, createCustomIcon, createIconSet, unlockAchievement } from '@/db/api';
import { uploadIcon } from '@/db/api';
import { readFileAsBase64 } from '@/utils/imageUtils';
import { Upload, X, Loader2 } from 'lucide-react';

export default function MigrateDataPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const from = (location.state as any)?.from || '/menu';
  const localData = getLocalGameData();

  if (!localData || !user) {
    navigate(from);
    return null;
  }

  // 迁移数据
  const handleMigrate = async () => {
    setLoading(true);
    setError('');

    try {
      // 1. 迁移游戏进度
      await upsertGameProgress(
        user.id,
        'preset',
        localData.progress.preset.currentLevel,
        localData.progress.preset.totalScore
      );
      await upsertGameProgress(
        user.id,
        'custom',
        localData.progress.custom.currentLevel,
        localData.progress.custom.totalScore
      );

      // 2. 迁移自定义图标
      const iconIdMap: Record<string, string> = {};
      for (const icon of localData.customIcons) {
        try {
          // 将 base64 转换为 File
          const response = await fetch(icon.imageData);
          const blob = await response.blob();
          const file = new File([blob], `icon_${icon.id}.jpg`, { type: 'image/jpeg' });
          
          // 上传图标
          const imageUrl = await uploadIcon(user.id, file);
          
          // 创建图标记录
          const newIcon = await createCustomIcon(user.id, imageUrl, icon.level, icon.name || undefined);
          iconIdMap[icon.id] = newIcon.id;
        } catch (err) {
          console.error('迁移图标失败:', icon.id, err);
        }
      }

      // 3. 迁移图标套装
      for (const set of localData.iconSets) {
        try {
          // 映射本地 ID 到云端 ID
          const newIconIds: Record<string, string> = {};
          for (const [level, localId] of Object.entries(set.iconIds)) {
            if (iconIdMap[localId]) {
              newIconIds[level] = iconIdMap[localId];
            }
          }
          
          if (Object.keys(newIconIds).length > 0) {
            await createIconSet(user.id, set.name, newIconIds);
          }
        } catch (err) {
          console.error('迁移套装失败:', set.id, err);
        }
      }

      // 4. 迁移成就
      for (const achievementId of localData.achievements) {
        try {
          await unlockAchievement(user.id, achievementId);
        } catch (err) {
          console.error('迁移成就失败:', achievementId, err);
        }
      }

      // 清除本地数据
      clearLocalGameData();
      
      // 跳转到目标页面
      navigate(from);
    } catch (err: any) {
      setError(err.message || '数据迁移失败，请稍后重试');
      setLoading(false);
    }
  };

  // 跳过迁移
  const handleSkip = () => {
    clearLocalGameData();
    navigate(from);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-blue-50 to-orange-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-6">
            <Upload className="w-16 h-16 text-orange-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 mb-2">发现本地游戏数据</h2>
            <p className="text-gray-600">是否将本地数据绑定到当前账号？</p>
          </div>

          {/* 数据概览 */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">预置模式进度</span>
              <span className="font-semibold">
                第 {localData.progress.preset.currentLevel} 关 / {localData.progress.preset.totalScore} 分
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">自定义模式进度</span>
              <span className="font-semibold">
                第 {localData.progress.custom.currentLevel} 关 / {localData.progress.custom.totalScore} 分
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">自定义图标</span>
              <span className="font-semibold">{localData.customIcons.length} 张</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">图标套装</span>
              <span className="font-semibold">{localData.iconSets.length} 个</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">已解锁成就</span>
              <span className="font-semibold">{localData.achievements.length} 个</span>
            </div>
          </div>

          {error && (
            <div className="text-sm text-red-600 bg-red-50 p-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          {/* 操作按钮 */}
          <div className="space-y-3">
            <button
              onClick={handleMigrate}
              disabled={loading}
              className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-gray-300 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  迁移中...
                </>
              ) : (
                '绑定并上传'
              )}
            </button>

            <button
              onClick={handleSkip}
              disabled={loading}
              className="w-full bg-gray-200 hover:bg-gray-300 disabled:bg-gray-100 text-gray-700 font-semibold py-3 rounded-lg transition-colors"
            >
              取消
            </button>
          </div>

          {/* 提示 */}
          <div className="mt-6 text-center text-sm text-gray-500">
            <p>⚠️ 此操作不可逆</p>
            <p>绑定后可在其他设备同步数据</p>
          </div>
        </div>
      </div>
    </div>
  );
}
