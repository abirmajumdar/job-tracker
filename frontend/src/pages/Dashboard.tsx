import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ApplicationProvider } from '../contexts/ApplicationContext';
import KanbanBoard from '../components/KanbanBoard';

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <ApplicationProvider>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        {/* Navigation Bar */}
        <nav className="bg-white shadow-lg sticky top-0 z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center space-x-3">
                <div className="text-3xl">🎯</div>
                <div>
                  <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    Job Application Tracker
                  </h1>
                  <p className="text-xs text-gray-500">Track your journey to success</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 bg-gray-100 rounded-lg px-3 py-2">
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                    {user?.email?.charAt(0).toUpperCase()}
                  </div>
                  <div className="hidden md:block">
                    <p className="text-sm font-medium text-gray-900">{user?.email}</p>
                    <p className="text-xs text-gray-500">Active</p>
                  </div>
                </div>
                
                <button
                  onClick={logout}
                  className="
                    px-4 py-2 text-sm font-medium text-red-600 
                    hover:text-red-700 hover:bg-red-50 rounded-lg 
                    transition-all duration-200 flex items-center space-x-1
                  "
                >
                  <span>🚪</span>
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </div>
        </nav>
        
        {/* Main Content */}
        <main className="w-full mx-auto py-6 sm:px-6 lg:px-8 overflow-x-auto">
          <KanbanBoard />
        </main>
      </div>
    </ApplicationProvider>
  );
};

export default Dashboard;