import React from 'react';
import { User } from '../types';
import { User as UserIcon, Shield, Mail, MapPin, LogOut } from 'lucide-react';

interface ProfileModalProps {
  currentUser: User;
  onClose: () => void;
  onLogout: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({ currentUser, onClose, onLogout }) => {
  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
        
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-emerald-700 text-white rounded-2xl flex items-center justify-center font-bold text-lg shadow-inner">
              {currentUser.name.charAt(0)}
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">{currentUser.name}</h3>
              <p className="text-xs text-emerald-700 font-medium">{currentUser.role}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 text-sm font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="space-y-3 my-4 p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-500">Username ID:</span>
            <span className="font-mono font-semibold text-slate-800">{currentUser.username}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Email Contact:</span>
            <span className="font-semibold text-slate-800">{currentUser.email}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Assigned Clusters:</span>
            <span className="font-semibold text-emerald-800">{currentUser.cluster_assignments}</span>
          </div>
          {currentUser.supervisor_assignments && (
            <div className="flex justify-between">
              <span className="text-slate-500">Supervisor Unit:</span>
              <span className="font-semibold text-slate-800">{currentUser.supervisor_assignments}</span>
            </div>
          )}
        </div>

        <div className="flex gap-3 pt-2">
          <button
            onClick={onLogout}
            className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 shadow-md cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-medium cursor-pointer"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
