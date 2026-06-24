import React, { useState, useRef } from 'react';
import { FileSpreadsheet, Upload, X, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';

const FileDropzone = ({ onFileSelected, loading }) => {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const inputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const validateAndSelect = (selectedFile) => {
    if (!selectedFile) return;

    // Check extension
    const ext = selectedFile.name.split('.').pop().toLowerCase();
    if (ext !== 'xlsx' && ext !== 'xls') {
      toast.error('Invalid file format. Please upload an Excel file (.xlsx, .xls)');
      return;
    }

    // Limit size to 10MB
    if (selectedFile.size > 10 * 1024 * 1024) {
      toast.error('File size exceeds the 10MB limit.');
      return;
    }

    setFile(selectedFile);
    onFileSelected(selectedFile);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSelect(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      validateAndSelect(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    inputRef.current.click();
  };

  const handleRemove = () => {
    setFile(null);
    onFileSelected(null);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  return (
    <div className="w-full">
      <form
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onSubmit={(e) => e.preventDefault()}
        className={`relative flex flex-col items-center justify-center w-full min-h-64 p-6 border-2 border-dashed rounded-2xl transition-all duration-200 ${
          dragActive
            ? 'border-indigo-500 bg-indigo-500/5'
            : file
            ? 'border-emerald-500/50 bg-emerald-500/5'
            : 'border-slate-800 hover:border-indigo-500/50 bg-slate-900/10'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          accept=".xlsx, .xls"
          onChange={handleChange}
          disabled={loading}
        />

        {!file ? (
          <div className="flex flex-col items-center justify-center text-center">
            <div className="p-4 mb-4 rounded-full bg-indigo-500/10 text-indigo-400">
              <Upload className="w-8 h-8 animate-bounce" />
            </div>
            <p className="text-sm font-semibold text-slate-200 mb-1">
              Drag & Drop your Excel workbook here
            </p>
            <p className="text-xs text-slate-500 mb-4">
              Supports .xlsx and .xls formats (Max 10MB)
            </p>
            <button
              type="button"
              onClick={onButtonClick}
              disabled={loading}
              className="glass-btn-primary text-xs"
            >
              Browse Local Files
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center w-full max-w-md">
            <div className="flex items-center gap-3 w-full p-4 rounded-xl bg-slate-950/80 border border-emerald-500/20">
              <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-400">
                <FileSpreadsheet className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-200 truncate">{file.name}</p>
                <p className="text-2xs text-slate-500">
                  {Math.round((file.size / 1024) * 100) / 100} KB
                </p>
              </div>
              <button
                type="button"
                onClick={handleRemove}
                disabled={loading}
                className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-900 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default FileDropzone;
