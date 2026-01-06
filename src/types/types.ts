// 用户角色
export type UserRole = 'user' | 'admin';

// 游戏模式
export type GameMode = 'preset' | 'custom';

// 用户资料
export interface Profile {
  id: string;
  phone: string | null;
  nickname: string | null;
  avatar_url: string | null;
  role: UserRole;
  created_at: string;
}

// 游戏进度
export interface GameProgress {
  id: string;
  user_id: string | null;
  mode: GameMode;
  current_level: number;
  total_score: number;
  updated_at: string;
}

// 自定义图标
export interface CustomIcon {
  id: string;
  user_id: string;
  icon_url: string;
  level?: number; // 1-8，对应游戏等级
  created_at: string;
}

// 图标套装
export interface IconSet {
  id: string;
  user_id: string;
  name: string;
  icon_ids: Record<string, string>; // {lv1: uuid, lv2: uuid, ...}
  is_default: boolean;
  usage_count: number;
  created_at: string;
}

// 好友关系
export interface Friend {
  id: string;
  user_id: string;
  friend_id: string;
  friend_nickname: string | null;
  friend_phone: string | null;
  created_at: string;
}

// 成就
export interface Achievement {
  id: string;
  user_id: string;
  achievement_id: string;
  unlocked_at: string;
}

// 分享记录
export interface ShareRecord {
  id: string;
  user_id: string;
  set_id: string;
  share_code: string;
  receive_count: number;
  max_receives: number;
  expires_at: string;
  created_at: string;
}

// 成就定义
export interface AchievementDefinition {
  id: string;
  name: string;
  description: string;
  icon: string;
  condition: (data: any) => boolean;
}

// 关卡配置
export interface LevelConfig {
  level: number;
  targetScore: number;
  obstacles?: Array<{ x: number; y: number }>;
}

// 游戏状态
export interface GameState {
  grid: (number | null)[][]; // 6x6 网格，存储图标等级
  score: number;
  currentLevel: number;
  mode: GameMode;
  isPlaying: boolean;
  isPaused: boolean;
}

// 本地存储数据（游客模式）
export interface LocalGameData {
  progress: {
    preset: { currentLevel: number; totalScore: number };
    custom: { currentLevel: number; totalScore: number };
  };
  customIcons: Array<{
    id: string;
    imageData: string; // base64
    level: number;
    name: string | null;
  }>;
  iconSets: Array<{
    id: string;
    name: string;
    iconIds: Record<string, string>;
    isDefault: boolean;
  }>;
  achievements: string[];
}
