import React, { useState, useEffect } from 'react';
import { User } from './types';
import { StorageService } from './services/storageService';
import { LoginScreen } from './components/LoginScreen';
import { Header } from './components/Header';
import { Navigation, ActiveTab } from './components/Navigation';
import { DashboardHome } from './components/DashboardHome';
import { CrecheDirectory } from './components/CrecheDirectory';
import { RecordVisit } from './components/RecordVisit';
import { ActionPointTracker } from './components/ActionPointTracker';
import { PendingApprovals } from './components/PendingApprovals';
import { ReportsSummary } from './components/ReportsSummary';
import { SyncStatusView } from './components/SyncStatusView';
import { SheetsDriveConfig } from './components/SheetsDriveConfig';
import { ProfileModal } from './components/ProfileModal';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(StorageService.getCurrentUser());
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);

  // Compute pending approvals count for badge
  const getPendingApprovalsCount = () => {
    if (!currentUser) return 0;
    const accessibleCreches = StorageService.getAccessibleCreches(currentUser);
    const crecheIds = new Set(accessibleCreches.map(c => c.creche_id));
    const allAps = StorageService.getActionPoints();
    return allAps.filter(ap => crecheIds.has(ap.creche_id) && ap.status === 'RESOLVED').length;
  };

  const [pendingApprovalsCount, setPendingApprovalsCount] = useState(getPendingApprovalsCount());

  useEffect(() => {
    const updateCount = () => setPendingApprovalsCount(getPendingApprovalsCount());
    updateCount();
    const interval = setInterval(updateCount, 4000);
    return () => clearInterval(interval);
  }, [currentUser]);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    StorageService.setCurrentUser(null);
    setCurrentUser(null);
    setShowProfileModal(false);
  };

  if (!currentUser) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans text-slate-900">
      
      {/* Top Header */}
      <Header
        currentUser={currentUser}
        onLogout={handleLogout}
        onOpenSyncModal={() => setShowSyncModal(true)}
        onOpenProfileModal={() => setShowProfileModal(true)}
      />

      {/* Main Layout Body */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        
        {/* Navigation Sidebar */}
        <Navigation
          currentUser={currentUser}
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          pendingApprovalsCount={pendingApprovalsCount}
        />

        {/* Content View Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-full overflow-x-hidden">
          {activeTab === 'dashboard' && (
            <DashboardHome currentUser={currentUser} onNavigate={setActiveTab} />
          )}
          {activeTab === 'directory' && (
            <CrecheDirectory currentUser={currentUser} />
          )}
          {activeTab === 'visit' && (
            <RecordVisit currentUser={currentUser} onNavigate={setActiveTab} />
          )}
          {activeTab === 'tracker' && (
            <ActionPointTracker currentUser={currentUser} />
          )}
          {activeTab === 'approvals' && (
            <PendingApprovals currentUser={currentUser} />
          )}
          {activeTab === 'reports' && (
            <ReportsSummary currentUser={currentUser} />
          )}
          {activeTab === 'sync' && (
            <SyncStatusView currentUser={currentUser} />
          )}
          {activeTab === 'config' && (
            <SheetsDriveConfig currentUser={currentUser} />
          )}
        </main>

      </div>

      {/* Modals */}
      {showSyncModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Offline Sync & Drive Backup Status</h3>
              <button
                onClick={() => setShowSyncModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 font-bold text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>
            <SyncStatusView currentUser={currentUser} />
            <div className="mt-6 pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setShowSyncModal(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Close Window
              </button>
            </div>
          </div>
        </div>
      )}

      {showProfileModal && (
        <ProfileModal
          currentUser={currentUser}
          onClose={() => setShowProfileModal(false)}
          onLogout={handleLogout}
        />
      )}

    </div>
  );
}
