// frontend/src/components/DocumentUpload.tsx
import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { documentAPI } from '../api/client';
import { Upload, FileText, CheckCircle2, FileSearch } from 'lucide-react';

const DOC_TYPES = [
  { value: 'form16', label: 'Form 16', icon: '📋' },
  { value: 'receipt', label: 'Receipt', icon: '🧾' },
  { value: 'invoice', label: 'Invoice', icon: '📑' },
];

export default function DocumentUpload() {
  const [uploading, setUploading] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [docType, setDocType] = useState('form16');

  const onDrop = useCallback(async (files: File[]) => {
    setUploading(true);
    for (const file of files) {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('doc_type', docType);
      fd.append('user_id', '1');
      const res = await documentAPI.upload(fd);
      setResults(r => [...r, { name: file.name, data: res.data }]);
    }
    setUploading(false);
  }, [docType]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'application/pdf': ['.pdf'], 'image/*': ['.jpg', '.png'] }
  });

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800">Tax Documents</h2>
        <p className="text-sm text-slate-500 mt-1">Upload your tax documents for AI-powered OCR extraction</p>
      </div>

      {/* Doc Type Selector */}
      <div className="mb-6">
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Document Type</label>
        <div className="flex gap-3">
          {DOC_TYPES.map(t => (
            <button key={t.value} onClick={() => setDocType(t.value)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-[13px] font-semibold border transition-all ${docType === t.value
                  ? 'bg-primary-600 border-primary-600 text-white shadow-md shadow-primary-600/20'
                  : 'bg-white border-surface-border text-slate-600 hover:border-primary-300 hover:text-primary-600'
                }`}>
              <span>{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Dropzone */}
      <div {...getRootProps()} className={`border-2 border-dashed rounded-2xl p-16 text-center cursor-pointer transition-all bg-white ${isDragActive ? 'border-primary-400 bg-primary-50' : 'border-slate-200 hover:border-primary-300 hover:bg-primary-50/30'
        }`}>
        <input {...getInputProps()} />
        <div className="flex flex-col items-center gap-4">
          {uploading ? (
            <>
              <div className="w-14 h-14 rounded-2xl bg-amber-50 flex items-center justify-center">
                <FileSearch className="w-7 h-7 text-amber-500 animate-pulse" />
              </div>
              <div>
                <p className="text-[15px] font-semibold text-slate-700">Processing OCR...</p>
                <p className="text-[13px] text-slate-400 mt-1">Extracting data from your document</p>
              </div>
            </>
          ) : (
            <>
              <div className="w-14 h-14 rounded-2xl bg-primary-50 flex items-center justify-center">
                <Upload className="w-7 h-7 text-primary-500" />
              </div>
              <div>
                <p className="text-[15px] font-semibold text-slate-700">
                  Drop PDF or image here, or <span className="text-primary-600">browse</span>
                </p>
                <p className="text-[13px] text-slate-400 mt-1">Supports: Form 16 (PDF), receipts, invoices • Max 10MB</p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Results */}
      {results.length > 0 && (
        <div className="mt-6 space-y-4">
          <h3 className="text-sm font-semibold text-slate-600">Processed Documents</h3>
          {results.map((r, i) => (
            <div key={i} className="bg-white border border-surface-border rounded-xl p-5 shadow-card card-hover">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                </div>
                <div>
                  <p className="text-[14px] font-semibold text-slate-700">{r.name}</p>
                  <p className="text-[12px] text-green-600 font-medium">Analysis Complete • 100% Secure</p>
                </div>
              </div>
              <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
                <pre className="text-[11px] text-slate-600 overflow-auto max-h-48 font-mono">
                  {JSON.stringify(r.data.extracted_data, null, 2)}
                </pre>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}