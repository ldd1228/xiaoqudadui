import Phaser from 'phaser';
import { GAME_CONFIG, LEVEL_SCORES, PRESET_ICONS } from '@/config/gameConfig';
import type { GameMode } from '@/types/types';
import { audioManager } from '@/utils/AudioManager';

export class GameScene extends Phaser.Scene {
  private grid: (number | null)[][] = [];
  private tiles: (Phaser.GameObjects.Image | null)[][] = [];
  private score = 0;
  private currentLevel = 1;
  private mode: GameMode = 'preset';
  private customIconUrls: Record<number, string> = {};
  private isAnimating = false;
  private onScoreChange?: (score: number) => void;
  private onLevelComplete?: () => void;
  private onGameOver?: () => void;
  private onFirstMerge?: (level: number) => void;

  constructor() {
    super({ key: 'GameScene' });
  }

  init(data: {
    mode: GameMode;
    currentLevel: number;
    score: number;
    customIconUrls?: Record<number, string>;
    gridState?: (number | null)[][];
    onScoreChange?: (score: number) => void;
    onLevelComplete?: () => void;
    onGameOver?: () => void;
    onFirstMerge?: (level: number) => void;
  }) {
    this.mode = data.mode;
    this.currentLevel = data.currentLevel;
    this.score = data.score;
    this.customIconUrls = data.customIconUrls || {};
    this.onScoreChange = data.onScoreChange;
    this.onLevelComplete = data.onLevelComplete;
    this.onGameOver = data.onGameOver;
    this.onFirstMerge = data.onFirstMerge;
    
    // 如果有传入的网格状态，使用它
    if (data.gridState) {
      this.grid = data.gridState.map(row => [...row]);
    }
  }

  preload() {
    // 加载预置图标
    for (let i = 1; i <= 8; i++) {
      const key = `preset_lv${i}`;
      const url = PRESET_ICONS[`lv${i}` as keyof typeof PRESET_ICONS];
      this.load.image(key, url);
    }

    // 加载自定义图标
    if (this.mode === 'custom') {
      for (let i = 1; i <= 8; i++) {
        if (this.customIconUrls[i]) {
          const key = `custom_lv${i}`;
          this.load.image(key, this.customIconUrls[i]);
        }
      }
    }
  }

  create() {
    // 初始化网格（如果还没有网格状态）
    if (this.grid.length === 0) {
      this.initializeGrid();
    } else {
      // 如果有网格状态，只初始化 tiles 数组
      this.tiles = Array(GAME_CONFIG.GRID_SIZE)
        .fill(null)
        .map(() => Array(GAME_CONFIG.GRID_SIZE).fill(null));
    }
    
    // 创建瓦片显示
    this.createTiles();
    
    // 添加输入监听
    this.setupInput();
    
    // 如果有网格状态，直接更新显示；否则生成初始图标
    if (this.grid.some(row => row.some(cell => cell !== null))) {
      this.updateTiles();
    } else {
      this.spawnInitialTiles();
    }
  }

  // 获取当前网格状态（供外部调用）
  public getGridState(): (number | null)[][] {
    return this.grid.map(row => [...row]);
  }

  private initializeGrid() {
    this.grid = Array(GAME_CONFIG.GRID_SIZE)
      .fill(null)
      .map(() => Array(GAME_CONFIG.GRID_SIZE).fill(null));
    
    this.tiles = Array(GAME_CONFIG.GRID_SIZE)
      .fill(null)
      .map(() => Array(GAME_CONFIG.GRID_SIZE).fill(null));
  }

  private createTiles() {
    // 根据画布大小动态计算单元格大小
    const canvasWidth = this.scale.width;
    const padding = 20;
    const spacing = 10;
    const totalSpacing = spacing * (GAME_CONFIG.GRID_SIZE - 1);
    const cellSize = Math.floor((canvasWidth - padding * 2 - totalSpacing) / GAME_CONFIG.GRID_SIZE);
    
    const startX = padding + cellSize / 2;
    const startY = padding + cellSize / 2;
    const cellSpacing = cellSize + spacing;

    for (let row = 0; row < GAME_CONFIG.GRID_SIZE; row++) {
      for (let col = 0; col < GAME_CONFIG.GRID_SIZE; col++) {
        const x = startX + col * cellSpacing;
        const y = startY + row * cellSpacing;
        
        // 绘制网格背景
        const bg = this.add.rectangle(x, y, cellSize, cellSize, 0xf0f0f0);
        bg.setStrokeStyle(2, 0xcccccc);
      }
    }
  }

