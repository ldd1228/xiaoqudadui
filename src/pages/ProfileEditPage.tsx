import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Camera, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { updateProfile } from '@/db/api';
import { supabase } from '@/db/supabase';
import { compressImage } from '@/utils/imageCompression';

export default function ProfileEditPage() {
  const navigate = useNavigate();
  const { user, profile, refreshProfile } = useAuth();
  const [nickname, setNickname] = useState(profile?.nickname || '');
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url || '');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarClick = () => {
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

      // 生成文件名（使用 snake_case）
      const fileExt = compressedFile.name.split('.').pop();
      const fileName = `avatar_${user.id}_${Date.now()}.${fileExt}`;

      // 上传到 Supabase Storage
      const { data, error } = await supabase.storage
        .from('app_8r310b5d1b7l_avatars')
        .upload(fileName, compressedFile, {
          cacheControl: '3600',
          upsert: true,
        });

      if (error) throw error;

      // 获取公开 URL
      const { data: { publicUrl } } = supabase.storage
        .from('app_8r310b5d1b7l_avatars')
        .getPublicUrl(data.path);

      setAvatarUrl(publicUrl);
      alert(`头像上传成功！文件大小：${(compressedFile.size / 1024).toFixed(2)} KB`);
    } catch (error) {
      console.error('头像上传失败:', error);
      alert('头像上传失败，请重试');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!user) return;

    if (!nickname.trim()) {
      alert('请输入昵称');
      return;
    }

    try {
      setSaving(true);
      await updateProfile(user.id, {
        nickname: nickname.trim(),
        avatar_url: avatarUrl || null,
      });
      await refreshProfile();
      alert('保存成功！');
      navigate('/menu');
    } catch (error) {
      console.error('保存失败:', error);
      alert('保存失败，请重试');
    } finally {
      setSaving(false);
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
          
          <h1 className="text-xl font-bold text-gray-800">编辑资料</h1>
          
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? '保存中...' : '保存'}
          </button>
        </div>

        {/* 编辑表单 */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          {/* 头像 */}
          <div className="mb-8">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              头像
            </label>
            <div className="flex items-center space-x-4">
              <div className="relative">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="头像"
                    className="w-24 h-24 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-24 h-24 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center text-white text-3xl font-bold">
                    {nickname?.[0] || '用'}
                  </div>
                )}
                <button
                  onClick={handleAvatarClick}
                  disabled={uploading}
                  className="absolute bottom-0 right-0 w-8 h-8 bg-blue-500 hover:bg-blue-600 rounded-full flex items-center justify-center text-white transition-colors disabled:opacity-50"
                >
                  {uploading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Camera className="w-4 h-4" />
                  )}
                </button>
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-600 mb-2">
                  点击相机图标上传头像
                </p>
                <p className="text-xs text-gray-500">
                  支持 JPG、PNG、GIF、WEBP 格式，最大 1MB
                </p>
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {/* 昵称 */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              昵称
            </label>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="请输入昵称"
              maxLength={20}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              {nickname.length}/20
            </p>
          </div>

          {/* 手机号（只读） */}
          {profile?.phone && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                手机号
              </label>
              <input
                type="text"
                value={profile.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')}
                disabled
                className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-500"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
