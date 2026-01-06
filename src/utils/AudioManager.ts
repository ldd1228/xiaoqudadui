import * as Tone from 'tone';

/**
 * 音频管理器 - 使用 Tone.js 生成程序化音效
 */
class AudioManager {
  private static instance: AudioManager;
  private initialized = false;
  private bgmPlayer: Tone.Player | null = null;
  private bgmLoop: Tone.Loop | null = null;

  // 音量设置
  private bgmVolume = 0.15;
  private sfxVolume = 0.3;
  private gameVolume = 0.25;

  // 静音状态
  private bgmMuted = false;
  private sfxMuted = false;

  private constructor() {
    // 从 localStorage 加载设置
    this.loadSettings();
  }

  static getInstance(): AudioManager {
    if (!AudioManager.instance) {
      AudioManager.instance = new AudioManager();
    }
    return AudioManager.instance;
  }

  /**
   * 初始化音频系统（需要用户交互后调用）
   */
  async init() {
    if (this.initialized) return;

    try {
      await Tone.start();
      console.log('音频系统已初始化');
      this.initialized = true;
      
      // 启动背景音乐
      if (!this.bgmMuted) {
        this.startBGM();
      }
    } catch (error) {
      console.error('音频系统初始化失败:', error);
    }
  }

  /**
   * 加载设置
   */
  private loadSettings() {
    const bgmMuted = localStorage.getItem('bgmMuted');
    const sfxMuted = localStorage.getItem('sfxMuted');
    const bgmVolume = localStorage.getItem('bgmVolume');
    const sfxVolume = localStorage.getItem('sfxVolume');

    if (bgmMuted !== null) this.bgmMuted = bgmMuted === 'true';
    if (sfxMuted !== null) this.sfxMuted = sfxMuted === 'true';
    if (bgmVolume !== null) this.bgmVolume = parseFloat(bgmVolume);
    if (sfxVolume !== null) this.sfxVolume = parseFloat(sfxVolume);
  }

  /**
   * 保存设置
   */
  private saveSettings() {
    localStorage.setItem('bgmMuted', String(this.bgmMuted));
    localStorage.setItem('sfxMuted', String(this.sfxMuted));
    localStorage.setItem('bgmVolume', String(this.bgmVolume));
    localStorage.setItem('sfxVolume', String(this.sfxVolume));
  }

