import { unlockAchievement, getAchievements } from '@/db/api';
import { ACHIEVEMENTS } from '@/config/gameConfig';

/**
 * 成就管理器
 * 负责检查和解锁成就
 */
class AchievementManager {
  private unlockedAchievements: Set<string> = new Set();

  /**
   * 加载用户已解锁的成就
   */
  async loadAchievements(userId: string) {
    try {
      const achievements = await getAchievements(userId);
      this.unlockedAchievements = new Set(
        achievements.map((a) => a.achievement_id)
      );
    } catch (error) {
      console.error('加载成就失败:', error);
    }
  }

  /**
   * 检查是否已解锁
   */
  isUnlocked(achievementId: string): boolean {
    return this.unlockedAchievements.has(achievementId);
  }

  /**
   * 解锁成就
   */
  async unlock(userId: string, achievementId: string): Promise<boolean> {
    // 如果已解锁，跳过
    if (this.isUnlocked(achievementId)) {
      return false;
    }

    try {
      await unlockAchievement(userId, achievementId);
      this.unlockedAchievements.add(achievementId);
      console.log(`🏆 解锁成就: ${achievementId}`);
      return true;
    } catch (error) {
      console.error('解锁成就失败:', error);
      return false;
    }
  }

  /**
   * 检查并解锁关卡相关成就
   */
  async checkLevelAchievements(userId: string, level: number) {
    const newUnlocks: string[] = [];

    // 检查关卡成就
    if (level >= 10 && !this.isUnlocked('level_10')) {
      await this.unlock(userId, 'level_10');
      newUnlocks.push('十关勇士');
    }

    if (level >= 20 && !this.isUnlocked('level_20')) {
      await this.unlock(userId, 'level_20');
      newUnlocks.push('二十关英雄');
    }

    if (level >= 30 && !this.isUnlocked('level_30')) {
      await this.unlock(userId, 'level_30');
      newUnlocks.push('三十关传奇');
    }

    return newUnlocks;
  }

  /**
   * 检查并解锁合成相关成就
   */
  async checkMergeAchievements(userId: string, level: number) {
    const achievementId = `first_merge_lv${level}`;
    const achievement = ACHIEVEMENTS.find((a) => a.id === achievementId);

    if (achievement && !this.isUnlocked(achievementId)) {
      await this.unlock(userId, achievementId);
      return achievement.name;
    }

    return null;
  }

  /**
   * 检查并解锁好友相关成就
   */
  async checkFriendAchievements(userId: string) {
    if (!this.isUnlocked('add_first_friend')) {
      await this.unlock(userId, 'add_first_friend');
      return '社交达人';
    }
    return null;
  }

  /**
   * 检查并解锁图标相关成就
   */
  async checkIconAchievements(userId: string, type: 'upload' | 'create_set') {
    if (type === 'upload' && !this.isUnlocked('upload_first_icon')) {
      await this.unlock(userId, 'upload_first_icon');
      return '个性定制';
    }

    if (type === 'create_set' && !this.isUnlocked('create_first_set')) {
      await this.unlock(userId, 'create_first_set');
      return '套装收藏家';
    }

    return null;
  }

  /**
   * 检查并解锁分享相关成就
   */
  async checkShareAchievements(userId: string, shareCount: number) {
    if (shareCount >= 5 && !this.isUnlocked('share_5_times')) {
      await this.unlock(userId, 'share_5_times');
      return '分享达人';
    }
    return null;
  }

  /**
   * 获取所有成就的解锁状态
   */
  getAllAchievementsStatus() {
    return ACHIEVEMENTS.map((achievement) => ({
      ...achievement,
      unlocked: this.isUnlocked(achievement.id),
    }));
  }
}

// 导出单例
export const achievementManager = new AchievementManager();
