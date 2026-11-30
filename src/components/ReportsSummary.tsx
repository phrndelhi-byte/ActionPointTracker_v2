import React, { useState } from 'react';
import { User, Visit, ActionPoint } from '../types';
import { StorageService } from '../services/storageService';
import { BarChart3, Download, FileSpreadsheet, Filter, Calendar, MapPin, CheckCircle2 } from 'lucide-react';
import * as XLSX from 'xlsx';

interface ReportsSummaryProps {
  currentUser: User;
}

export const ReportsSummary: React.FC<ReportsSummaryProps> = ({ currentUser }) => {
  const accessibleCreches = StorageService.getAccessibleCreches(currentUser);
  const crecheIds = new Set(accessibleCreches.map(c => c.creche_id));
  
  const visits = StorageService.getVisits().filter(v => crecheIds.has(v.creche_id));
  const actionPoints = StorageService.getActionPoints().filter(ap => crecheIds.has(ap.creche_id));

  const [selectedCluster, setSelectedCluster] = useState('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const clusters = Array.from(new Set(accessibleCreches.map(c => c.cluster_name)));

  // Filter data
  const filteredVisits = visits.filter(v => {
    const matchesCluster = selectedCluster === 'ALL' || v.cluster_name === selectedCluster;
    const matchesFrom = !dateFrom || v.visit_date >= dateFrom;
    const matchesTo = !dateTo || v.visit_date <= dateTo;
    return matchesCluster && matchesFrom && matchesTo;
  });

  const filteredActionPoints = actionPoints.filter(ap => {
    const creche = accessibleCreches.find(c => c.creche_id === ap.creche_id);
    const matchesCluster = selectedCluster === 'ALL' || creche?.cluster_name === selectedCluster;
    const matchesFrom = !dateFrom || ap.visit_date >= dateFrom;
    const matchesTo = !dateTo || ap.visit_date <= dateTo;
    return matchesCluster && matchesFrom && matchesTo;
  });

  // Statistics
  const totalCreches = accessibleCreches.length;
  const totalVisits = filteredVisits.length;
  const totalActionPoints = filteredActionPoints.length;
  const openReopened = filteredActionPoints.filter(ap => ap.status === 'OPEN' || ap.status === 'REOPENED').length;
  const awaitingApproval = filteredActionPoints.filter(ap => ap.status === 'RESOLVED').length;
  const approved = filteredActionPoints.filter(ap => ap.status === 'APPROVED').length;

  const now = new Date().getTime();
  const getDaysOld = (dateStr: string) => Math.floor((now - new Date(dateStr).getTime()) / (1000 * 60 * 60 * 24));
  const pendingNotApproved = filteredActionPoints.filter(ap => ap.status !== 'APPROVED');
  const overdue7 = pendingNotApproved.filter(ap => getDaysOld(ap.created_at) > 7).length;
  const overdue15 = pendingNotApproved.filter(ap => getDaysOld(ap.created_at) > 15).length;
  const overdue30 = pendingNotApproved.filter(ap => getDaysOld(ap.created_at) > 30).length;

  // Excel / CSV Export using xlsx
  const handleExportExcel = () => {
    try {
      const wb = XLSX.utils.book_new();

      // Sheet 1: Summary Statistics
      const summaryData = [
        { Metric: 'Total Accessible Crèches', Count: totalCreches },
        { Metric: 'Total Visits Recorded', Count: totalVisits },
        { Metric: 'Total Action Points', Count: totalActionPoints },
        { Metric: 'Open / Reopened Action Points', Count: openReopened },
        { Metric: 'Resolved Items Awaiting Approval', Count: awaitingApproval },
        { Metric: 'Approved Action Points', Count: approved },
        { Metric: 'Pending > 7 Days', Count: overdue7 },
        { Metric: 'Pending > 15 Days', Count: overdue15 },
        { Metric: 'Pending > 30 Days', Count: overdue30 },
      ];
      const wsSummary = XLSX.utils.json_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary Report');

      // Sheet 2: Visit Records
      const visitRows = filteredVisits.map(v => ({
        'Visit ID': v.visit_id,
        'Crèche ID': v.creche_id,
        'Crèche Name': v.creche_name,
        'Cluster': v.cluster_name,
        'Visit Date': v.visit_date,
        'Visiting Staff': v.visiting_user_name,
        'Observations': v.observations,
        'Server Receipt Time': v.server_receipt_time
      }));
      const wsVisits = XLSX.utils.json_to_sheet(visitRows);
      XLSX.utils.book_append_sheet(wb, wsVisits, 'Visits');

      // Sheet 3: Action Points & Status
      const apRows = filteredActionPoints.map(ap => ({
        'Action Point ID': ap.action_point_id,
        'Crèche ID': ap.creche_id,
        'Crèche Name': ap.creche_name,
        'Cluster ID': ap.cluster_id,
        'Visit ID': ap.visit_id,
        'Visit Date': ap.visit_date,
        'Description': ap.description,
        'Created By': ap.created_by_name,
        'Created At': ap.created_at,
        'Status': ap.status,
        'Resolved By': ap.resolved_by_name || '',
        'Resolved At': ap.resolved_at || '',
        'Approved By': ap.approved_by_name || '',
        'Approved At': ap.approved_at || '',
        'Last Updated': ap.updated_at
      }));
      const wsAps = XLSX.utils.json_to_sheet(apRows);
      XLSX.utils.book_append_sheet(wb, wsAps, 'Action Points');

      // Sheet 4: Audit History
      const auditRows: any[] = [];
      filteredActionPoints.forEach(ap => {
        ap.audit_trail.forEach(aud => {
          auditRows.push({
            'Action Point ID': ap.action_point_id,
            'Crèche Name': ap.creche_name,
            'Timestamp': aud.timestamp,
            'User': aud.user_name,
            'Action': aud.action,
            'Remark': aud.remark || ''
          });
        });
      });
      const wsAudit = XLSX.utils.json_to_sheet(auditRows);
      XLSX.utils.book_append_sheet(wb, wsAudit, 'Audit History');

      // Write file
      XLSX.writeFile(wb, `Creche_Monitoring_Report_${new Date().toISOString().split('T')[0]}.xlsx`);
    } catch (err) {
      console.error(err);
      alert('Failed to export Excel file.');
    }
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-6">
      
      {/* Header & Export Action */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-emerald-600" />
              <span>Reports, Summary & Excel Export</span>
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Comprehensive analytics and structured export of visits, action points, and audit history. Data stored for phrn.delhi@gmail.com.
            </p>
          </div>

          <button
            onClick={handleExportExcel}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-lg shadow-emerald-600/20 flex items-center gap-2 cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Download Excel Report (.xlsx)</span>
          </button>
        </div>

        {/* Filters */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-100">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">Cluster Filter</label>
            <select
              value={selectedCluster}
              onChange={(e) => setSelectedCluster(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="ALL">All Accessible Clusters</option>
              {clusters.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">From Date</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">To Date</label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>
      </div>

      {/* Summary Statistics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-medium mb-1">Total Crèches</div>
          <div className="text-2xl font-bold text-slate-900">{totalCreches}</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-medium mb-1">Total Visits Recorded</div>
          <div className="text-2xl font-bold text-teal-600">{totalVisits}</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-medium mb-1">Total Action Points</div>
          <div className="text-2xl font-bold text-blue-600">{totalActionPoints}</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-medium mb-1">Open / Reopened</div>
          <div className="text-2xl font-bold text-red-600">{openReopened}</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-medium mb-1">Awaiting Approval</div>
          <div className="text-2xl font-bold text-amber-600">{awaitingApproval}</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-medium mb-1">Approved Action Points</div>
          <div className="text-2xl font-bold text-emerald-600">{approved}</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-medium mb-1">Pending &gt; 7 Days</div>
          <div className="text-2xl font-bold text-amber-700">{overdue7}</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs text-slate-500 font-medium mb-1">Pending &gt; 30 Days</div>
          <div className="text-2xl font-bold text-red-700">{overdue30}</div>
        </div>
      </div>

    </div>
  );
};
