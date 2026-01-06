import { supabase } from './supabase';
import type {
  Profile,
  GameProgress,
  CustomIcon,
  IconSet,
  Friend,
  Achievement,
  ShareRecord,
  GameMode,
} from '@/types/types';

// ==================== 用户资料 ====================

export async function getProfile(userId: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();
  
  if (error) throw error;
  return data as Profile | null;
}

export async function updateProfile(userId: string, updates: Partial<Profile>) {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .maybeSingle();
  
  if (error) throw error;
  return data as Profile;
}

export async function searchUserByPhone(phone: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, nickname, phone')
    .eq('phone', phone)
    .maybeSingle();
  
  if (error) throw error;
  return data;
}

// ==================== 游戏进度 ====================

export async function getGameProgress(userId: string | null, mode: GameMode) {
  if (!userId) return null;
  
  const { data, error } = await supabase
    .from('game_progress')
    .select('*')
    .eq('user_id', userId)
    .eq('mode', mode)
    .maybeSingle();
  
  if (error) throw error;
  return data as GameProgress | null;
}

export async function upsertGameProgress(
  userId: string,
  mode: GameMode,
  currentLevel: number,
  totalScore: number
) {
  const { data, error } = await supabase
    .from('game_progress')
    .upsert({
      user_id: userId,
      mode,
      current_level: currentLevel,
      total_score: totalScore,
      updated_at: new Date().toISOString(),
    }, {
      onConflict: 'user_id,mode'
    })
    .select()
    .maybeSingle();
  
  if (error) throw error;
  return data as GameProgress;
}

// ==================== 自定义图标 ====================

export async function getCustomIcons(userId: string) {
  const { data, error } = await supabase
    .from('custom_icons')
    .select('*')
    .eq('user_id', userId)
    .order('level', { ascending: true });
  
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

// 获取自定义图标 URL 映射（用于游戏）
export async function getCustomIconUrls(userId: string): Promise<Record<number, string>> {
  const icons = await getCustomIcons(userId);
  const urlMap: Record<number, string> = {};
  
  icons.forEach(icon => {
    if (icon.level) {
      urlMap[icon.level] = icon.icon_url;
    }
  });
  
  return urlMap;
}

export async function uploadCustomIcon(userId: string, file: File, level: number) {
  // 生成文件名
  const fileExt = file.name.split('.').pop();
  const fileName = `icon_${userId}_lv${level}_${Date.now()}.${fileExt}`;

  // 上传到 Supabase Storage
  const { data: uploadData, error: uploadError } = await supabase.storage
    .from('app_8r310b5d1b7l_icons')
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    console.error('Storage upload error:', uploadError);
    throw new Error(`图片上传失败: ${uploadError.message}`);
  }

  // 获取公开 URL
  const { data: { publicUrl } } = supabase.storage
    .from('app_8r310b5d1b7l_icons')
    .getPublicUrl(uploadData.path);

  // 检查该等级是否已有图标
  const { data: existingIcon } = await supabase
    .from('custom_icons')
    .select('id, icon_url')
    .eq('user_id', userId)
    .eq('level', level)
    .maybeSingle();

  // 如果已有图标，先删除旧的
  if (existingIcon) {
    // 从 URL 中提取文件路径
    const oldPath = existingIcon.icon_url.split('/').pop();
    if (oldPath) {
      await supabase.storage
        .from('app_8r310b5d1b7l_icons')
        .remove([oldPath]);
    }
    
    // 删除数据库记录
    await supabase
      .from('custom_icons')
      .delete()
      .eq('id', existingIcon.id);
  }

  // 保存到数据库
  const { data, error } = await supabase
    .from('custom_icons')
    .insert({
      user_id: userId,
      icon_url: publicUrl,
      level,
    })
    .select()
    .maybeSingle();

  if (error) {
    console.error('Database insert error:', error);
    throw new Error(`保存图标信息失败: ${error.message}`);
  }
  
  return data as CustomIcon;
}

export async function createCustomIcon(
  userId: string,
  imageUrl: string,
  level: number,
  name?: string
) {
  const { data, error } = await supabase
    .from('custom_icons')
    .insert({
      user_id: userId,
      image_url: imageUrl,
      level,
      name: name || null,
    })
    .select()
    .maybeSingle();
  
  if (error) throw error;
  return data as CustomIcon;
}

export async function updateCustomIcon(iconId: string, updates: Partial<CustomIcon>) {
  const { data, error } = await supabase
    .from('custom_icons')
    .update(updates)
    .eq('id', iconId)
    .select()
    .maybeSingle();
  
  if (error) throw error;
  return data as CustomIcon;
}

export async function deleteCustomIcon(iconId: string) {
  const { error } = await supabase
    .from('custom_icons')
    .delete()
    .eq('id', iconId);
  
  if (error) throw error;
}

// ==================== 图标套装 ====================

