import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Trophy } from 'lucide-react';
import { ACHIEVEMENTS } from '@/config/gameConfig';

export default function AchievementsPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-blue-50 to-orange-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* 顶部导航 */}
        <div className="bg-white rounded-xl shadow-lg p-4 mb-6 flex items-center justify-between">
          <button
            onClick={() => navigate('/menu')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          
          <h1 className="text-xl font-bold text-gray-800">成就图鉴</h1>
          
          <div className="w-10" />
        </div>

        {/* 成就列表 */}
        <div className="space-y-4">
          {ACHIEVEMENTS.map((achievement) => (
            <div
              key={achievement.id}
              className="bg-white rounded-xl shadow-lg p-6 flex items-center space-x-4 opacity-50"
            >
              <div className="text-4xl">{achievement.icon}</div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-800">{achievement.name}</h3>
                <p className="text-sm text-gray-600">{achievement.description}</p>
              </div>
              <div className="text-gray-400">
                <Trophy className="w-6 h-6" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
