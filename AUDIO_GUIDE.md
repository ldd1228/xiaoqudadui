# 音效系统使用指南

## 概述

游戏已集成完整的音乐和音效系统，使用 Tone.js 进行程序化音效合成，无需外部音频文件。

## 功能特点

### 1. 音效类型

#### 背景音乐（BGM）
- 简单的旋律循环
- 音量：0.15（最低）
- 自动循环播放

#### UI 音效
- **按钮点击**：清脆的点击声
- **页面切换**：柔和的过渡音
- 音量：0.3（最高）

#### 游戏音效
- **合成成功**：根据等级递增的音调（C4 → C5）
- **关卡完成**：上升音阶（C5 → E5 → G5 → C6）
- **游戏失败**：下降音阶（E4 → D4 → C4）
- **首次合成庆祝**：欢快的旋律
- 音量：0.25（中等）

### 2. 控制界面

#### 音效设置按钮
- 位置：右上角
- 图标：🔊（开启）/ 🔇（关闭）
- 点击展开设置面板

#### 设置面板
- **背景音乐**：独立开关 + 音量滑块（0-0.3）
- **游戏音效**：独立开关 + 音量滑块（0-0.5）
- 设置自动保存到 localStorage

### 3. 自动初始化

音频系统需要用户交互才能启动（浏览器限制）：
- 首次点击页面任意位置时自动初始化
- 初始化后背景音乐自动开始播放（如果未静音）

## 使用方法

### 在代码中调用音效

```typescript
import { audioManager } from '@/utils/AudioManager';

// UI 音效
audioManager.playClick();           // 按钮点击
audioManager.playPageTransition();  // 页面切换

// 游戏音效
audioManager.playMerge(level);      // 合成成功（level: 1-8）
audioManager.playLevelComplete();   // 关卡完成
audioManager.playGameOver();        // 游戏失败
audioManager.playCelebration();     // 首次合成庆祝

// 控制背景音乐
audioManager.toggleBGM();           // 切换静音
audioManager.setBGMVolume(0.2);     // 设置音量

// 控制音效
audioManager.toggleSFX();           // 切换静音
audioManager.setSFXVolume(0.4);     // 设置音量
```

### 已集成的位置

1. **MenuPage**：所有按钮都有点击音效
2. **GameScene**：
   - 合成时播放音效（音调随等级递增）
   - 游戏失败时播放失败音效
3. **GamePage**：
   - 关卡完成时播放胜利音效
   - 首次合成时播放庆祝音效

## 音量层次设计

遵循游戏音效设计最佳实践：

```
UI 音效 (0.3) > 游戏音效 (0.25) > 背景音乐 (0.15)
```

- **UI 音效**：最响亮，提供即时反馈
- **游戏音效**：中等音量，强化游戏状态
- **背景音乐**：最轻柔，营造氛围不干扰

## 技术实现

### Tone.js 合成器

- **Synth**：基础音效（点击、合成）
- **PolySynth**：和弦音效（关卡完成、庆祝）
- **MembraneSynth**：低音音效（放置方块）

### 音符设计

- **合成音效**：C4, D4, E4, F4, G4, A4, B4, C5（对应 LV1-8）
- **关卡完成**：C5 → E5 → G5 → C6（大三和弦）
- **游戏失败**：E4 → D4 → C4（下行音阶）

## 注意事项

1. **浏览器限制**：音频必须在用户交互后才能播放
2. **性能优化**：使用程序化合成，无需加载音频文件
3. **设置持久化**：用户设置保存在 localStorage
4. **音效释放**：Tone.js 自动管理音频资源

## 未来扩展

可以轻松添加更多音效：

```typescript
// 在 AudioManager.ts 中添加新方法
playNewSound() {
  if (!this.initialized || this.sfxMuted) return;
  
  const synth = new Tone.Synth({
    oscillator: { type: 'sine' },
    envelope: { attack: 0.01, decay: 0.2, sustain: 0, release: 0.2 },
  }).toDestination();
  
  synth.volume.value = Tone.gainToDb(this.sfxVolume);
  synth.triggerAttackRelease('A4', '8n');
}
```

## 故障排除

### 音效不播放
1. 检查是否已初始化（点击页面任意位置）
2. 检查音效设置是否开启
3. 检查浏览器控制台是否有错误

### 音量太小/太大
1. 打开音效设置面板
2. 调整对应的音量滑块
3. 设置会自动保存

### 背景音乐不循环
- 背景音乐使用 Tone.Loop 自动循环
- 如果停止，尝试切换 BGM 开关
