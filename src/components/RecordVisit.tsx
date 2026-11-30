import React, { useState } from 'react';
import { User, Creche } from '../types';
import { StorageService } from '../services/storageService';
import { ClipboardPenLine, Plus, Trash2, CheckCircle2, MapPin, Calendar, User as UserIcon, AlertCircle, ArrowLeft } from 'lucide-react';
import { ActiveTab } from './Navigation';

interface RecordVisitProps {
  currentUser: User;
  onNavigate: (tab: ActiveTab) => void;
}

export const RecordVisit: React.FC<RecordVisitProps> = ({ currentUser, onNavigate }) => {
  const accessibleCreches = StorageService.getAccessibleCreches(currentUser);
  
  // Sort crèche names alphabetically
  const sortedCreches = [...accessibleCreches].sort((a, b) => a.creche_name.localeCompare(b.creche_name));

  const [selectedCrecheId, setSelectedCrecheId] = useState(sortedCreches[0]?.creche_id || '');
  const [visitDate, setVisitDate] = useState(new Date().toISOString().split('T')[0]);
  const [observations, setObservations] = useState('');
  const [actionPointInputs, setActionPointInputs] = useState<string[]>(['']);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const selectedCreche = sortedCreches.find(c => c.creche_id === selectedCrecheId);

  const handleAddActionPointInput = () => {
    setActionPointInputs([...actionPointInputs, '']);
  };

  const handleRemoveActionPointInput = (index: number) => {
    setActionPointInputs(actionPointInputs.filter((_, i) => i !== index));
  };

  const handleActionPointChange = (index: number, value: string) => {
    const updated = [...actionPointInputs];
    updated[index] = value;
    setActionPointInputs(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!selectedCreche) {
      setErrorMessage('Please select a valid crèche.');
      return;
    }

    if (!observations.trim()) {
      setErrorMessage('Visit observations are required.');
      return;
    }

    // Filter out empty action point entries
    const validActionPoints = actionPointInputs.map(s => s.trim()).filter(s => s.length > 0);

    try {
      StorageService.createVisit(
        {
          creche_id: selectedCreche.creche_id,
          creche_name: selectedCreche.creche_name,
          cluster_id: selectedCreche.cluster_id,
          cluster_name: selectedCreche.cluster_name,
          visit_date: visitDate,
          visiting_user_id: currentUser.user_id,
          visiting_user_name: currentUser.name,
          observations: observations.trim()
        },
        validActionPoints
      );

      const isOffline = !navigator.onLine;
      setSuccessMessage(
        isOffline 
          ? 'Visit saved offline successfully! Queued for synchronization when connection returns.' 
          : 'Visit and action points recorded and synced successfully!'
      );

      // Reset form
      setObservations('');
      setActionPointInputs(['']);

      setTimeout(() => {
        onNavigate('tracker');
      }, 2000);

    } catch (err: any) {
      setErrorMessage('Failed to save visit. Please try again.');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20 lg:pb-6">
      
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <ClipboardPenLine className="w-5 h-5 text-emerald-600" />
              <span>Record Field Visit & Action Points</span>
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Document monitoring observations and issue actionable items for assigned crèches.
            </p>
          </div>
          <button
            onClick={() => onNavigate('dashboard')}
            className="text-xs text-slate-600 hover:text-slate-900 font-semibold flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
        </div>
      </div>

      {successMessage && (
        <div className="p-4 bg-emerald-50 border-l-4 border-emerald-500 text-emerald-800 text-xs rounded-r-xl flex items-center gap-3 shadow-sm animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
          <span className="font-medium">{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 bg-red-50 border-l-4 border-red-500 text-red-700 text-xs rounded-r-xl flex items-center gap-3 shadow-sm animate-in fade-in">
          <AlertCircle className="w-5 h-5 shrink-0 text-red-500" />
          <span className="font-medium">{errorMessage}</span>
        </div>
      )}

      {/* Visit Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        
        {/* Crèche Selection */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
            Select Crèche <span className="text-red-500">*</span>
          </label>
          <select
            value={selectedCrecheId}
            onChange={(e) => setSelectedCrecheId(e.target.value)}
            required
            className="w-full px-3.5 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {sortedCreches.map(creche => (
              <option key={creche.creche_id} value={creche.creche_id}>
                {creche.creche_name} ({creche.cluster_id} - {creche.cluster_name})
              </option>
            ))}
          </select>
        </div>

        {/* Auto-populated details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
          <div>
            <span className="block text-[11px] font-semibold text-slate-500 uppercase">Cluster (Auto-populated)</span>
            <span className="text-sm font-bold text-slate-800">{selectedCreche?.cluster_name || 'N/A'}</span>
          </div>
          <div>
            <span className="block text-[11px] font-semibold text-slate-500 uppercase">Crèche Supervisor (Auto-populated)</span>
            <span className="text-sm font-bold text-slate-800">{selectedCreche?.supervisor_name || 'N/A'}</span>
          </div>
          <div>
            <span className="block text-[11px] font-semibold text-slate-500 uppercase">Visiting Team Member</span>
            <span className="text-sm font-bold text-slate-800">{currentUser.name} ({currentUser.role})</span>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">Visit Date</label>
            <input
              type="date"
              value={visitDate}
              onChange={(e) => setVisitDate(e.target.value)}
              required
              className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        {/* Visit Observations */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
            Visit Observations & Findings (Multiline) <span className="text-red-500">*</span>
          </label>
          <textarea
            rows={4}
            required
            value={observations}
            onChange={(e) => setObservations(e.target.value)}
            placeholder="Record observations regarding attendance, nutrition stock, hygiene, teaching-learning materials, caregiver interaction, etc."
            className="w-full px-3.5 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          ></textarea>
        </div>

        {/* Action Points Section */}
        <div className="pt-4 border-t border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Action Points</h3>
              <p className="text-xs text-slate-500">Add distinct corrective or preventive action items (optional; can submit visit with zero action points).</p>
            </div>
            <button
              type="button"
              onClick={handleAddActionPointInput}
              className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Action Point</span>
            </button>
          </div>

          <div className="space-y-3">
            {actionPointInputs.map((inputVal, index) => (
              <div key={index} className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-400 w-6 text-center">{index + 1}.</span>
                <input
                  type="text"
                  value={inputVal}
                  onChange={(e) => handleActionPointChange(index, e.target.value)}
                  placeholder={`Describe action point #${index + 1} (e.g. Repair weighing scale, restock THR)...`}
                  className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                {actionPointInputs.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveActionPointInput(index)}
                    className="p-2.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition-all cursor-pointer"
                    title="Remove action point"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-6 border-t border-slate-200 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-xl text-xs cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-medium rounded-xl text-xs shadow-lg shadow-emerald-600/20 cursor-pointer flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Save & Submit Visit</span>
          </button>
        </div>

      </form>

    </div>
  );
};
