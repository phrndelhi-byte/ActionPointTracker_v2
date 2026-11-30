import React, { useState } from 'react';
import { User, ActionPoint, ActionPointStatus } from '../types';
import { StorageService } from '../services/storageService';
import { ListChecks, Search, Filter, CheckCircle2, Clock, AlertCircle, MessageSquare, ChevronDown, ChevronUp, UserCheck, Shield, Send } from 'lucide-react';

interface ActionPointTrackerProps {
  currentUser: User;
}

export const ActionPointTracker: React.FC<ActionPointTrackerProps> = ({ currentUser }) => {
  const accessibleCreches = StorageService.getAccessibleCreches(currentUser);
  const crecheIds = new Set(accessibleCreches.map(c => c.creche_id));
  const allActionPoints = StorageService.getActionPoints();
  const accessibleActionPoints = allActionPoints.filter(ap => crecheIds.has(ap.creche_id));

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [clusterFilter, setClusterFilter] = useState<string>('ALL');
  const [expandedApId, setExpandedApId] = useState<string | null>(null);

  // Remark input state for action points
  const [remarkInput, setRemarkInput] = useState<{ [key: string]: string }>({});
  const [actionModal, setActionModal] = useState<{
    ap: ActionPoint;
    type: 'RESOLVE' | 'APPROVE' | 'RETURN' | 'COMMENT';
  } | null>(null);
  const [modalRemark, setModalRemark] = useState('');

  const clusters = Array.from(new Set(accessibleCreches.map(c => c.cluster_name)));

  const filteredActionPoints = accessibleActionPoints.filter(ap => {
    const matchesSearch = 
      ap.action_point_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ap.creche_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ap.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ap.created_by_name.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || ap.status === statusFilter;
    const matchesCluster = clusterFilter === 'ALL' || accessibleCreches.find(c => c.creche_id === ap.creche_id)?.cluster_name === clusterFilter;

    return matchesSearch && matchesStatus && matchesCluster;
  });

  const handleOpenActionModal = (ap: ActionPoint, type: 'RESOLVE' | 'APPROVE' | 'RETURN' | 'COMMENT') => {
    setActionModal({ ap, type });
    setModalRemark('');
  };

  const handleExecuteAction = () => {
    if (!actionModal) return;
    const { ap, type } = actionModal;

    try {
      if (type === 'RESOLVE') {
        StorageService.updateActionPointStatus(ap.action_point_id, 'RESOLVED', currentUser, modalRemark, 'COMMENT');
      } else if (type === 'APPROVE') {
        StorageService.updateActionPointStatus(ap.action_point_id, 'APPROVED', currentUser, modalRemark || 'Approved by coordinator', 'APPROVAL');
      } else if (type === 'RETURN') {
        if (!modalRemark.trim()) {
          alert('Mandatory review remark is required when returning/rejecting an action point.');
          return;
        }
        StorageService.updateActionPointStatus(ap.action_point_id, 'REOPENED', currentUser, modalRemark, 'RETURN_WITH_REMARK');
      } else if (type === 'COMMENT') {
        if (!modalRemark.trim()) return;
        StorageService.addReviewRemark(ap.action_point_id, currentUser, modalRemark);
      }

      setActionModal(null);
      setModalRemark('');
    } catch (err) {
      alert('Failed to update action point.');
    }
  };

  const canApprove = currentUser.role === 'Administrator' || currentUser.role === 'Cluster Coordinator' || currentUser.can_approve;
  const canResolve = currentUser.role === 'Crèche Supervisor' || currentUser.role === 'Administrator';

  return (
    <div className="space-y-6 pb-20 lg:pb-6">
      
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <ListChecks className="w-5 h-5 text-emerald-600" />
              <span>Action Point Tracker & Workflow</span>
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Track status lifecycle: OPEN → RESOLVED → APPROVED (or returned to REOPENED with remarks).
            </p>
          </div>
          <div className="text-xs font-medium bg-emerald-50 text-emerald-800 px-3 py-1.5 rounded-xl border border-emerald-200 self-start sm:self-auto">
            Total Items: {filteredActionPoints.length}
          </div>
        </div>

        {/* Filters */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search action ID, crèche, description..."
              className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="OPEN">OPEN</option>
              <option value="RESOLVED">RESOLVED (Awaiting Approval)</option>
              <option value="APPROVED">APPROVED</option>
              <option value="REOPENED">REOPENED</option>
            </select>
          </div>

          <div>
            <select
              value={clusterFilter}
              onChange={(e) => setClusterFilter(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="ALL">All Clusters</option>
              {clusters.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Action Points List */}
      <div className="space-y-4">
        {filteredActionPoints.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
            <ListChecks className="w-10 h-10 mx-auto text-slate-300 mb-2" />
            <p className="text-sm font-medium">No action points found matching filters.</p>
          </div>
        ) : (
          filteredActionPoints.map(ap => {
            const isExpanded = expandedApId === ap.action_point_id;
            const statusColor = 
              ap.status === 'OPEN' ? 'bg-red-100 text-red-700 border-red-200' :
              ap.status === 'REOPENED' ? 'bg-orange-100 text-orange-700 border-orange-200' :
              ap.status === 'RESOLVED' ? 'bg-amber-100 text-amber-800 border-amber-200' :
              'bg-emerald-100 text-emerald-800 border-emerald-200';

            return (
              <div key={ap.action_point_id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden transition-all">
                
                {/* Main Card Header */}
                <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold bg-slate-100 text-slate-800 px-2.5 py-1 rounded-lg">
                        {ap.action_point_id}
                      </span>
                      <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${statusColor}`}>
                        {ap.status}
                      </span>
                      <span className="text-xs text-slate-500">Visit Date: {ap.visit_date}</span>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 mt-1">{ap.creche_name}</h3>
                    <p className="text-xs text-slate-700 font-medium">{ap.description}</p>
                    <div className="text-[11px] text-slate-500">
                      Created by {ap.created_by_name} on {new Date(ap.created_at).toLocaleDateString()}
                    </div>
                  </div>

                  {/* Actions / Buttons */}
                  <div className="flex items-center gap-2 shrink-0">
                    {ap.status === 'OPEN' && canResolve && (
                      <button
                        onClick={() => handleOpenActionModal(ap, 'RESOLVE')}
                        className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm cursor-pointer flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Mark Resolved</span>
                      </button>
                    )}

                    {ap.status === 'RESOLVED' && canApprove && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleOpenActionModal(ap, 'APPROVE')}
                          className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm cursor-pointer flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Approve</span>
                        </button>
                        <button
                          onClick={() => handleOpenActionModal(ap, 'RETURN')}
                          className="px-3.5 py-2 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-xl text-xs font-semibold cursor-pointer"
                        >
                          Return with Remark
                        </button>
                      </div>
                    )}

                    {ap.status === 'REOPENED' && canResolve && (
                      <button
                        onClick={() => handleOpenActionModal(ap, 'RESOLVE')}
                        className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm cursor-pointer"
                      >
                        Re-resolve
                      </button>
                    )}

                    <button
                      onClick={() => setExpandedApId(isExpanded ? null : ap.action_point_id)}
                      className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-medium flex items-center gap-1 cursor-pointer"
                    >
                      <span>{isExpanded ? 'Hide Details' : 'History & Remarks'}</span>
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Expanded History, Remarks & Audit Trail */}
                {isExpanded && (
                  <div className="px-5 pb-5 pt-3 bg-slate-50 border-t border-slate-200 space-y-4 animate-in fade-in">
                    
                    {/* Remarks Section */}
                    <div>
                      <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Review Remarks & Discussion</h4>
                      {ap.review_remarks.length === 0 ? (
                        <p className="text-xs text-slate-400 italic">No remarks recorded yet.</p>
                      ) : (
                        <div className="space-y-2">
                          {ap.review_remarks.map(rmk => (
                            <div key={rmk.id} className="p-3 bg-white rounded-xl border border-slate-200 text-xs">
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-semibold text-slate-800">{rmk.author_name}</span>
                                <span className="text-[10px] text-slate-400">{new Date(rmk.timestamp).toLocaleString()}</span>
                              </div>
                              <p className="text-slate-600">{rmk.remark}</p>
                              <span className={`inline-block mt-1 text-[9px] font-bold px-2 py-0.5 rounded ${
                                rmk.type === 'APPROVAL' ? 'bg-emerald-100 text-emerald-800' :
                                rmk.type === 'RETURN_WITH_REMARK' ? 'bg-red-100 text-red-700' :
                                'bg-slate-100 text-slate-700'
                              }`}>
                                {rmk.type}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Add comment form */}
                      <div className="mt-3 flex gap-2">
                        <input
                          type="text"
                          value={remarkInput[ap.action_point_id] || ''}
                          onChange={(e) => setRemarkInput({ ...remarkInput, [ap.action_point_id]: e.target.value })}
                          placeholder="Add a review remark or comment..."
                          className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                        <button
                          onClick={() => {
                            const text = remarkInput[ap.action_point_id];
                            if (!text?.trim()) return;
                            StorageService.addReviewRemark(ap.action_point_id, currentUser, text);
                            setRemarkInput({ ...remarkInput, [ap.action_point_id]: '' });
                          }}
                          className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-semibold cursor-pointer flex items-center gap-1"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Post</span>
                        </button>
                      </div>
                    </div>

                    {/* Audit Trail */}
                    <div>
                      <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Append-Only Audit Trail</h4>
                      <div className="space-y-1.5 font-mono text-[11px]">
                        {ap.audit_trail.map(aud => (
                          <div key={aud.id} className="p-2 bg-white rounded-lg border border-slate-200 flex items-center justify-between text-slate-600">
                            <div>
                              <span className="font-semibold text-slate-800">{aud.user_name}:</span> {aud.action}
                              {aud.remark && <span className="text-slate-500 italic ml-1">("{aud.remark}")</span>}
                            </div>
                            <span className="text-slate-400 text-[10px]">{new Date(aud.timestamp).toLocaleString()}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                )}

              </div>
            );
          })
        )}
      </div>

      {/* Action Modal (Resolve / Approve / Return) */}
      {actionModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <h3 className="text-lg font-bold text-slate-900 mb-1">
              {actionModal.type === 'RESOLVE' && 'Mark Action Point Resolved'}
              {actionModal.type === 'APPROVE' && 'Approve Action Point'}
              {actionModal.type === 'RETURN' && 'Return Action Point (Reopen)'}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Action ID: <span className="font-semibold">{actionModal.ap.action_point_id}</span> ({actionModal.ap.creche_name})
            </p>

            <div className="space-y-3 mb-6">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {actionModal.type === 'RETURN' ? 'Mandatory Review Remark *' : 'Review Remark / Note (Optional)'}
                </label>
                <textarea
                  rows={3}
                  required={actionModal.type === 'RETURN'}
                  value={modalRemark}
                  onChange={(e) => setModalRemark(e.target.value)}
                  placeholder={
                    actionModal.type === 'RETURN' 
                      ? 'Explain why approval is declined and what correction is needed...' 
                      : 'Add resolution details or approval note...'
                  }
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                ></textarea>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleExecuteAction}
                className={`flex-1 py-2.5 rounded-xl text-xs font-semibold text-white shadow-md cursor-pointer ${
                  actionModal.type === 'RETURN' ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                Confirm {actionModal.type}
              </button>
              <button
                onClick={() => setActionModal(null)}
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
