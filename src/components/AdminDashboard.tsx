import { useState } from 'react';
import { AdminSidebar } from './AdminSidebar';
import { UserManagement } from './UserManagement';
import { TeamManagement } from './TeamManagement';

interface AdminDashboardProps {
  onLogout: () => void;
}

export function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [selectedView, setSelectedView] = useState('users');

  return (
    <div className="flex h-screen bg-gray-50">
      <AdminSidebar 
        selectedView={selectedView} 
        onViewChange={setSelectedView}
        onLogout={onLogout}
      />
      <div className="flex-1">
        {selectedView === 'users' && <UserManagement />}
        {selectedView === 'teams' && <TeamManagement />}
        {selectedView === 'dashboard' && (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-600">Dashboard Analytics - Coming soon</p>
          </div>
        )}
        {selectedView === 'settings' && (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-600">Settings - Coming soon</p>
          </div>
        )}
      </div>
    </div>
  );
}