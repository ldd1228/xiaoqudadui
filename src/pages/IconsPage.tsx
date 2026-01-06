import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, Image as ImageIcon } from 'lucide-react';

export default function IconsPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'preset' | 'custom'>('preset');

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
          
          <h1 className="text-xl font-bold text-gray-800">图标管理</h1>
          
          <div className="w-10" />
        </div>

        {/* Tab 切换 */}
        <div className="bg-white rounded-xl shadow-lg p-2 mb-6 flex">
          <button
            onClick={() => setActiveTab('preset')}
            className={`flex-1 py-3 rounded-lg font-medium transition-colors ${
              activeTab === 'preset'
                ? 'bg-orange-500 text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            预置图标
          </button>
          <button
            onClick={() => setActiveTab('custom')}
            className={`flex-1 py-3 rounded-lg font-medium transition-colors ${
              activeTab === 'custom'
                ? 'bg-blue-500 text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            我的图标
          </button>
        </div>

        {/* 内容区域 */}
        {activeTab === 'preset' ? (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">预置图标套装</h2>
            <div className="grid grid-cols-4 gap-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((level) => (
                <div key={level} className="text-center">
                  <div className="w-20 h-20 bg-gray-200 rounded-lg mx-auto mb-2" />
                  <div className="text-sm text-gray-600">LV{level}</div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-800">自定义图标</h2>
              <button className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors flex items-center space-x-2">
                <Upload className="w-4 h-4" />
                <span>上传图标</span>
              </button>
            </div>
            
            <div className="text-center py-12 text-gray-500">
              <ImageIcon className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p>还没有自定义图标</p>
              <p className="text-sm mt-2">点击上传按钮添加你的图标</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
