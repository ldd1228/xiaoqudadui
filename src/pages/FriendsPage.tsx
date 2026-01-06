import { useNavigate } from 'react-router-dom';
import { ArrowLeft, UserPlus, Users as UsersIcon } from 'lucide-react';

export default function FriendsPage() {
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
          
          <h1 className="text-xl font-bold text-gray-800">好友</h1>
          
          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <UserPlus className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* 好友列表 */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="text-center py-12 text-gray-500">
            <UsersIcon className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p>还没有好友</p>
            <p className="text-sm mt-2">点击右上角添加好友</p>
          </div>
        </div>
      </div>
    </div>
  );
}
