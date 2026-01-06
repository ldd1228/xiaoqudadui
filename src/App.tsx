import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { RouteGuard } from '@/components/common/RouteGuard';
import AudioSettings from '@/components/AudioSettings';

// Pages
import SplashPage from '@/pages/SplashPage';
import LoginPage from '@/pages/LoginPage';
import MigrateDataPage from '@/pages/MigrateDataPage';
import MenuPage from '@/pages/MenuPage';
import ProfileEditPage from '@/pages/ProfileEditPage';
import ModeSelectPage from '@/pages/ModeSelectPage';
import LevelMapPage from '@/pages/LevelMapPage';
import GamePage from '@/pages/GamePage';
import LevelCompletePage from '@/pages/LevelCompletePage';
import GameOverPage from '@/pages/GameOverPage';
import IconsPage from '@/pages/IconsPage';
import ReceiveIconSetPage from '@/pages/ReceiveIconSetPage';
import FriendsPage from '@/pages/FriendsPage';
import AchievementsPage from '@/pages/AchievementsPage';
import SettingsPage from '@/pages/SettingsPage';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <RouteGuard>
          {/* 全局音效设置 */}
          <AudioSettings />
          
          <Routes>
            {/* 启动页 */}
            <Route path="/" element={<SplashPage />} />
            
            {/* 公开路由 */}
            <Route path="/login" element={<LoginPage />} />
            
            {/* 数据迁移 */}
            <Route path="/migrate-data" element={<MigrateDataPage />} />
            
            {/* 主菜单 */}
            <Route path="/menu" element={<MenuPage />} />
            
            {/* 个人资料 */}
            <Route path="/profile-edit" element={<ProfileEditPage />} />
            
            {/* 游戏流程 */}
            <Route path="/mode-select" element={<ModeSelectPage />} />
            <Route path="/level-map" element={<LevelMapPage />} />
            <Route path="/game" element={<GamePage />} />
            <Route path="/level-complete" element={<LevelCompletePage />} />
            <Route path="/game-over" element={<GameOverPage />} />
            
            {/* 功能页面 */}
            <Route path="/icons" element={<IconsPage />} />
            <Route path="/receive-icons" element={<ReceiveIconSetPage />} />
            <Route path="/friends" element={<FriendsPage />} />
            <Route path="/achievements" element={<AchievementsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </RouteGuard>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
