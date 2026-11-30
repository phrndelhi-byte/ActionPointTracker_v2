import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { StorageService } from '../services/storageService';
import { Shield, Wifi, WifiOff, RefreshCw, User as UserIcon, LogOut, Settings, CheckCircle2 } from 'lucide-react';

interface HeaderProps {
  currentUser: User;
  onLogout: () => void;
  onOpenSyncModal: () => void;
  onOpenProfileModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({ currentUser, onLogout, onOpenSyncModal, onOpenProfileModal }) => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const updatePending = () => {
      const ops = StorageService.getSyncOperations();
      setPendingCount(ops.filter(o => o.status === 'PENDING').length);
    };

    updatePending();
    const interval = setInterval(updatePending, 3000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(interval);
    };
  }, []);

  return (
    <header className="bg-emerald-800 text-white shadow-md sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* App Title & Branding */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-700 rounded-xl flex items-center justify-center border border-emerald-600 shadow-inner">
            <Shield className="w-6 h-6 text-emerald-200" />
          </div>
          <div>
            <h1 className="text-sm sm:text-base font-bold tracking-tight truncate max-w-[200px] sm:max-w-md">
              Crèche Initiatives Tracker
            </h1>
            <p className="text-[11px] text-emerald-200 hidden sm:block">Odisha Tribal Project • {currentUser.role}</p>
          </div>
        </div>

        {/* Right Status & Actions */}
        <div className="flex items-center gap-2 sm:gap-4">
          
          {/* Offline / Online & Sync Status Button */}
          <button
            onClick={onOpenSyncModal}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
              isOnline 
                ? 'bg-emerald-700/80 hover:bg-emerald-700 text-emerald-100 border border-emerald-600' 
                : 'bg-amber-600/90 hover:bg-amber-600 text-amber-50 border border-amber-500 animate-pulse'
            }`}
            title="Click to view offline queue & sync status"
          >
            {isOnline ? <Wifi className="w-3.5 h-3.5 text-emerald-300" /> : <WifiOff className="w-3.5 h-3.5 text-amber-200" />}
            <span className="hidden md:inline">{isOnline ? 'Online' : 'Offline Mode'}</span>
            {pendingCount > 0 ? (
              <span className="ml-1 px-1.5 py-0.2 bg-amber-500 text-slate-900 rounded-full text-[10px] font-bold">
                {pendingCount} pending
              </span>
            ) : (
              <CheckCircle2 className="w-3 h-3 text-emerald-300 ml-0.5 hidden sm:inline" />
            )}
          </button>

          {/* User Profile Pill */}
          <button
            onClick={onOpenProfileModal}
            className="flex items-center gap-2 bg-emerald-900/60 hover:bg-emerald-900 px-3 py-1.5 rounded-xl border border-emerald-700 transition-all cursor-pointer text-left"
          >
            <div className="w-7 h-7 bg-emerald-700 rounded-lg flex items-center justify-center text-emerald-100 font-bold text-xs">
              {currentUser.name.charAt(0)}
            </div>
            <div className="hidden lg:block">
              <div className="text-xs font-medium truncate max-w-[120px]">{currentUser.name}</div>
              <div className="text-[10px] text-emerald-300">{currentUser.cluster_assignments}</div>
            </div>
          </button>

          {/* Logout Button */}
          <button
            onClick={onLogout}
            className="p-2 text-emerald-200 hover:text-white hover:bg-emerald-700/60 rounded-xl transition-all cursor-pointer"
            title="Log Out"
          >
            <LogOut className="w-4 h-4" />
          </button>

        </div>

      </div>
    </header>
  );
};
