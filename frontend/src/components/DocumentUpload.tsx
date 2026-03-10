// frontend/src/components/DocumentUpload.tsx
import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { documentAPI } from '../api/client';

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
    onDrop, accept: { 'application/pdf': ['.pdf'], 'image/*': ['.jpg','.png'] }
  });

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">Upload Documents</h2>

      {/* Doc Type Selector */}
      <div className="flex gap-3 mb-6">
        {['form16','receipt','invoice'].map(t => (
          <button key={t} onClick={() => setDocType(t)}
            className={`px-4 py-2 rounded-lg text-sm border transition-all ${
              docType === t ? 'bg-violet-500/10 border-violet-500 text-violet-400' : 'border-gray-800 text-gray-400'
            }`}>{t.toUpperCase()}</button>
        ))}
      </div>

      {/* Dropzone */}
      <div {...getRootProps()} className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all ${
        isDragActive ? 'border-cyan-500 bg-cyan-500/5' : 'border-gray-800 hover:border-gray-700'
      }`}>
        <input {...getInputProps()} />
        <div className="text-5xl mb-4">{uploading ? '⏳' : '📤'}</div>
        <p className="text-gray-400">{uploading ? "Processing OCR..." : "Drop PDF or image here, or click to browse"}</p>
        <p className="text-gray-600 text-sm mt-1">Supports: Form 16 (PDF), receipts, invoices</p>
      </div>

      {/* Results */}
      {results.map((r, i) => (
        <div key={i} className="mt-4 bg-gray-900 border border-gray-800 rounded-xl p-5">
          <p className="text-sm font-medium text-green-400 mb-2">✅ {r.name} — OCR Complete</p>
          <pre className="text-xs text-gray-500 overflow-auto max-h-48">
            {JSON.stringify(r.data.extracted_data, null, 2)}
          </pre>
        </div>
      ))}
    </div>
  );
}