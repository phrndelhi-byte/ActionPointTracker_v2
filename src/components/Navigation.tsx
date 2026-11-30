import React from 'react';
import { User } from '../types';
import { LayoutDashboard, MapPin, ClipboardPenLine, ListChecks, CheckSquare, BarChart3, RefreshCw, Settings, UserCheck } from 'lucide-react';

export type ActiveTab = 
  | 'dashboard' 
  | 'directory' 
  | 'visit' 
  | 'tracker' 
  | 'approvals' 
  | 'reports' 
  | 'sync' 
  | 'config';

interface NavigationProps {
  currentUser: User;
  activeTab: ActiveTab;
  onChangeTab: (tab: ActiveTab) => void;
  pendingApprovalsCount: number;
}

export const Navigation: React.FC<NavigationProps> = ({ currentUser, activeTab, onChangeTab, pendingApprovalsCount }) => {
  const isAdmin = currentUser.role === 'Administrator';
  const isCoordinator = currentUser.role === 'Cluster Coordinator' || currentUser.can_approve || isAdmin;

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, show: true },
    { id: 'directory', label: 'Crèche Directory', icon: MapPin, show: true },
    { id: 'visit', label: 'Record Visit', icon: ClipboardPenLine, show: true },
    { id: 'tracker', label: 'Action Points', icon: ListChecks, show: true },
    { id: 'approvals', label: 'Pending Approvals', icon: CheckSquare, show: isCoordinator, badge: pendingApprovalsCount },
    { id: 'reports', label: 'Reports & Export', icon: BarChart3, show: true },
    { id: 'sync', label: 'Sync Status', icon: RefreshCw, show: true },
    { id: 'config', label: 'Sheets & Drive Config', icon: Settings, show: isAdmin },
  ].filter(item => item.show);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 bg-slate-900 text-slate-300 min-h-[calc(100vh-4rem)] p-4 shrink-0 border-r border-slate-800">
        <div className="mb-4 px-3 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Main Navigation
        </div>
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onChangeTab(item.id as ActiveTab)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  isActive 
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/40' 
                    : 'hover:bg-slate-800 hover:text-white text-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                    isActive ? 'bg-white text-emerald-800' : 'bg-amber-500 text-slate-900'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Project Info Footer in Sidebar */}
        <div className="mt-8 pt-4 border-t border-slate-800 px-3">
          <div className="text-[11px] text-slate-400 leading-relaxed">
            <span className="font-semibold text-slate-300">Project:</span> Crèche Initiatives<br />
            <span className="font-semibold text-slate-300">Clusters:</span> {currentUser.cluster_assignments}<br />
            <span className="font-semibold text-slate-300">User Data:</span> phrn.delhi@gmail.com
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Navigation Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-slate-900 text-slate-300 border-t border-slate-800 z-30 px-2 py-1 flex items-center justify-around shadow-2xl">
        {navItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onChangeTab(item.id as ActiveTab)}
              className={`relative flex flex-col items-center justify-center p-2 rounded-xl transition-all cursor-pointer ${
                isActive ? 'text-emerald-400 font-semibold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-5 h-5 mb-1" />
              <span className="text-[10px] tracking-tight">{item.label.split(' ')[0]}</span>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="absolute top-1 right-2 px-1.5 py-0.2 bg-amber-500 text-slate-900 rounded-full text-[9px] font-bold">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </>
  );
};