export async function getIconSets(userId: string) {
  const { data, error } = await supabase
    .from('icon_sets')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function createIconSet(
  userId: string,
  name: string,
  iconIds: Record<string, string>
) {
  const { data, error } = await supabase
    .from('icon_sets')
    .insert({
      user_id: userId,
      name,
      icon_ids: iconIds,
    })
    .select()
    .maybeSingle();
  
  if (error) throw error;
  return data as IconSet;
}

export async function updateIconSet(setId: string, updates: Partial<IconSet>) {
  const { data, error } = await supabase
    .from('icon_sets')
    .update(updates)
    .eq('id', setId)
    .select()
    .maybeSingle();
  
  if (error) throw error;
  return data as IconSet;
}

export async function deleteIconSet(setId: string) {
  const { error } = await supabase
    .from('icon_sets')
    .delete()
    .eq('id', setId);
  
  if (error) throw error;
}

export async function getIconSetByShareCode(shareCode: string) {
  const { data: shareRecord, error: shareError } = await supabase
    .from('share_records')
    .select('*, icon_sets!inner(*)')
    .eq('share_code', shareCode)
    .gt('expires_at', new Date().toISOString())
    .lt('receive_count', supabase.rpc('max_receives'))
    .maybeSingle();
  
  if (shareError) throw shareError;
  return shareRecord;
}

// ==================== 好友关系 ====================

export async function getFriends(userId: string) {
  const { data, error } = await supabase
    .from('friends')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function addFriend(userId: string, friendId: string, friendNickname?: string, friendPhone?: string) {
  const { data, error } = await supabase
    .from('friends')
    .insert({
      user_id: userId,
      friend_id: friendId,
      friend_nickname: friendNickname || null,
      friend_phone: friendPhone || null,
    })
    .select()
    .maybeSingle();
  
  if (error) throw error;
  return data as Friend;
}

export async function updateFriendNickname(friendshipId: string, nickname: string) {
  const { data, error } = await supabase
    .from('friends')
    .update({ friend_nickname: nickname })
    .eq('id', friendshipId)
    .select()
    .maybeSingle();
  
  if (error) throw error;
  return data as Friend;
}

export async function deleteFriend(friendshipId: string) {
  const { error } = await supabase
    .from('friends')
    .delete()
    .eq('id', friendshipId);
  
  if (error) throw error;
}

// ==================== 成就 ====================

export async function getAchievements(userId: string) {
  const { data, error } = await supabase
    .from('achievements')
    .select('*')
    .eq('user_id', userId)
    .order('unlocked_at', { ascending: false });
  
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function unlockAchievement(userId: string, achievementId: string) {
  const { data, error } = await supabase
    .from('achievements')
    .insert({
      user_id: userId,
      achievement_id: achievementId,
    })
    .select()
    .maybeSingle();
  
  if (error) {
    // 如果已经解锁，忽略错误
    if (error.code === '23505') return null;
    throw error;
  }
  return data as Achievement;
}

// ==================== 分享记录 ====================

export async function createShareRecord(
  userId: string,
  setId: string,
  shareCode: string,
  expiresAt: string
) {
  const { data, error } = await supabase
    .from('share_records')
    .insert({
      user_id: userId,
      set_id: setId,
      share_code: shareCode,
      expires_at: expiresAt,
    })
    .select()
    .maybeSingle();
  
  if (error) throw error;
  return data as ShareRecord;
}

export async function incrementShareReceiveCount(shareCode: string) {
  // 先获取当前记录
  const { data: current, error: fetchError } = await supabase
    .from('share_records')
    .select('receive_count')
    .eq('share_code', shareCode)
    .maybeSingle();
  
  if (fetchError) throw fetchError;
  if (!current) throw new Error('分享记录不存在');
  
  // 更新计数
  const { data, error } = await supabase
    .from('share_records')
    .update({ receive_count: current.receive_count + 1 })
    .eq('share_code', shareCode)
    .select()
    .maybeSingle();
  
  if (error) throw error;
  return data as ShareRecord;
}

// ==================== 图片上传 ====================

export async function uploadIcon(userId: string, file: File): Promise<string> {
  // 生成唯一文件名
  const fileExt = file.name.split('.').pop();
  const fileName = `${userId}/${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
  
  const { data, error } = await supabase.storage
    .from('supabase266947862317805568_game_icons')
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false,
    });
  
  if (error) throw error;
  
  // 获取公开 URL
  const { data: urlData } = supabase.storage
    .from('supabase266947862317805568_game_icons')
    .getPublicUrl(data.path);
  
  return urlData.publicUrl;
}

export async function deleteIconFile(url: string) {
  // 从 URL 中提取文件路径
  const path = url.split('/').slice(-2).join('/');
  
  const { error } = await supabase.storage
    .from('supabase266947862317805568_game_icons')
    .remove([path]);
  
  if (error) throw error;
}
