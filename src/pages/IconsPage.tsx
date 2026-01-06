import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, Image as ImageIcon, Loader2, Trash2, Plus, Share2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getCustomIcons, uploadCustomIcon, deleteCustomIcon, createShareRecord } from '@/db/api';
import { achievementManager } from '@/utils/AchievementManager';
import { compressImage, sanitizeFileName } from '@/utils/imageCompression';
import { PRESET_ICONS, PRESET_ICON_NAMES } from '@/config/gameConfig';
import type { CustomIcon } from '@/types/types';

export default function IconsPage() {
  const navigate = useNavigate();
  const { user, isGuest } = useAuth();
  const [activeTab, setActiveTab] = useState<'preset' | 'custom'>('preset');
  const [customIcons, setCustomIcons] = useState<CustomIcon[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadingLevel, setUploadingLevel] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [sharing, setSharing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const selectedLevelRef = useRef<number>(1);

  useEffect(() => {
    if (activeTab === 'custom' && user) {
      loadCustomIcons();
    }
  }, [activeTab, user]);

  const loadCustomIcons = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      const data = await getCustomIcons(user.id);
      
      // 去重：每个等级只保留最新的一个图标
      const uniqueIcons: CustomIcon[] = [];
      const levelMap = new Map<number, CustomIcon>();
      
      data.forEach(icon => {
        if (icon.level) {
          const existing = levelMap.get(icon.level);
          if (!existing || new Date(icon.created_at || 0) > new Date(existing.created_at || 0)) {
            levelMap.set(icon.level, icon);
          }
        }
      });
      
      levelMap.forEach(icon => uniqueIcons.push(icon));
      
      setCustomIcons(uniqueIcons);
    } catch (error) {
      console.error('加载自定义图标失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUploadClick = (level: number) => {
    if (isGuest) {
      alert('游客模式无法上传图标，请先登录');
      return;
    }
    selectedLevelRef.current = level;
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    const level = selectedLevelRef.current;

    // 验证文件类型
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      alert('请上传 JPG、PNG、GIF 或 WEBP 格式的图片');
      return;
    }

    try {
      setUploading(true);
      setUploadingLevel(level);

      console.log(`开始上传图标 - 等级: ${level}, 文件: ${file.name}, 大小: ${(file.size / 1024).toFixed(2)} KB`);

      // 压缩图片
      const compressedFile = await compressImage(file, {
        maxSizeMB: 1,
        maxWidthOrHeight: 1080,
        useWebWorker: true,
      });

      console.log(`图片压缩完成 - 压缩后大小: ${(compressedFile.size / 1024).toFixed(2)} KB`);

      // 上传图标
      await uploadCustomIcon(user.id, compressedFile, level);
      
      // 检查并解锁图标上传成就
      const achievementName = await achievementManager.checkIconAchievements(user.id, 'upload');
      if (achievementName) {
        console.log('🏆 解锁图标成就:', achievementName);
      }
      
      console.log(`图标上传成功 - 等级: ${level}`);
      alert(`LV${level} 图标上传成功！`);
      
      // 重新加载列表
      await loadCustomIcons();
      
      // 清空文件输入
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error('图标上传失败:', error);
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      alert(`图标上传失败: ${errorMessage}`);
    } finally {
      setUploading(false);
      setUploadingLevel(null);
    }
  };

  const handleDeleteIcon = async (iconId: string, level: number) => {
    if (!confirm(`确定要删除 LV${level} 的图标吗？`)) return;

    try {
      await deleteCustomIcon(iconId);
      alert('删除成功');
      loadCustomIcons();
    } catch (error) {
      console.error('删除图标失败:', error);
      alert('删除失败，请重试');
    }
  };

  // 获取指定等级的图标
  const getIconForLevel = (level: number) => {
    return customIcons.find(icon => icon.level === level);
  };

  // 分享图标套装
  const handleShare = async () => {
    if (isGuest) {
      alert('游客模式无法分享图标，请先登录');
      return;
    }

    if (!user) return;

    if (customIcons.length < 8) {
      alert(`图标不完整，无法分享！\n\n当前已上传 ${customIcons.length} 个图标，还需上传 ${8 - customIcons.length} 个图标。`);
      return;
    }

    try {
      setSharing(true);
      const shareRecord = await createShareRecord(user.id);
      
      // 显示分享码
      const message = `分享成功！\n\n分享码：${shareRecord.share_code}\n\n将此分享码发送给好友，好友可以在"接收图标"页面输入分享码来获取你的图标套装。\n\n有效期：30天\n最多接收：50次`;
      alert(message);
      
      // 可以选择跳转到分享详情页
      // navigate('/share-detail', { state: { shareRecord } });
    } catch (error) {
      console.error('分享失败:', error);
      const errorMessage = error instanceof Error ? error.message : '未知错误';
      alert(`分享失败: ${errorMessage}`);
    } finally {
      setSharing(false);
    }
  };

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
          
          <h1 className="text-xl font-bold text-gray-800">图标管理</h1>
          
          <div className="w-10" />
        </div>

        {/* Tab 切换 */}
        <div className="bg-white rounded-xl shadow-lg p-2 mb-6 flex">
          <button
            onClick={() => setActiveTab('preset')}
            className={`flex-1 py-3 rounded-lg font-medium transition-colors ${
              activeTab === 'preset'
                ? 'bg-orange-500 text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            预置图标
          </button>
          <button
            onClick={() => setActiveTab('custom')}
            className={`flex-1 py-3 rounded-lg font-medium transition-colors ${
              activeTab === 'custom'
                ? 'bg-blue-500 text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            我的图标
          </button>
        </div>

        {/* 内容区域 */}
        {activeTab === 'preset' ? (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">预置图标套装</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((level) => {
                const key = `lv${level}` as keyof typeof PRESET_ICONS;
                const iconUrl = PRESET_ICONS[key];
                const iconName = PRESET_ICON_NAMES[key];
                
                return (
                  <div key={level} className="text-center">
                    <div className="w-full aspect-square bg-gray-100 rounded-lg overflow-hidden mb-2 border-2 border-gray-200">
                      <img
                        src={iconUrl}
                        alt={`LV${level}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                          target.parentElement!.classList.add('bg-gray-300');
                        }}
                      />
                    </div>
                    <div className="text-sm font-medium text-gray-800">LV{level}</div>
                    <div className="text-xs text-gray-500 mt-1">{iconName}</div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="mb-4">
              <h2 className="text-lg font-semibold text-gray-800 mb-2">自定义图标套装</h2>
              <p className="text-sm text-gray-600">
                为每个等级上传一个图标，共需 8 个图标才能开始游戏
              </p>
              <p className="text-xs text-gray-500 mt-1">
                支持 JPG、PNG、GIF、WEBP 格式，最大 1MB
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />

            {loading ? (
              <div className="text-center py-12">
                <Loader2 className="w-8 h-8 mx-auto mb-4 animate-spin text-gray-400" />
                <p className="text-gray-500">加载中...</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((level) => {
                  const icon = getIconForLevel(level);
                  const isUploading = uploadingLevel === level;
                  
                  return (
                    <div key={level} className="text-center">
                      <div className="relative group">
                        {icon ? (
                          <>
                            <div className="w-full aspect-square bg-gray-100 rounded-lg overflow-hidden border-2 border-blue-300">
                              <img
                                src={icon.icon_url}
                                alt={`LV${level}`}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <button
                              onClick={() => handleDeleteIcon(icon.id, level)}
                              className="absolute top-2 right-2 w-8 h-8 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                              title="删除图标"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleUploadClick(level)}
                              disabled={uploading}
                              className="absolute bottom-2 right-2 w-8 h-8 bg-blue-500 hover:bg-blue-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg disabled:opacity-50"
                              title="更换图标"
                            >
                              <Upload className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => handleUploadClick(level)}
                            disabled={uploading}
                            className="w-full aspect-square bg-gray-100 hover:bg-gray-200 rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isUploading ? (
                              <>
                                <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-2" />
                                <span className="text-xs text-gray-600">上传中...</span>
                              </>
                            ) : (
                              <>
                                <Plus className="w-8 h-8 text-gray-400 mb-2" />
                                <span className="text-xs text-gray-600">点击上传</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                      <div className="text-sm font-medium text-gray-800 mt-2">LV{level}</div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* 进度提示 */}
            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">完成进度</span>
                <span className="text-sm font-bold text-blue-600">
                  {customIcons.length} / 8
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(customIcons.length / 8) * 100}%` }}
                />
              </div>
              {customIcons.length < 8 ? (
                <p className="text-xs text-gray-600 mt-2">
                  还需上传 {8 - customIcons.length} 个图标才能开始游戏
                </p>
              ) : (
                <p className="text-xs text-green-600 mt-2 font-medium">
                  ✓ 图标已完整，可以开始游戏或分享给好友
                </p>
              )}
            </div>

            {/* 分享按钮 */}
            {customIcons.length === 8 && (
              <div className="mt-4">
                <button
                  onClick={handleShare}
                  disabled={sharing}
                  className="w-full px-4 py-3 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition-colors flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
                >
                  {sharing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>分享中...</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-5 h-5" />
                      <span>分享图标套装给好友</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
