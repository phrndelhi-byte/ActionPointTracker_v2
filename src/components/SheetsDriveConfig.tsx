import React, { useState } from 'react';
import { User, AppConfig } from '../types';
import { StorageService } from '../services/storageService';
import { Settings, Save, CheckCircle2, Shield, FileSpreadsheet, HardDrive, Key } from 'lucide-react';

interface SheetsDriveConfigProps {
  currentUser: User;
}

export const SheetsDriveConfig: React.FC<SheetsDriveConfigProps> = ({ currentUser }) => {
  const [config, setConfig] = useState<AppConfig>(StorageService.getConfig());
  const [success, setSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    StorageService.saveConfig(config);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 lg:pb-6">
      
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <Settings className="w-5 h-5 text-emerald-600" />
          <span>Google Sheets & Google Drive Configuration</span>
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Configure authoritative spreadsheet IDs and backup folder mappings for the Odisha Crèche project.
        </p>
      </div>

      {success && (
        <div className="p-4 bg-emerald-50 border-l-4 border-emerald-500 text-emerald-800 text-xs rounded-r-xl flex items-center gap-3 shadow-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span className="font-medium">Configuration settings updated successfully!</span>
        </div>
      )}

      {/* Config Form */}
      <form onSubmit={handleSave} className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Crèche Master Sheet ID (Spreadsheet ID or URL)
            </label>
            <input
              type="text"
              value={config.crecheMasterSheetId}
              onChange={(e) => setConfig({ ...config, crecheMasterSheetId: e.target.value })}
              className="w-full px-3.5 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <p className="text-[10px] text-slate-400 mt-1">Source: https://docs.google.com/spreadsheets/d/18VNFBIkskA7FkWpzmNh1gUEb4AAhFU9x</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Human Resources (HR) & User Directory Sheet ID
            </label>
            <input
              type="text"
              value={config.hrSheetId}
              onChange={(e) => setConfig({ ...config, hrSheetId: e.target.value })}
              className="w-full px-3.5 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <p className="text-[10px] text-slate-400 mt-1">Source: https://docs.google.com/spreadsheets/d/1ARFT_3JGxeFVTVny10_q6qBtadm4jB8b</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Google Drive Backup Folder ID
            </label>
            <input
              type="text"
              value={config.driveFolderId}
              onChange={(e) => setConfig({ ...config, driveFolderId: e.target.value })}
              className="w-full px-3.5 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <p className="text-[10px] text-slate-400 mt-1">Designated Google Drive folder for periodic exports and backups.</p>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200 flex justify-end">
          <button
            type="submit"
            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-md flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Configuration</span>
          </button>
        </div>

      </form>

      {/* Setup Instructions Card */}
      <div className="bg-slate-900 text-slate-300 rounded-2xl p-6 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <Shield className="w-4 h-4 text-emerald-400" />
          <span>Google Cloud & API Setup Instructions</span>
        </h3>
        <ol className="list-decimal list-inside space-y-2 text-xs leading-relaxed text-slate-400">
          <li>Create a Google Cloud Project with Google Sheets API and Google Drive API enabled.</li>
          <li>Generate a Service Account JSON key and store it securely on the Node.js backend server (`process.env.GOOGLE_SERVICE_ACCOUNT_KEY`).</li>
          <li>Share the authoritative Google Sheets (Crèche Master, HR Directory) with the Service Account email address with Viewer permissions.</li>
          <li>Grant the Service Account Editor permissions on the designated Google Drive backup folder.</li>
          <li>Primary user data and login identity configured for <span className="text-emerald-300 font-semibold">phrn.delhi@gmail.com</span>.</li>
        </ol>
      </div>

    </div>
  );
};
