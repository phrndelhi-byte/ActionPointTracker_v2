import React, { useState } from 'react';
import { User, ActionPoint } from '../types';
import { StorageService } from '../services/storageService';
import { CheckSquare, CheckCircle2, AlertCircle, Clock, Send } from 'lucide-react';

interface PendingApprovalsProps {
  currentUser: User;
}

export const PendingApprovals: React.FC<PendingApprovalsProps> = ({ currentUser }) => {
  const accessibleCreches = StorageService.getAccessibleCreches(currentUser);
  const crecheIds = new Set(accessibleCreches.map(c => c.creche_id));
  const allActionPoints = StorageService.getActionPoints();
  
  // Pending approvals are action points in RESOLVED status
  const pendingApprovals = allActionPoints.filter(ap => crecheIds.has(ap.creche_id) && ap.status === 'RESOLVED');

  const [selectedAp, setSelectedAp] = useState<ActionPoint | null>(null);
  const [remark, setRemark] = useState('');
  const [actionType, setActionType] = useState<'APPROVE' | 'RETURN'>('APPROVE');

  const handleProcess = () => {
    if (!selectedAp) return;

    if (actionType === 'RETURN' && !remark.trim()) {
      alert('Mandatory review remark is required when returning an action point.');
      return;
    }

    try {
      if (actionType === 'APPROVE') {
        StorageService.updateActionPointStatus(selectedAp.action_point_id, 'APPROVED', currentUser, remark || 'Approved by Cluster Coordinator', 'APPROVAL');
      } else {
        StorageService.updateActionPointStatus(selectedAp.action_point_id, 'REOPENED', currentUser, remark, 'RETURN_WITH_REMARK');
      }

      setSelectedAp(null);
      setRemark('');
    } catch (err) {
      alert('Failed to process approval.');
    }
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-6">
      
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-amber-600" />
              <span>Pending Approvals Queue</span>
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Review resolved action points submitted by crèche supervisors and approve or return with remarks.
            </p>
          </div>
          <div className="text-xs font-bold bg-amber-100 text-amber-800 px-3 py-1.5 rounded-xl border border-amber-200">
            Pending Review: {pendingApprovals.length}
          </div>
        </div>
      </div>

      {/* Queue List */}
      <div className="space-y-4">
        {pendingApprovals.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
            <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-500 mb-2" />
            <p className="text-sm font-medium">No pending approvals! All resolved items have been processed.</p>
          </div>
        ) : (
          pendingApprovals.map(ap => (
            <div key={ap.action_point_id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold bg-slate-100 text-slate-800 px-2 py-0.5 rounded-lg">
                    {ap.action_point_id}
                  </span>
                  <span className="text-xs font-semibold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-lg">
                    RESOLVED
                  </span>
                  <span className="text-xs text-slate-500">Visit Date: {ap.visit_date}</span>
                </div>

                <h3 className="text-sm font-bold text-slate-900 mt-1">{ap.creche_name}</h3>
                <p className="text-xs text-slate-700 font-medium">{ap.description}</p>
                
                <div className="text-[11px] text-slate-500 pt-1">
                  Resolved by <span className="font-semibold text-slate-700">{ap.resolved_by_name}</span> on {new Date(ap.resolved_at || '').toLocaleString()}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => { setSelectedAp(ap); setActionType('APPROVE'); setRemark(''); }}
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm cursor-pointer flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Approve</span>
                </button>
                <button
                  onClick={() => { setSelectedAp(ap); setActionType('RETURN'); setRemark(''); }}
                  className="px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Return with Remark
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal for Approval / Return */}
      {selectedAp && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <h3 className="text-lg font-bold text-slate-900 mb-1">
              {actionType === 'APPROVE' ? 'Approve Action Point' : 'Return Action Point with Remark'}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Action ID: <span className="font-semibold">{selectedAp.action_point_id}</span>
            </p>

            <div className="space-y-3 mb-6">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {actionType === 'RETURN' ? 'Mandatory Review Remark *' : 'Approval Note (Optional)'}
                </label>
                <textarea
                  rows={3}
                  required={actionType === 'RETURN'}
                  value={remark}
                  onChange={(e) => setRemark(e.target.value)}
                  placeholder={
                    actionType === 'RETURN'
                      ? 'State the reason for return and required corrective actions...'
                      : 'Add any approval remarks...'
                  }
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                ></textarea>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleProcess}
                className={`flex-1 py-2.5 rounded-xl text-xs font-semibold text-white shadow-md cursor-pointer ${
                  actionType === 'RETURN' ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                Confirm {actionType === 'APPROVE' ? 'Approval' : 'Return'}
              </button>
              <button
                onClick={() => setSelectedAp(null)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
