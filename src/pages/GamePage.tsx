import { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Phaser from 'phaser';
import { GameScene } from '@/game/GameScene';
import { useAuth } from '@/context/AuthContext';
import { LEVELS, PRESET_ICON_NAMES } from '@/config/gameConfig';
import { upsertGameProgress } from '@/db/api';
import { achievementManager } from '@/utils/AchievementManager';
import { updateLocalProgress, isFirstMerge, setFirstMergeFlag } from '@/utils/localStorage';
import { audioManager } from '@/utils/AudioManager';
import { Pause, Home } from 'lucide-react';
import type { GameMode } from '@/types/types';

export default function GamePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isGuest } = useAuth();
  const gameRef = useRef<Phaser.Game | null>(null);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationName, setCelebrationName] = useState('');

  // 监控庆祝特效状态
  useEffect(() => {
    console.log('🎊 showCelebration 状态变化:', showCelebration, '名称:', celebrationName);
  }, [showCelebration, celebrationName]);

  const state = location.state as { 
    mode: GameMode; 
    currentLevel: number; 
    totalScore: number; 
    customIconUrls?: Record<number, string>;
    gridState?: (number | null)[][];
  };
  const mode = state?.mode || 'preset';
  const currentLevel = state?.currentLevel || 1;
  const totalScore = state?.totalScore || 0;
  const customIconUrls = state?.customIconUrls || {};
  const gridState = state?.gridState;

  const levelConfig = LEVELS[currentLevel - 1];

  useEffect(() => {
    setScore(totalScore);

    // 加载用户成就数据
    if (user) {
      achievementManager.loadAchievements(user.id).catch((error) => {
        console.error('加载成就数据失败:', error);
      });
    }

    // 计算游戏画布大小（适配移动端）
    const maxWidth = Math.min(window.innerWidth - 32, 600);
    const gameSize = Math.min(maxWidth, 600);

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      width: gameSize,
      height: gameSize,
      parent: 'phaser-game',
      backgroundColor: '#ffffff',
      scene: GameScene,
    };

    gameRef.current = new Phaser.Game(config);

    gameRef.current.scene.start('GameScene', {
      mode,
      currentLevel,
      score: totalScore,
      customIconUrls,
      gridState, // 传递网格状态
      onScoreChange: (newScore: number) => {
        setScore(newScore);
        
        // 检查是否达到目标分数
        if (newScore >= levelConfig.targetScore) {
          handleLevelComplete(newScore);
        }
      },
      onGameOver: () => {
        handleGameOver();
      },
      onFirstMerge: async (level: number) => {
        console.log('🎉 onFirstMerge 被调用，等级:', level);
        
        // 只在首次合成时显示庆祝特效
        const isFirst = isFirstMerge(level);
        console.log('是否首次合成:', isFirst);
        
        if (isFirst) {
          setFirstMergeFlag(level);
          
          // 播放庆祝音效
          audioManager.playCelebration();
          
          // 获取图标名称
          const iconName = PRESET_ICON_NAMES[`lv${level}` as keyof typeof PRESET_ICON_NAMES] || `LV${level}`;
          console.log('图标名称:', iconName);
          
          setCelebrationName(iconName);
          setShowCelebration(true);
          console.log('✅ 显示庆祝特效');
          
          // 检查并解锁合成成就
          if (user) {
            try {
              const achievementName = await achievementManager.checkMergeAchievements(
                user.id,
                level
              );
              if (achievementName) {
                console.log('🏆 解锁合成成就:', achievementName);
              }
            } catch (error) {
              console.error('检查合成成就失败:', error);
            }
          }
          
          // 2 秒后自动关闭
          setTimeout(() => {
            setShowCelebration(false);
            console.log('❌ 关闭庆祝特效');
          }, 2000);
        }
      },
    });

    return () => {
      gameRef.current?.destroy(true);
    };
  }, []);

  const handleLevelComplete = async (finalScore: number) => {
    // 播放关卡完成音效
    audioManager.playLevelComplete();
    
    // 获取当前网格状态
    const scene = gameRef.current?.scene.getScene('GameScene') as GameScene;
    const currentGridState = scene?.getGridState();

    // 保存进度
    if (user) {
      try {
        await upsertGameProgress(user.id, mode, currentLevel + 1, finalScore);
        
        // 检查并解锁关卡成就
        const newAchievements = await achievementManager.checkLevelAchievements(
          user.id,
          currentLevel
        );
        
        // 如果解锁了新成就，显示提示
        if (newAchievements.length > 0) {
          console.log('🏆 解锁新成就:', newAchievements.join(', '));
          // TODO: 可以添加成就解锁的视觉提示
        }
      } catch (error) {
        console.error('保存进度失败:', error);
      }
    } else if (isGuest) {
      updateLocalProgress(mode, currentLevel + 1, finalScore);
    }

    // 显示胜利弹窗，传递网格状态和自定义图标
    setTimeout(() => {
      navigate('/level-complete', {
        state: {
          mode,
          currentLevel,
          nextLevel: currentLevel + 1,
          score: finalScore,
          gridState: currentGridState, // 传递网格状态到下一关
          customIconUrls, // 传递自定义图标
        },
      });
    }, 500);
  };

  const handleGameOver = () => {
    // 计算上一关的分数（回退到上一关）
    const previousLevel = Math.max(1, currentLevel - 1);
    let previousScore = 0;
    
    // 计算前 previousLevel - 1 关的总分
    for (let i = 0; i < previousLevel - 1; i++) {
      previousScore += LEVELS[i].targetScore;
    }
    
    // 显示失败弹窗
    setTimeout(() => {
      navigate('/game-over', {
        state: {
          mode,
          currentLevel: previousLevel, // 回退到上一关
          score: previousScore, // 使用上一关的分数
          customIconUrls, // 传递自定义图标
        },
      });
    }, 500);
  };

  const handlePause = () => {
    setIsPaused(true);
    gameRef.current?.scene.pause('GameScene');
  };

  const handleResume = () => {
    setIsPaused(false);
    gameRef.current?.scene.resume('GameScene');
  };

  const handleQuit = () => {
    navigate('/menu');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-blue-50 to-orange-100 flex flex-col items-center justify-center p-4">
      {/* 顶部信息栏 */}
      <div className="w-full max-w-2xl mb-4">
        <div className="bg-white rounded-xl shadow-lg p-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={handleQuit}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="返回主菜单"
            >
              <Home className="w-5 h-5 text-gray-600" />
            </button>
            <div className="text-sm text-gray-600">
              第 {currentLevel} 关
            </div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-500">{score}</div>
            <div className="text-xs text-gray-500">/ {levelConfig.targetScore}</div>
          </div>
          
          <button
            onClick={handlePause}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            title="暂停"
          >
            <Pause className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>

      {/* 游戏画布 */}
      <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div id="phaser-game" />
      </div>

      {/* 暂停弹窗 */}
      {isPaused && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-sm w-full mx-4">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">游戏暂停</h2>
            <div className="space-y-3">
              <button
                onClick={handleResume}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-lg transition-colors"
              >
                继续游戏
              </button>
              <button
                onClick={handleQuit}
                className="w-full bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-3 rounded-lg transition-colors"
              >
                返回主菜单
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 首次合成庆祝动画 */}
      {showCelebration && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 pointer-events-none">
          <div className="text-center animate-bounce">
            <div className="text-8xl mb-4">🎉</div>
            <div className="text-4xl font-bold text-white mb-2">恭喜合成</div>
            <div className="text-3xl font-bold text-yellow-300">{celebrationName}</div>
          </div>
        </div>
      )}
    </div>
  );
}
