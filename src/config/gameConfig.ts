import type { LevelConfig, AchievementDefinition } from '@/types/types';

// 游戏配置
export const GAME_CONFIG = {
  GRID_SIZE: 5, // 改为 5x5 网格，增加难度
  CELL_SIZE: 80,
  SWIPE_THRESHOLD: 50,
  MAX_LEVEL: 8,
  MAX_CUSTOM_ICONS: 50,
  MAX_FRIENDS: 50,
  SHARE_EXPIRY_DAYS: 30,
  SHARE_MAX_RECEIVES: 50,
};

// 预置图标 URL（LV1-LV8）
export const PRESET_ICONS = {
  lv1: 'https://miaoda-conversation-file.cdn.bcebos.com/user-7uz12igtsmwy/conv-8r310b5d1b7k/20260107/file-8r38h34xee4g.jpg',
  lv2: 'https://miaoda-conversation-file.cdn.bcebos.com/user-7uz12igtsmwy/conv-8r310b5d1b7k/20260107/file-8r38k5mnpgqo.jpg',
  lv3: 'https://miaoda-conversation-file.cdn.bcebos.com/user-7uz12igtsmwy/conv-8r310b5d1b7k/20260107/file-8r38msc543k0.jpg',
  lv4: 'https://miaoda-conversation-file.cdn.bcebos.com/user-7uz12igtsmwy/conv-8r310b5d1b7k/20260107/file-8r38z2b2ce0w.jpg',
  lv5: 'https://miaoda-conversation-file.cdn.bcebos.com/user-7uz12igtsmwy/conv-8r310b5d1b7k/20260107/file-8r39198axx4w.jpg',
  lv6: 'https://miaoda-conversation-file.cdn.bcebos.com/user-7uz12igtsmwy/conv-8r310b5d1b7k/20260107/file-8r3ayj7d7xts.jpg',
  lv7: 'https://miaoda-conversation-file.cdn.bcebos.com/user-7uz12igtsmwy/conv-8r310b5d1b7k/20260107/file-8r3b2h9lbw1s.jpg',
  lv8: 'https://miaoda-conversation-file.cdn.bcebos.com/user-7uz12igtsmwy/conv-8r310b5d1b7k/20260107/file-8r3b921auh34.jpg',
};

// 预置图标名称
export const PRESET_ICON_NAMES = {
  lv1: '腊肠花',
  lv2: '镀锡铜',
  lv3: '亮晶晶',
  lv4: '银杏叶',
  lv5: '别睡了',
  lv6: '下西洋',
  lv7: '懒得动',
  lv8: '紫外线',
};

// 关卡配置（30 关）- 增加难度，分数跨度更大
export const LEVELS: LevelConfig[] = [
  { level: 1, targetScore: 150 },
  { level: 2, targetScore: 350 },
  { level: 3, targetScore: 600 },
  { level: 4, targetScore: 900 },
  { level: 5, targetScore: 1300 },
  { level: 6, targetScore: 1800 },
  { level: 7, targetScore: 2400 },
  { level: 8, targetScore: 3100 },
  { level: 9, targetScore: 3900 },
  { level: 10, targetScore: 4800 },
  { level: 11, targetScore: 5800 },
  { level: 12, targetScore: 6900 },
  { level: 13, targetScore: 8100 },
  { level: 14, targetScore: 9400 },
  { level: 15, targetScore: 10800 },
  { level: 16, targetScore: 12300 },
  { level: 17, targetScore: 13900 },
  { level: 18, targetScore: 15600 },
  { level: 19, targetScore: 17400 },
  { level: 20, targetScore: 19300 },
  { level: 21, targetScore: 21300 },
  { level: 22, targetScore: 23400 },
  { level: 23, targetScore: 25600 },
  { level: 24, targetScore: 27900 },
  { level: 25, targetScore: 30300 },
  { level: 26, targetScore: 32800 },
  { level: 27, targetScore: 35400 },
  { level: 28, targetScore: 38100 },
  { level: 29, targetScore: 40900 },
  { level: 30, targetScore: 43800 },
];

// 等级分数
export const LEVEL_SCORES: Record<number, number> = {
  1: 0,
  2: 2,
  3: 6,
  4: 14,
  5: 30,
  6: 62,
  7: 126,
  8: 254,
};

// 成就定义
export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first_play',
    name: '初次见面',
    description: '完成新手引导',
    icon: '👋',
    condition: () => true,
  },
  {
    id: 'first_merge_lv2',
    name: '初级合成师',
    description: '首次合成 LV2 图标',
    icon: '⭐',
    condition: () => true,
  },
  {
    id: 'first_merge_lv3',
    name: '中级合成师',
    description: '首次合成 LV3 图标',
    icon: '⭐⭐',
    condition: () => true,
  },
  {
    id: 'first_merge_lv4',
    name: '高级合成师',
    description: '首次合成 LV4 图标',
    icon: '⭐⭐⭐',
    condition: () => true,
  },
  {
    id: 'first_merge_lv5',
    name: '专家合成师',
    description: '首次合成 LV5 图标',
    icon: '🌟',
    condition: () => true,
  },
  {
    id: 'first_merge_lv6',
    name: '大师合成师',
    description: '首次合成 LV6 图标',
    icon: '🌟🌟',
    condition: () => true,
  },
  {
    id: 'first_merge_lv7',
    name: '宗师合成师',
    description: '首次合成 LV7 图标',
    icon: '🌟🌟🌟',
    condition: () => true,
  },
  {
    id: 'first_merge_lv8',
    name: '传奇合成师',
    description: '首次合成 LV8 图标',
    icon: '💎',
    condition: () => true,
  },
  {
    id: 'upload_first_icon',
    name: '个性定制',
    description: '上传第一张自定义图标',
    icon: '🎨',
    condition: () => true,
  },
  {
    id: 'create_first_set',
    name: '套装收藏家',
    description: '创建第一个图标套装',
    icon: '📦',
    condition: () => true,
  },
  {
    id: 'add_first_friend',
    name: '社交达人',
    description: '添加第一个好友',
    icon: '👥',
    condition: () => true,
  },
  {
    id: 'share_5_times',
    name: '分享达人',
    description: '分享 5 次套装',
    icon: '📤',
    condition: (data: { shareCount: number }) => data.shareCount >= 5,
  },
  {
    id: 'level_10',
    name: '十关勇士',
    description: '通过第 10 关',
    icon: '🏆',
    condition: (data: { level: number }) => data.level >= 10,
  },
  {
    id: 'level_20',
    name: '二十关英雄',
    description: '通过第 20 关',
    icon: '🏆🏆',
    condition: (data: { level: number }) => data.level >= 20,
  },
  {
    id: 'level_30',
    name: '三十关传奇',
    description: '通过第 30 关',
    icon: '👑',
    condition: (data: { level: number }) => data.level >= 30,
  },
];

// 音效配置
export const SOUNDS = {
  click: 'click',
  merge: 'merge',
  spawn: 'spawn',
  win: 'win',
  lose: 'lose',
  celebrate: 'celebrate',
};

// 本地存储键
export const STORAGE_KEYS = {
  GUEST_MODE: 'guest_mode',
  LOCAL_GAME_DATA: 'local_game_data',
  SOUND_ENABLED: 'sound_enabled',
  MUSIC_ENABLED: 'music_enabled',
  FIRST_MERGE_FLAGS: 'first_merge_flags',
};
