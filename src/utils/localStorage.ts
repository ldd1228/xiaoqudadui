import type { LocalGameData } from '@/types/types';
import { STORAGE_KEYS } from '@/config/gameConfig';

/**
 * 获取本地游戏数据
 */
export function getLocalGameData(): LocalGameData | null {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.LOCAL_GAME_DATA);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('读取本地游戏数据失败:', error);
    return null;
  }
}

/**
 * 保存本地游戏数据
 */
export function saveLocalGameData(data: LocalGameData): void {
  try {
    localStorage.setItem(STORAGE_KEYS.LOCAL_GAME_DATA, JSON.stringify(data));
  } catch (error) {
    console.error('保存本地游戏数据失败:', error);
  }
}

/**
 * 清除本地游戏数据
 */
export function clearLocalGameData(): void {
  localStorage.removeItem(STORAGE_KEYS.LOCAL_GAME_DATA);
}

/**
 * 初始化本地游戏数据
 */
export function initializeLocalGameData(): LocalGameData {
  const data: LocalGameData = {
    progress: {
      preset: { currentLevel: 1, totalScore: 0 },
      custom: { currentLevel: 1, totalScore: 0 },
    },
    customIcons: [],
    iconSets: [],
    achievements: [],
  };
  saveLocalGameData(data);
  return data;
}

/**
 * 更新本地进度
 */
export function updateLocalProgress(
  mode: 'preset' | 'custom',
  currentLevel: number,
  totalScore: number
): void {
  const data = getLocalGameData() || initializeLocalGameData();
  data.progress[mode] = { currentLevel, totalScore };
  saveLocalGameData(data);
}

/**
 * 添加本地自定义图标
 */
export function addLocalCustomIcon(
  imageData: string,
  level: number,
  name: string | null
): void {
  const data = getLocalGameData() || initializeLocalGameData();
  data.customIcons.push({
    id: `local_${Date.now()}_${Math.random().toString(36).substring(7)}`,
    imageData,
    level,
    name,
  });
  saveLocalGameData(data);
}

/**
 * 删除本地自定义图标
 */
export function deleteLocalCustomIcon(id: string): void {
  const data = getLocalGameData();
  if (!data) return;
  
  data.customIcons = data.customIcons.filter((icon) => icon.id !== id);
  saveLocalGameData(data);
}

/**
 * 添加本地图标套装
 */
export function addLocalIconSet(
  name: string,
  iconIds: Record<string, string>,
  isDefault: boolean
): void {
  const data = getLocalGameData() || initializeLocalGameData();
  
  // 如果设为默认，取消其他套装的默认状态
  if (isDefault) {
    data.iconSets.forEach((set) => {
      set.isDefault = false;
    });
  }
  
  data.iconSets.push({
    id: `local_set_${Date.now()}_${Math.random().toString(36).substring(7)}`,
    name,
    iconIds,
    isDefault,
  });
  saveLocalGameData(data);
}

/**
 * 删除本地图标套装
 */
export function deleteLocalIconSet(id: string): void {
  const data = getLocalGameData();
  if (!data) return;
  
  data.iconSets = data.iconSets.filter((set) => set.id !== id);
  saveLocalGameData(data);
}

/**
 * 解锁本地成就
 */
export function unlockLocalAchievement(achievementId: string): void {
  const data = getLocalGameData() || initializeLocalGameData();
  if (!data.achievements.includes(achievementId)) {
    data.achievements.push(achievementId);
    saveLocalGameData(data);
  }
}

/**
 * 检查是否有本地游戏数据
 */
export function hasLocalGameData(): boolean {
  const data = getLocalGameData();
  if (!data) return false;
  
  return (
    data.progress.preset.currentLevel > 1 ||
    data.progress.custom.currentLevel > 1 ||
    data.customIcons.length > 0 ||
    data.iconSets.length > 0 ||
    data.achievements.length > 0
  );
}

/**
 * 设置游客模式
 */
export function setGuestMode(isGuest: boolean): void {
  if (isGuest) {
    localStorage.setItem(STORAGE_KEYS.GUEST_MODE, 'true');
  } else {
    localStorage.removeItem(STORAGE_KEYS.GUEST_MODE);
  }
}

/**
 * 检查是否是游客模式
 */
export function isGuestMode(): boolean {
  return localStorage.getItem(STORAGE_KEYS.GUEST_MODE) === 'true';
}

/**
 * 获取首次合成标记
 */
export function getFirstMergeFlags(): Record<number, boolean> {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.FIRST_MERGE_FLAGS);
    return data ? JSON.parse(data) : {};
  } catch (error) {
    return {};
  }
}

/**
 * 设置首次合成标记
 */
export function setFirstMergeFlag(level: number): void {
  const flags = getFirstMergeFlags();
  flags[level] = true;
  localStorage.setItem(STORAGE_KEYS.FIRST_MERGE_FLAGS, JSON.stringify(flags));
}

/**
 * 检查是否是首次合成
 */
export function isFirstMerge(level: number): boolean {
  const flags = getFirstMergeFlags();
  return !flags[level];
}
