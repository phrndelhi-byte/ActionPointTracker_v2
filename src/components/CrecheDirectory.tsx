import React, { useState } from 'react';
import { User, Creche, ActionPoint } from '../types';
import { StorageService } from '../services/storageService';
import { MapPin, Search, Filter, Navigation as NavIcon, AlertCircle, CheckCircle2, Clock, Map, Phone, User as UserIcon } from 'lucide-react';

interface CrecheDirectoryProps {
  currentUser: User;
}

export const CrecheDirectory: React.FC<CrecheDirectoryProps> = ({ currentUser }) => {
  const accessibleCreches = StorageService.getAccessibleCreches(currentUser);
  const allActionPoints = StorageService.getActionPoints();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCluster, setSelectedCluster] = useState('ALL');
  const [selectedSupervisor, setSelectedSupervisor] = useState('ALL');
  const [selectedCreche, setSelectedCreche] = useState<Creche | null>(null);

  // Extract unique clusters and supervisors for filters
  const clusters = Array.from(new Set(accessibleCreches.map(c => c.cluster_name)));
  const supervisors = Array.from(new Set(accessibleCreches.map(c => c.supervisor_name)));

  const filteredCreches = accessibleCreches.filter(creche => {
    const matchesSearch = 
      creche.creche_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      creche.creche_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      creche.cluster_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      creche.supervisor_name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCluster = selectedCluster === 'ALL' || creche.cluster_name === selectedCluster;
    const matchesSupervisor = selectedSupervisor === 'ALL' || creche.supervisor_name === selectedSupervisor;

    return matchesSearch && matchesCluster && matchesSupervisor;
  });

  // Calculate outstanding action points for a creche
  // Outstanding = OPEN, REOPENED, RESOLVED (not yet APPROVED)
  const getCrecheActionCounts = (crecheId: string) => {
    const crecheAps = allActionPoints.filter(ap => ap.creche_id === crecheId);
    const openCount = crecheAps.filter(ap => ap.status === 'OPEN' || ap.status === 'REOPENED').length;
    const awaitingApprovalCount = crecheAps.filter(ap => ap.status === 'RESOLVED').length;
    const approvedCount = crecheAps.filter(ap => ap.status === 'APPROVED').length;
    const outstandingCount = openCount + awaitingApprovalCount; // As per guidelines: OPEN, REOPENED, RESOLVED-but-not-approved

    return { openCount, awaitingApprovalCount, approvedCount, outstandingCount };
  };

  const handleOpenGoogleMaps = (lat: number | null, lng: number | null, name: string) => {
    if (lat === null || lng === null || isNaN(lat) || isNaN(lng)) {
      alert('Location coordinates are not available for this crèche.');
      return;
    }
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
    window.open(mapsUrl, '_blank');
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-6">
      
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-emerald-600" />
              <span>Geo-mapped Crèche Directory & Navigation</span>
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Browse accessible community crèches, check outstanding action points, and navigate via GPS coordinates.
            </p>
          </div>
          <div className="text-xs font-medium bg-emerald-50 text-emerald-800 px-3 py-1.5 rounded-xl border border-emerald-200 self-start sm:self-auto">
            Total Accessible: {filteredCreches.length} Crèches
          </div>
        </div>

        {/* Search & Filters */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
          
          {/* Search Bar */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, ID, or supervisor..."
              className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Cluster Filter */}
          <div>
            <select
              value={selectedCluster}
              onChange={(e) => setSelectedCluster(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="ALL">All Clusters ({clusters.length})</option>
              {clusters.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Supervisor Filter (Prominent for All access) */}
          <div>
            <select
              value={selectedSupervisor}
              onChange={(e) => setSelectedSupervisor(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="ALL">All Supervisors ({supervisors.length})</option>
              {supervisors.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

        </div>
      </div>

      {/* Creches Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCreches.length === 0 ? (
          <div className="col-span-full bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
            <MapPin className="w-10 h-10 mx-auto text-slate-300 mb-2" />
            <p className="text-sm font-medium">No crèches found matching your search criteria.</p>
          </div>
        ) : (
          filteredCreches.map(creche => {
            const counts = getCrecheActionCounts(creche.creche_id);
            const hasCoords = creche.latitude !== null && creche.longitude !== null;

            return (
              <div 
                key={creche.creche_id}
                onClick={() => setSelectedCreche(creche)}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md hover:border-emerald-300 transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-[11px] font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
                      {creche.creche_id}
                    </span>
                    <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                      {creche.cluster_name}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 mb-1">{creche.creche_name}</h3>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mb-4">
                    <UserIcon className="w-3.5 h-3.5 text-slate-400" />
                    <span>Supervisor: {creche.supervisor_name}</span>
                  </p>
                </div>

                <div>
                  {/* Action Point Status Breakdown */}
                  <div className="grid grid-cols-3 gap-1.5 mb-4 text-center">
                    <div className="bg-red-50 p-2 rounded-xl border border-red-100">
                      <div className="text-xs font-bold text-red-600">{counts.openCount}</div>
                      <div className="text-[9px] text-red-700 uppercase font-medium">Open</div>
                    </div>
                    <div className="bg-amber-50 p-2 rounded-xl border border-amber-100">
                      <div className="text-xs font-bold text-amber-600">{counts.awaitingApprovalCount}</div>
                      <div className="text-[9px] text-amber-700 uppercase font-medium">Review</div>
                    </div>
                    <div className="bg-emerald-50 p-2 rounded-xl border border-emerald-100">
                      <div className="text-xs font-bold text-emerald-600">{counts.approvedCount}</div>
                      <div className="text-[9px] text-emerald-700 uppercase font-medium">Approved</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <div className="text-xs font-medium text-slate-600">
                      Outstanding: <span className="font-bold text-slate-900">{counts.outstandingCount}</span>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenGoogleMaps(creche.latitude, creche.longitude, creche.creche_name);
                      }}
                      disabled={!hasCoords}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1 transition-all ${
                        hasCoords 
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm cursor-pointer' 
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <NavIcon className="w-3.5 h-3.5" />
                      <span>{hasCoords ? 'Navigate' : 'No GPS'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Creche Detail Modal */}
      {selectedCreche && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            
            <div className="flex items-start justify-between mb-4">
              <div>
                <span className="text-xs font-semibold bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-lg">
                  {selectedCreche.creche_id}
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-2">{selectedCreche.creche_name}</h3>
                <p className="text-xs text-slate-500">Cluster: {selectedCreche.cluster_name} (Odisha)</p>
              </div>
              <button
                onClick={() => setSelectedCreche(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 my-4">
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Assigned Supervisor:</span>
                  <span className="font-semibold text-slate-800">{selectedCreche.supervisor_name}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">GPS Coordinates:</span>
                  <span className="font-mono text-slate-800">
                    {selectedCreche.latitude !== null && selectedCreche.longitude !== null 
                      ? `${selectedCreche.latitude}, ${selectedCreche.longitude}`
                      : 'Location not available'}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Status:</span>
                  <span className="font-semibold text-emerald-600">Active Community Crèche</span>
                </div>
              </div>

              {/* Action Point Summary */}
              {(() => {
                const counts = getCrecheActionCounts(selectedCreche.creche_id);
                return (
                  <div className="p-3.5 bg-emerald-50/50 rounded-xl border border-emerald-200">
                    <h4 className="text-xs font-bold text-emerald-900 uppercase tracking-wider mb-2">Action Point Counts</h4>
                    <div className="grid grid-cols-3 gap-2 text-center text-xs">
                      <div className="bg-white p-2 rounded-lg border border-emerald-100">
                        <div className="font-bold text-red-600">{counts.openCount}</div>
                        <div className="text-[10px] text-slate-500">Open / Reopened</div>
                      </div>
                      <div className="bg-white p-2 rounded-lg border border-emerald-100">
                        <div className="font-bold text-amber-600">{counts.awaitingApprovalCount}</div>
                        <div className="text-[10px] text-slate-500">Awaiting Approval</div>
                      </div>
                      <div className="bg-white p-2 rounded-lg border border-emerald-100">
                        <div className="font-bold text-emerald-600">{counts.approvedCount}</div>
                        <div className="text-[10px] text-slate-500">Approved</div>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="flex gap-3 pt-4 border-t border-slate-100">
              <button
                onClick={() => handleOpenGoogleMaps(selectedCreche.latitude, selectedCreche.longitude, selectedCreche.creche_name)}
                disabled={selectedCreche.latitude === null}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl text-xs flex items-center justify-center gap-2 shadow-md cursor-pointer disabled:opacity-50"
              >
                <NavIcon className="w-4 h-4" />
                <span>Navigate with Google Maps</span>
              </button>
              <button
                onClick={() => setSelectedCreche(null)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-xl text-xs cursor-pointer"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
