import { Check, FileText, Upload, X } from 'lucide-react';
import { useState } from 'react';

interface DatasetUploaderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportCustomDataset: (datasetName: string, sensitiveCols: string[]) => void;
}

export function DatasetUploaderModal({
  isOpen,
  onClose,
  onImportCustomDataset
}: DatasetUploaderModalProps) {
  const [datasetName, setDatasetName] = useState('Custom_Credit_Dataset_v1.csv');
  const [targetColumn, setTargetColumn] = useState('approved');
  const [sensitiveCols, setSensitiveCols] = useState('gender, age_group, zipcode');
  const [rawText, setRawText] = useState(`applicant_id,age_group,gender,income,credit_score,zipcode,approved
101,25-34,Female,54000,690,Tier 2,1
102,55+,Male,82000,740,Tier 1,1
103,<25,Female,31000,610,Tier 3,0
104,35-54,Male,67000,710,Tier 1,1`);

  const [importing, setImporting] = useState(false);

  if (!isOpen) return null;

  const handleImport = () => {
    setImporting(true);
    setTimeout(() => {
      setImporting(false);
      onImportCustomDataset(
        datasetName,
        sensitiveCols.split(',').map((s) => s.trim())
      );
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
      <div className="bg-white border border-slate-200 shadow-xl rounded-2xl max-w-2xl w-full p-6 text-slate-800 space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-100">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-base">Import Custom Model / CSV Dataset</h3>
              <p className="text-xs text-slate-500">Map protected columns to run instant Giskard bias audit</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Inputs */}
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Dataset Name:</label>
              <input
                type="text"
                value={datasetName}
                onChange={(e) => setDatasetName(e.target.value)}
                className="w-full bg-slate-50 p-2 rounded-md border border-slate-200 text-slate-800 focus:outline-none focus:border-indigo-600 font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Target Decision Variable:</label>
              <input
                type="text"
                value={targetColumn}
                onChange={(e) => setTargetColumn(e.target.value)}
                className="w-full bg-slate-50 p-2 rounded-md border border-slate-200 text-slate-800 focus:outline-none focus:border-indigo-600 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">
              Protected Sensitive Columns (comma separated):
            </label>
            <input
              type="text"
              value={sensitiveCols}
              onChange={(e) => setSensitiveCols(e.target.value)}
              className="w-full bg-indigo-50/50 p-2 rounded-md border border-indigo-200 text-indigo-900 focus:outline-none focus:border-indigo-600 font-mono font-medium"
            />
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">Paste CSV Sample Data / Model Payload:</label>
            <textarea
              rows={5}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              className="w-full bg-slate-50 p-3 rounded-md border border-slate-200 text-slate-800 font-mono text-[11px] focus:outline-none focus:border-indigo-600"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-xs transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleImport}
            disabled={importing}
            className="px-4 py-2 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs flex items-center gap-2 shadow-xs transition-all cursor-pointer"
          >
            {importing ? (
              <span>Parsing Dataset & Mapping Slices...</span>
            ) : (
              <>
                <Check className="w-4 h-4 text-white" />
                <span>Import & Audit Dataset</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
