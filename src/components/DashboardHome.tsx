import React from 'react';
import { User, Creche, Visit, ActionPoint } from '../types';
import { StorageService } from '../services/storageService';
import { ActiveTab } from './Navigation';
import { MapPin, ClipboardPenLine, ListChecks, CheckSquare, BarChart3, AlertTriangle, Clock, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';

interface DashboardHomeProps {
  currentUser: User;
  onNavigate: (tab: ActiveTab) => void;
}

export const DashboardHome: React.FC<DashboardHomeProps> = ({ currentUser, onNavigate }) => {
  const accessibleCreches = StorageService.getAccessibleCreches(currentUser);
  const crecheIds = new Set(accessibleCreches.map(c => c.creche_id));
  
  const allVisits = StorageService.getVisits();
  const accessibleVisits = allVisits.filter(v => crecheIds.has(v.creche_id));

  const allActionPoints = StorageService.getActionPoints();
  const accessibleActionPoints = allActionPoints.filter(ap => crecheIds.has(ap.creche_id));

  // Calculations
  const totalCreches = accessibleCreches.length;
  const totalVisits = accessibleVisits.length;
  const totalActionPoints = accessibleActionPoints.length;

  const openReopened = accessibleActionPoints.filter(ap => ap.status === 'OPEN' || ap.status === 'REOPENED').length;
  const awaitingApproval = accessibleActionPoints.filter(ap => ap.status === 'RESOLVED').length;
  const approved = accessibleActionPoints.filter(ap => ap.status === 'APPROVED').length;

  // Overdue calculations (>7, >15, >30 days from creation and still not approved)
  const now = new Date().getTime();
  const getDaysOld = (dateStr: string) => Math.floor((now - new Date(dateStr).getTime()) / (1000 * 60 * 60 * 24));

  const pendingNotApproved = accessibleActionPoints.filter(ap => ap.status !== 'APPROVED');
  const overdue7 = pendingNotApproved.filter(ap => getDaysOld(ap.created_at) > 7).length;
  const overdue15 = pendingNotApproved.filter(ap => getDaysOld(ap.created_at) > 15).length;
  const overdue30 = pendingNotApproved.filter(ap => getDaysOld(ap.created_at) > 30).length;

  return (
    <div className="space-y-6 pb-16 lg:pb-6">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-emerald-800 to-teal-900 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10">
          <div className="inline-block px-3 py-1 bg-emerald-700/80 rounded-full text-xs font-medium text-emerald-200 mb-2 border border-emerald-600">
            {currentUser.role} • {currentUser.cluster_assignments}
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">Welcome back, {currentUser.name}</h2>
          <p className="text-xs sm:text-sm text-emerald-100 mt-1 max-w-2xl">
            Monitoring community crèches in Odisha. You have access to <span className="font-semibold">{totalCreches} crèches</span> across your assigned clusters.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              onClick={() => onNavigate('visit')}
              className="px-4 py-2.5 bg-white text-emerald-900 hover:bg-emerald-50 rounded-xl text-xs sm:text-sm font-semibold transition-all shadow-md flex items-center gap-2 cursor-pointer"
            >
              <ClipboardPenLine className="w-4 h-4" />
              <span>Record New Field Visit</span>
            </button>
            <button
              onClick={() => onNavigate('tracker')}
              className="px-4 py-2.5 bg-emerald-700/80 hover:bg-emerald-700 text-white rounded-xl text-xs sm:text-sm font-medium transition-all border border-emerald-600 flex items-center gap-2 cursor-pointer"
            >
              <ListChecks className="w-4 h-4" />
              <span>View Action Tracker</span>
            </button>
          </div>
        </div>
      </div>

      {/* Summary Statistics Grid */}
      <div>
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-3">Monitoring & Operational Metrics</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-medium">Accessible Crèches</span>
              <MapPin className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900">{totalCreches}</div>
            <div className="text-[10px] text-emerald-600 mt-1 font-medium">Active master locations</div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-medium">Visits Recorded</span>
              <ClipboardPenLine className="w-4 h-4 text-teal-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900">{totalVisits}</div>
            <div className="text-[10px] text-teal-600 mt-1 font-medium">Field monitoring logs</div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-medium">Total Action Points</span>
              <ListChecks className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900">{totalActionPoints}</div>
            <div className="text-[10px] text-slate-500 mt-1">Across all visits</div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-medium">Open / Reopened</span>
              <AlertCircle className="w-4 h-4 text-red-500" />
            </div>
            <div className="text-2xl font-bold text-red-600">{openReopened}</div>
            <div className="text-[10px] text-red-500 mt-1 font-medium">Requires supervisor attention</div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-medium">Awaiting Approval</span>
              <Clock className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-2xl font-bold text-amber-600">{awaitingApproval}</div>
            <div className="text-[10px] text-amber-600 mt-1 font-medium">Resolved, pending review</div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-medium">Approved Actions</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-bold text-emerald-600">{approved}</div>
            <div className="text-[10px] text-emerald-600 mt-1 font-medium">Completed & verified</div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-medium">Pending &gt; 7 Days</span>
              <AlertTriangle className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-2xl font-bold text-amber-700">{overdue7}</div>
            <div className="text-[10px] text-slate-500 mt-1">Requires follow-up</div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-medium">Pending &gt; 30 Days</span>
              <AlertTriangle className="w-4 h-4 text-red-600" />
            </div>
            <div className="text-2xl font-bold text-red-600">{overdue30}</div>
            <div className="text-[10px] text-red-500 mt-1 font-medium">Critical delay flag</div>
          </div>

        </div>
      </div>

      {/* Quick Access Grid / Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Recent Visits Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Recent Field Visits</h3>
            <button
              onClick={() => onNavigate('visit')}
              className="text-xs text-emerald-600 hover:text-emerald-700 font-semibold flex items-center gap-1 cursor-pointer"
            >
              <span>Record new</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-3">
            {accessibleVisits.slice(0, 3).map(v => (
              <div key={v.visit_id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-start justify-between">
                <div>
                  <div className="text-xs font-semibold text-slate-900">{v.creche_name}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">Cluster: {v.cluster_name} • By {v.visiting_user_name}</div>
                  <p className="text-xs text-slate-600 mt-1.5 line-clamp-2">{v.observations}</p>
                </div>
                <span className="text-[11px] font-medium text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md shrink-0">
                  {v.visit_date}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Action Points Requiring Attention */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Action Points Requiring Action</h3>
            <button
              onClick={() => onNavigate('tracker')}
              className="text-xs text-emerald-600 hover:text-emerald-700 font-semibold flex items-center gap-1 cursor-pointer"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-3">
            {accessibleActionPoints.filter(ap => ap.status !== 'APPROVED').slice(0, 3).map(ap => (
              <div key={ap.action_point_id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-900">{ap.action_point_id}</span>
                    <span className={`px-2 py-0.2 rounded text-[10px] font-bold ${
                      ap.status === 'OPEN' ? 'bg-red-100 text-red-700' :
                      ap.status === 'REOPENED' ? 'bg-orange-100 text-orange-700' :
                      'bg-amber-100 text-amber-800'
                    }`}>
                      {ap.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{ap.creche_name}</div>
                  <p className="text-xs text-slate-700 mt-1 line-clamp-1">{ap.description}</p>
                </div>
                <span className="text-[11px] text-slate-400 shrink-0">{ap.visit_date}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