  /**
   * 启动背景音乐
   */
  private startBGM() {
    if (!this.initialized || this.bgmMuted) return;

    // 创建简单的背景音乐循环
    const synth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'sine' },
      envelope: {
        attack: 0.1,
        decay: 0.2,
        sustain: 0.3,
        release: 0.5,
      },
    }).toDestination();

    synth.volume.value = Tone.gainToDb(this.bgmVolume);

    // 简单的旋律循环
    const melody = [
      { time: '0:0', note: 'C4', duration: '4n' },
      { time: '0:1', note: 'E4', duration: '4n' },
      { time: '0:2', note: 'G4', duration: '4n' },
      { time: '0:3', note: 'E4', duration: '4n' },
      { time: '1:0', note: 'D4', duration: '4n' },
      { time: '1:1', note: 'F4', duration: '4n' },
      { time: '1:2', note: 'A4', duration: '4n' },
      { time: '1:3', note: 'F4', duration: '4n' },
    ];

    this.bgmLoop = new Tone.Loop((time) => {
      melody.forEach((note) => {
        synth.triggerAttackRelease(note.note, note.duration, time + Tone.Time(note.time).toSeconds());
      });
    }, '2m');

    this.bgmLoop.start(0);
    Tone.Transport.start();
  }

  /**
   * 停止背景音乐
   */
  private stopBGM() {
    if (this.bgmLoop) {
      this.bgmLoop.stop();
      this.bgmLoop.dispose();
      this.bgmLoop = null;
    }
    Tone.Transport.stop();
  }

  /**
   * UI 音效 - 按钮点击
   */
  playClick() {
    if (!this.initialized || this.sfxMuted) return;

    const synth = new Tone.Synth({
      oscillator: { type: 'sine' },
      envelope: { attack: 0.001, decay: 0.1, sustain: 0, release: 0.1 },
    }).toDestination();

    synth.volume.value = Tone.gainToDb(this.sfxVolume);
    synth.triggerAttackRelease('C5', '32n');
  }

  /**
   * UI 音效 - 页面切换
   */
  playPageTransition() {
    if (!this.initialized || this.sfxMuted) return;

    const synth = new Tone.Synth({
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.01, decay: 0.2, sustain: 0, release: 0.2 },
    }).toDestination();

    synth.volume.value = Tone.gainToDb(this.sfxVolume);
    synth.triggerAttackRelease('E5', '16n');
  }

  /**
   * 游戏音效 - 放置方块
   */
  playPlace() {
    if (!this.initialized || this.sfxMuted) return;

    const synth = new Tone.MembraneSynth({
      pitchDecay: 0.05,
      octaves: 2,
      oscillator: { type: 'sine' },
      envelope: { attack: 0.001, decay: 0.1, sustain: 0, release: 0.1 },
    }).toDestination();

    synth.volume.value = Tone.gainToDb(this.gameVolume);
    synth.triggerAttackRelease('C2', '32n');
  }

  /**
   * 游戏音效 - 合成成功（根据等级调整音调）
   */
  playMerge(level: number) {
    if (!this.initialized || this.sfxMuted) return;

    const notes = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'];
    const note = notes[Math.min(level - 1, notes.length - 1)];

    const synth = new Tone.Synth({
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.01, decay: 0.2, sustain: 0.1, release: 0.3 },
    }).toDestination();

    synth.volume.value = Tone.gainToDb(this.gameVolume);
    synth.triggerAttackRelease(note, '8n');
  }

  /**
   * 游戏音效 - 关卡完成
   */
  playLevelComplete() {
    if (!this.initialized || this.sfxMuted) return;

    const synth = new Tone.PolySynth(Tone.Synth).toDestination();
    synth.volume.value = Tone.gainToDb(this.gameVolume);

    const now = Tone.now();
    synth.triggerAttackRelease('C5', '8n', now);
    synth.triggerAttackRelease('E5', '8n', now + 0.1);
    synth.triggerAttackRelease('G5', '8n', now + 0.2);
    synth.triggerAttackRelease('C6', '4n', now + 0.3);
  }

  /**
   * 游戏音效 - 游戏失败
   */
  playGameOver() {
    if (!this.initialized || this.sfxMuted) return;

    const synth = new Tone.Synth({
      oscillator: { type: 'sawtooth' },
      envelope: { attack: 0.01, decay: 0.3, sustain: 0, release: 0.3 },
    }).toDestination();

    synth.volume.value = Tone.gainToDb(this.gameVolume);

    const now = Tone.now();
    synth.triggerAttackRelease('E4', '8n', now);
    synth.triggerAttackRelease('D4', '8n', now + 0.15);
    synth.triggerAttackRelease('C4', '4n', now + 0.3);
  }

  /**
   * 游戏音效 - 首次合成庆祝
   */
  playCelebration() {
    if (!this.initialized || this.sfxMuted) return;

    const synth = new Tone.PolySynth(Tone.Synth).toDestination();
    synth.volume.value = Tone.gainToDb(this.gameVolume);

    const melody = [
      { note: 'C5', time: 0 },
      { note: 'E5', time: 0.1 },
      { note: 'G5', time: 0.2 },
      { note: 'C6', time: 0.3 },
      { note: 'G5', time: 0.4 },
      { note: 'C6', time: 0.5 },
    ];

    const now = Tone.now();
    melody.forEach(({ note, time }) => {
      synth.triggerAttackRelease(note, '16n', now + time);
    });
  }

  /**
   * 切换背景音乐静音
   */
  toggleBGM() {
    this.bgmMuted = !this.bgmMuted;
    this.saveSettings();

    if (this.bgmMuted) {
      this.stopBGM();
    } else if (this.initialized) {
      this.startBGM();
    }

    return !this.bgmMuted;
  }

  /**
   * 切换音效静音
   */
  toggleSFX() {
    this.sfxMuted = !this.sfxMuted;
    this.saveSettings();
    return !this.sfxMuted;
  }

  /**
   * 设置背景音乐音量
   */
  setBGMVolume(volume: number) {
    this.bgmVolume = Math.max(0, Math.min(1, volume));
    this.saveSettings();

    // 更新当前播放的音量
    if (this.bgmLoop) {
      this.stopBGM();
      if (!this.bgmMuted) {
        this.startBGM();
      }
    }
  }

  /**
   * 设置音效音量
   */
  setSFXVolume(volume: number) {
    this.sfxVolume = Math.max(0, Math.min(1, volume));
    this.gameVolume = this.sfxVolume * 0.83; // 游戏音效稍微小一点
    this.saveSettings();
  }

  /**
   * 获取当前设置
   */
  getSettings() {
    return {
      bgmMuted: this.bgmMuted,
      sfxMuted: this.sfxMuted,
      bgmVolume: this.bgmVolume,
      sfxVolume: this.sfxVolume,
      initialized: this.initialized,
    };
  }

  /**
   * 清理资源
   */
  dispose() {
    this.stopBGM();
    this.initialized = false;
  }
}

export const audioManager = AudioManager.getInstance();