  private setupInput() {
    // 添加滑动检测
    let startX = 0;
    let startY = 0;

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.isAnimating) return;
      startX = pointer.x;
      startY = pointer.y;
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (this.isAnimating) return;
      
      const deltaX = pointer.x - startX;
      const deltaY = pointer.y - startY;
      
      // 判断滑动方向
      if (Math.abs(deltaX) > GAME_CONFIG.SWIPE_THRESHOLD || Math.abs(deltaY) > GAME_CONFIG.SWIPE_THRESHOLD) {
        if (Math.abs(deltaX) > Math.abs(deltaY)) {
          // 水平滑动
          if (deltaX > 0) {
            this.swipe('right');
          } else {
            this.swipe('left');
          }
        } else {
          // 垂直滑动
          if (deltaY > 0) {
            this.swipe('down');
          } else {
            this.swipe('up');
          }
        }
      }
    });

    // 添加键盘支持
    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      if (this.isAnimating) return;
      
      switch (event.key) {
        case 'ArrowUp':
          this.swipe('up');
          break;
        case 'ArrowDown':
          this.swipe('down');
          break;
        case 'ArrowLeft':
          this.swipe('left');
          break;
        case 'ArrowRight':
          this.swipe('right');
          break;
      }
    });
  }

  private spawnInitialTiles() {
    // 生成 2-3 个初始 LV1 图标
    const numInitial = Phaser.Math.Between(2, 3);
    for (let i = 0; i < numInitial; i++) {
      this.spawnRandomTile();
    }
  }

  private swipe(direction: 'up' | 'down' | 'left' | 'right') {
    this.isAnimating = true;
    
    const moved = this.moveAndMerge(direction);
    
    if (moved) {
      // 生成新图标
      this.time.delayedCall(200, () => {
        this.spawnRandomTile();
        this.isAnimating = false;
        
        // 检查游戏状态
        this.checkGameState();
      });
    } else {
      this.isAnimating = false;
    }
  }

  private moveAndMerge(direction: 'up' | 'down' | 'left' | 'right'): boolean {
    let moved = false;
    const newGrid = this.grid.map(row => [...row]);
    
    // 根据方向处理网格
    const processLine = (line: (number | null)[]): (number | null)[] => {
      // 移除空值
      const filtered = line.filter(val => val !== null);
      const result: (number | null)[] = [];
      
      let i = 0;
      while (i < filtered.length) {
        if (i < filtered.length - 1 && filtered[i] === filtered[i + 1] && filtered[i]! < GAME_CONFIG.MAX_LEVEL) {
          // 合并
          const newLevel = filtered[i]! + 1;
          result.push(newLevel);
          
          console.log('🔄 合成成功，新等级:', newLevel);
          
          // 播放合成音效
          audioManager.playMerge(newLevel);
          
          // 增加分数
          this.addScore(LEVEL_SCORES[newLevel]);
          
          // 触发首次合成事件
          if (this.onFirstMerge) {
            console.log('📢 调用 onFirstMerge 回调');
            this.onFirstMerge(newLevel);
          } else {
            console.warn('⚠️ onFirstMerge 回调未定义');
          }
          
          i += 2;
          moved = true;
        } else {
          result.push(filtered[i]!);
          i++;
        }
      }
      
      // 填充空值
      while (result.length < GAME_CONFIG.GRID_SIZE) {
        result.push(null);
      }
      
      return result;
    };

    // 处理每一行或列
    if (direction === 'left' || direction === 'right') {
      for (let row = 0; row < GAME_CONFIG.GRID_SIZE; row++) {
        let line = newGrid[row];
        if (direction === 'right') {
          line = line.reverse();
        }
        line = processLine(line);
        if (direction === 'right') {
          line = line.reverse();
        }
        newGrid[row] = line;
        
        if (JSON.stringify(newGrid[row]) !== JSON.stringify(this.grid[row])) {
          moved = true;
        }
      }
    } else {
      for (let col = 0; col < GAME_CONFIG.GRID_SIZE; col++) {
        let line = newGrid.map(row => row[col]);
        if (direction === 'down') {
          line = line.reverse();
        }
        line = processLine(line);
        if (direction === 'down') {
          line = line.reverse();
        }
        for (let row = 0; row < GAME_CONFIG.GRID_SIZE; row++) {
          newGrid[row][col] = line[row];
        }
        
        const oldLine = this.grid.map(row => row[col]);
        if (JSON.stringify(line) !== JSON.stringify(oldLine)) {
          moved = true;
        }
      }
    }

    if (moved) {
      this.grid = newGrid;
      this.updateTiles();
    }

    return moved;
  }

  private spawnRandomTile() {
    const emptyPositions: [number, number][] = [];
    for (let row = 0; row < GAME_CONFIG.GRID_SIZE; row++) {
      for (let col = 0; col < GAME_CONFIG.GRID_SIZE; col++) {
        if (this.grid[row][col] === null) {
          emptyPositions.push([row, col]);
        }
      }
    }

    if (emptyPositions.length === 0) return;

    const [row, col] = Phaser.Utils.Array.GetRandom(emptyPositions);
    this.grid[row][col] = 1; // LV1
    this.updateTiles();
  }

  private updateTiles() {
    // 根据画布大小动态计算单元格大小
    const canvasWidth = this.scale.width;
    const padding = 20;
    const spacing = 10;
    const totalSpacing = spacing * (GAME_CONFIG.GRID_SIZE - 1);
    const cellSize = Math.floor((canvasWidth - padding * 2 - totalSpacing) / GAME_CONFIG.GRID_SIZE);
    
    const startX = padding + cellSize / 2;
    const startY = padding + cellSize / 2;
    const cellSpacing = cellSize + spacing;

    for (let row = 0; row < GAME_CONFIG.GRID_SIZE; row++) {
      for (let col = 0; col < GAME_CONFIG.GRID_SIZE; col++) {
        const level = this.grid[row][col];
        const x = startX + col * cellSpacing;
        const y = startY + row * cellSpacing;

        // 移除旧瓦片
        if (this.tiles[row][col]) {
          this.tiles[row][col]?.destroy();
          this.tiles[row][col] = null;
        }

        // 创建新瓦片
        if (level !== null) {
          const key = this.mode === 'preset' ? `preset_lv${level}` : `custom_lv${level}`;
          
          // 检查纹理是否存在
          if (!this.textures.exists(key)) {
            console.error(`纹理不存在: ${key}`);
            continue;
          }
          
          const tile = this.add.image(x, y, key);
          
          // 确保图标居中
          tile.setOrigin(0.5, 0.5);
          
          // 计算缩放比例（保持宽高比）
          const texture = tile.texture;
          const frame = tile.frame;
          const originalWidth = frame.width;
          const originalHeight = frame.height;
          const scale = cellSize / Math.max(originalWidth, originalHeight);
          
          this.tiles[row][col] = tile;

          // 添加弹入动画（从 0 缩放到目标大小）
          tile.setScale(0);
          this.tweens.add({
            targets: tile,
            scaleX: scale,
            scaleY: scale,
            duration: 200,
            ease: 'Back.easeOut',
          });
        }
      }
    }
  }

  private addScore(points: number) {
    this.score += points;
    if (this.onScoreChange) {
      this.onScoreChange(this.score);
    }
  }

  private checkGameState() {
    // 检查是否胜利
    // 这里简化处理，实际应该检查关卡目标分数
    
    // 检查是否失败（无法移动）
    if (!this.canMove()) {
      // 播放游戏失败音效
      audioManager.playGameOver();
      
      if (this.onGameOver) {
        this.onGameOver();
      }
    }
  }

  private canMove(): boolean {
    // 检查是否有空格
    for (let row = 0; row < GAME_CONFIG.GRID_SIZE; row++) {
      for (let col = 0; col < GAME_CONFIG.GRID_SIZE; col++) {
        if (this.grid[row][col] === null) return true;
      }
    }

    // 检查是否有相邻的相同等级
    for (let row = 0; row < GAME_CONFIG.GRID_SIZE; row++) {
      for (let col = 0; col < GAME_CONFIG.GRID_SIZE; col++) {
        const current = this.grid[row][col];
        if (current === null) continue;

        // 检查右边
        if (col < GAME_CONFIG.GRID_SIZE - 1 && this.grid[row][col + 1] === current) return true;
        // 检查下边
        if (row < GAME_CONFIG.GRID_SIZE - 1 && this.grid[row + 1][col] === current) return true;
      }
    }

    return false;
  }
}
