import React, { useState, useEffect } from 'react';
import { User, SyncOperation } from '../types';
import { StorageService } from '../services/storageService';
import { RefreshCw, Wifi, WifiOff, CheckCircle2, AlertCircle, HardDrive, Clock, Shield } from 'lucide-react';

interface SyncStatusViewProps {
  currentUser: User;
}

export const SyncStatusView: React.FC<SyncStatusViewProps> = ({ currentUser }) => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [syncOps, setSyncOps] = useState<SyncOperation[]>([]);
  const [lastSync, setLastSync] = useState(StorageService.getLastSyncTime());
  const [syncing, setSyncing] = useState(false);
  const [backupStatus, setBackupStatus] = useState<'SUCCESS' | 'PENDING'>('SUCCESS');

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    setSyncOps(StorageService.getSyncOperations());

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleSyncNow = () => {
    setSyncing(true);
    setTimeout(() => {
      // Mark all pending operations as synced
      const ops = StorageService.getSyncOperations();
      const updated = ops.map(op => ({ ...op, status: 'SYNCED' as const }));
      StorageService.saveSyncOperations(updated);
      setSyncOps(updated);

      const now = new Date().toISOString();
      StorageService.setLastSyncTime(now);
      setLastSync(now);
      setSyncing(false);
      setBackupStatus('SUCCESS');
    }, 1200);
  };

  const pendingCount = syncOps.filter(o => o.status === 'PENDING').length;

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 lg:pb-6">
      
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <RefreshCw className="w-5 h-5 text-emerald-600" />
              <span>Offline-First Sync & Google Drive Backup</span>
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Manage local IndexedDB/localStorage queue, connectivity status, and periodic cloud backup synchronization.
            </p>
          </div>

          <button
            onClick={handleSyncNow}
            disabled={syncing}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white rounded-xl text-xs font-semibold shadow-lg shadow-emerald-600/20 flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Synchronizing...' : 'Sync Now'}</span>
          </button>
        </div>
      </div>

      {/* Connectivity & Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
            isOnline ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
          }`}>
            {isOnline ? <Wifi className="w-6 h-6" /> : <WifiOff className="w-6 h-6" />}
          </div>
          <div>
            <div className="text-xs text-slate-500 font-medium">Network Status</div>
            <div className="text-sm font-bold text-slate-900 mt-0.5">
              {isOnline ? 'Connected Online' : 'Offline Mode Active'}
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">IndexedDB local queue active</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-100 text-blue-700 rounded-xl flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-slate-500 font-medium">Last Successful Sync</div>
            <div className="text-sm font-bold text-slate-900 mt-0.5">
              {new Date(lastSync).toLocaleTimeString()}
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">{new Date(lastSync).toLocaleDateString()}</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center shrink-0">
            <HardDrive className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-slate-500 font-medium">Google Drive Backup</div>
            <div className="text-sm font-bold text-emerald-700 mt-0.5">Backup Healthy</div>
            <div className="text-[10px] text-slate-400 mt-0.5">Folder ID: 1PHRN_Odisha_Backups</div>
          </div>
        </div>

      </div>

      {/* Pending Sync Queue */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
          Pending Operations Queue ({pendingCount})
        </h3>

        {syncOps.length === 0 ? (
          <div className="p-8 text-center text-slate-400 border border-dashed border-slate-200 rounded-xl">
            <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-500 mb-2" />
            <p className="text-xs font-medium text-slate-600">All local records are fully synchronized with server and Cloud Firestore.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {syncOps.map(op => (
              <div key={op.id} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-slate-800">{op.type}</span>
                  <span className="text-slate-500 ml-2">{new Date(op.timestamp).toLocaleString()}</span>
                </div>
                <span className={`px-2.5 py-1 rounded-md font-bold text-[10px] ${
                  op.status === 'PENDING' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                }`}>
                  {op.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
