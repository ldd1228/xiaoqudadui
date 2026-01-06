import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, Image as ImageIcon, Loader2, Trash2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getCustomIcons, uploadCustomIcon, deleteCustomIcon } from '@/db/api';
import { compressImage, sanitizeFileName } from '@/utils/imageCompression';
import { PRESET_ICONS, PRESET_ICON_NAMES } from '@/config/gameConfig';
import type { CustomIcon } from '@/types/types';

export default function IconsPage() {
  const navigate = useNavigate();
  const { user, isGuest } = useAuth();
  const [activeTab, setActiveTab] = useState<'preset' | 'custom'>('preset');
  const [customIcons, setCustomIcons] = useState<CustomIcon[]>([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
      setCustomIcons(data);
    } catch (error) {
      console.error('加载自定义图标失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUploadClick = () => {
    if (isGuest) {
      alert('游客模式无法上传图标，请先登录');
      return;
    }
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    // 验证文件类型
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      alert('请上传 JPG、PNG、GIF 或 WEBP 格式的图片');
      return;
    }

    try {
      setUploading(true);

      // 压缩图片
      const compressedFile = await compressImage(file, {
        maxSizeMB: 1,
        maxWidthOrHeight: 1080,
        useWebWorker: true,
      });

      // 上传图标
      await uploadCustomIcon(user.id, compressedFile);
      alert(`图标上传成功！文件大小：${(compressedFile.size / 1024).toFixed(2)} KB`);
      
      // 重新加载列表
      loadCustomIcons();
      
      // 清空文件输入
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error('图标上传失败:', error);
      alert('图标上传失败，请重试');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteIcon = async (iconId: string) => {
    if (!confirm('确定要删除这个图标吗？')) return;

    try {
      await deleteCustomIcon(iconId);
      alert('删除成功');
      loadCustomIcons();
    } catch (error) {
      console.error('删除图标失败:', error);
      alert('删除失败，请重试');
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
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-800">自定义图标</h2>
              <button
                onClick={handleUploadClick}
                disabled={uploading}
                className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>上传中...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    <span>上传图标</span>
                  </>
                )}
              </button>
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
            ) : customIcons.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <ImageIcon className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p>还没有自定义图标</p>
                <p className="text-sm mt-2">点击上传按钮添加你的图标</p>
                <p className="text-xs mt-4 text-gray-400">
                  支持 JPG、PNG、GIF、WEBP 格式，最大 1MB
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {customIcons.map((icon) => (
                  <div key={icon.id} className="relative group">
                    <div className="w-full aspect-square bg-gray-100 rounded-lg overflow-hidden border-2 border-gray-200">
                      <img
                        src={icon.icon_url}
                        alt="自定义图标"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <button
                      onClick={() => handleDeleteIcon(icon.id)}
                      className="absolute top-2 right-2 w-8 h-8 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
