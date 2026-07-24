import React, { useState } from 'react';
import { Upload, FileSpreadsheet, X, CheckCircle, ArrowLeft, Download, Loader2 } from 'lucide-react';

const BulkUpload = ({ onBack }) => {
  const [file,          setFile]          = useState(null);
  const [uploading,     setUploading]     = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [dragActive,    setDragActive]    = useState(false);

  const validateFile = (f) => f && (f.name.endsWith('.csv') || f.name.endsWith('.xlsx'));

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (validateFile(f)) { setFile(f); setUploadSuccess(false); }
    else alert('Please upload a valid Excel (.xlsx) or CSV file.');
  };

  const handleDrag = (e) => {
    e.preventDefault(); e.stopPropagation();
    setDragActive(e.type === 'dragenter' || e.type === 'dragover');
  };

  const handleDrop = (e) => {
    e.preventDefault(); e.stopPropagation();
    setDragActive(false);
    const f = e.dataTransfer.files[0];
    if (validateFile(f)) { setFile(f); setUploadSuccess(false); }
    else alert('Please upload a valid Excel (.xlsx) or CSV file.');
  };

  const handleUpload = () => {
    if (!file) return;
    setUploading(true);
    setTimeout(() => {
      setUploading(false);
      setUploadSuccess(true);
      setFile(null);
    }, 2000);
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="p-2 rounded-xl text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors">
          <ArrowLeft size={18} />
        </button>
        <div>
          <p className="text-[11px] font-bold text-teal-500 uppercase tracking-widest mb-0.5">TPO · Students</p>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Bulk Upload Students</h2>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-50 flex items-center gap-2.5">
          <div className="w-7 h-7 bg-teal-50 text-teal-600 rounded-lg flex items-center justify-center"><Upload size={14} /></div>
          <h3 className="text-sm font-semibold text-gray-800">Import via Excel or CSV</h3>
        </div>

        <div className="p-6 space-y-6">
          {/* Step 1 */}
          <div className="p-4 bg-teal-50 border border-teal-100 rounded-xl flex items-start gap-4">
            <div className="p-2 bg-teal-100 rounded-lg text-teal-600 flex-shrink-0"><FileSpreadsheet size={20} /></div>
            <div className="flex-1">
              <h3 className="font-semibold text-teal-900 text-sm">Step 1: Download Template</h3>
              <p className="text-xs text-teal-700 mt-1">Use our standard template. Do not change column headers.</p>
              <button className="mt-3 text-xs font-semibold text-teal-600 hover:text-teal-800 flex items-center gap-1.5 transition">
                <Download size={13} /> Download Sample CSV
              </button>
            </div>
          </div>

          {/* Step 2 */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">Step 2: Upload Your File</p>
            <div
              className={`relative border-2 border-dashed rounded-xl p-10 text-center transition-all ${
                dragActive ? 'border-teal-500 bg-teal-50' : 'border-gray-200 hover:border-gray-300'
              } ${file ? 'bg-gray-50' : ''}`}
              onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}
            >
              <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleFileChange} accept=".csv,.xlsx" />

              {!file ? (
                <div className="space-y-3 pointer-events-none">
                  <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto text-gray-300">
                    <Upload size={28} />
                  </div>
                  <p className="text-sm font-semibold text-gray-600">Click or Drag &amp; Drop to Upload</p>
                  <p className="text-xs text-gray-400">Supported: .xlsx, .csv</p>
                </div>
              ) : (
                <div className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-gray-100 pointer-events-none relative z-10">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><FileSpreadsheet size={20} /></div>
                    <div className="text-left">
                      <p className="font-semibold text-gray-800 text-sm truncate max-w-[180px]">{file.name}</p>
                      <p className="text-xs text-gray-400">{(file.size / 1024).toFixed(2)} KB</p>
                    </div>
                  </div>
                  <button
                    onClick={(e) => { e.preventDefault(); setFile(null); }}
                    className="p-1 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-red-500 pointer-events-auto transition"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Success */}
          {uploadSuccess && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3">
              <CheckCircle className="text-emerald-600 flex-shrink-0" size={20} />
              <div>
                <p className="font-semibold text-emerald-800 text-sm">Upload Successful!</p>
                <p className="text-xs text-emerald-600">Students have been added to the database.</p>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-50">
            <button onClick={onBack} className="px-4 py-2.5 text-sm font-semibold text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-colors">Cancel</button>
            <button
              onClick={handleUpload}
              disabled={!file || uploading}
              className={`inline-flex items-center gap-2 text-sm font-semibold px-5 py-2.5 rounded-xl transition-all ${
                !file ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-teal-600 hover:bg-teal-700 text-white shadow-sm shadow-teal-200'
              }`}
            >
              {uploading ? <><Loader2 size={14} className="animate-spin" /> Uploading…</> : <>Upload Students</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BulkUpload;