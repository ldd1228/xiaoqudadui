import { create } from 'zustand';
import type { GameMode, GameState } from '@/types/types';
import { GAME_CONFIG, LEVELS } from '@/config/gameConfig';

interface GameStore extends GameState {
  // 动作
  setGrid: (grid: (number | null)[][]) => void;
  setScore: (score: number) => void;
  addScore: (points: number) => void;
  setCurrentLevel: (level: number) => void;
  setMode: (mode: GameMode) => void;
  setIsPlaying: (isPlaying: boolean) => void;
  setIsPaused: (isPaused: boolean) => void;
  resetGame: () => void;
  initializeGrid: () => void;
}

const createEmptyGrid = (): (number | null)[][] => {
  return Array(GAME_CONFIG.GRID_SIZE)
    .fill(null)
    .map(() => Array(GAME_CONFIG.GRID_SIZE).fill(null));
};

export const useGameStore = create<GameStore>((set, get) => ({
  // 初始状态
  grid: createEmptyGrid(),
  score: 0,
  currentLevel: 1,
  mode: 'preset',
  isPlaying: false,
  isPaused: false,

  // 动作
  setGrid: (grid) => set({ grid }),
  
  setScore: (score) => set({ score }),
  
  addScore: (points) => set((state) => ({ score: state.score + points })),
  
  setCurrentLevel: (level) => set({ currentLevel: level }),
  
  setMode: (mode) => set({ mode }),
  
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  
  setIsPaused: (isPaused) => set({ isPaused }),
  
  resetGame: () => set({
    grid: createEmptyGrid(),
    score: 0,
    currentLevel: 1,
    isPlaying: false,
    isPaused: false,
  }),
  
  initializeGrid: () => {
    const grid = createEmptyGrid();
    // 初始化时随机放置 2-3 个 LV1 图标
    const positions = [];
    for (let i = 0; i < GAME_CONFIG.GRID_SIZE; i++) {
      for (let j = 0; j < GAME_CONFIG.GRID_SIZE; j++) {
        positions.push([i, j]);
      }
    }
    
    // 随机选择 2-3 个位置
    const numInitial = Math.floor(Math.random() * 2) + 2; // 2 或 3
    for (let i = 0; i < numInitial; i++) {
      const randomIndex = Math.floor(Math.random() * positions.length);
      const [row, col] = positions.splice(randomIndex, 1)[0];
      grid[row][col] = 1; // LV1
    }
    
    set({ grid, isPlaying: true });
  },
}));

// 游戏逻辑辅助函数
export const gameLogic = {
  // 检查是否可以移动
  canMove: (grid: (number | null)[][]): boolean => {
    // 检查是否有空格
    for (let i = 0; i < GAME_CONFIG.GRID_SIZE; i++) {
      for (let j = 0; j < GAME_CONFIG.GRID_SIZE; j++) {
        if (grid[i][j] === null) return true;
      }
    }
    
    // 检查是否有相邻的相同等级图标
    for (let i = 0; i < GAME_CONFIG.GRID_SIZE; i++) {
      for (let j = 0; j < GAME_CONFIG.GRID_SIZE; j++) {
        const current = grid[i][j];
        if (current === null) continue;
        
        // 检查右边
        if (j < GAME_CONFIG.GRID_SIZE - 1 && grid[i][j + 1] === current) return true;
        // 检查下边
        if (i < GAME_CONFIG.GRID_SIZE - 1 && grid[i + 1][j] === current) return true;
      }
    }
    
    return false;
  },

  // 检查是否胜利
  checkWin: (score: number, level: number): boolean => {
    const levelConfig = LEVELS[level - 1];
    return score >= levelConfig.targetScore;
  },

  // 检查是否失败
  checkLose: (grid: (number | null)[][]): boolean => {
    return !gameLogic.canMove(grid);
  },

  // 获取随机空位置
  getRandomEmptyPosition: (grid: (number | null)[][]): [number, number] | null => {
    const emptyPositions: [number, number][] = [];
    for (let i = 0; i < GAME_CONFIG.GRID_SIZE; i++) {
      for (let j = 0; j < GAME_CONFIG.GRID_SIZE; j++) {
        if (grid[i][j] === null) {
          emptyPositions.push([i, j]);
        }
      }
    }
    
    if (emptyPositions.length === 0) return null;
    
    const randomIndex = Math.floor(Math.random() * emptyPositions.length);
    return emptyPositions[randomIndex];
  },
};
