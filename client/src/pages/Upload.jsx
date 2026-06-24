import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { uploadFile, clearCurrentUpload, clearFileErrors } from '../redux/filesSlice';
import FileDropzone from '../components/FileDropzone';
import { resetMapping } from '../redux/analysisSlice';
import { 
  FileSpreadsheet, 
  ArrowRight, 
  ChevronLeft, 
  ChevronRight, 
  Grid 
} from 'lucide-react';
import toast from 'react-hot-toast';

const Upload = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [selectedFile, setSelectedFile] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10; // Show first 10 rows in preview

  const { uploading, currentUpload, error } = useSelector((state) => state.files);

  useEffect(() => {
    dispatch(clearCurrentUpload());
    dispatch(clearFileErrors());
    dispatch(resetMapping());
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  const handleFileChange = (file) => {
    setSelectedFile(file);
  };

  const handleUploadSubmit = () => {
    if (!selectedFile) {
      toast.error('Please drop or select a file first.');
      return;
    }
    const formData = new FormData();
    formData.append('excelFile', selectedFile);
    
    const toastId = toast.loading('Uploading and parsing cells...');
    dispatch(uploadFile(formData)).then((action) => {
      if (uploadFile.fulfilled.match(action)) {
        toast.success('Successfully parsed spreadsheet!', { id: toastId });
      } else {
        toast.dismiss(toastId);
      }
    });
  };

  const totalRows = currentUpload?.parsedData?.length || 0;
  const totalPages = Math.ceil(totalRows / rowsPerPage);

  const paginatedData = React.useMemo(() => {
    if (!currentUpload || !currentUpload.parsedData) return [];
    const startIndex = (currentPage - 1) * rowsPerPage;
    return currentUpload.parsedData.slice(startIndex, startIndex + rowsPerPage);
  }, [currentUpload, currentPage]);

  const handlePrevPage = () => {
    setCurrentPage((prev) => Math.max(1, prev - 1));
  };

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(totalPages, prev + 1));
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="max-w-4xl mx-auto space-y-6">
        
        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-800/40">
            <FileSpreadsheet className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wide">
              Excel Spreadsheet Loader
            </h3>
          </div>

          <FileDropzone onFileSelected={handleFileChange} loading={uploading} />

          {selectedFile && !currentUpload && (
            <div className="mt-6 flex justify-end">
              <button
                onClick={handleUploadSubmit}
                disabled={uploading}
                className="glass-btn-primary w-full sm:w-auto"
              >
                {uploading ? 'Processing File...' : 'Parse and Ingest Spreadsheet'}
              </button>
            </div>
          )}
        </div>

        {/* Tabular preview of parsed excel sheet */}
        {currentUpload && (
          <div className="glass-card p-6 border-emerald-500/10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800/40">
              <div className="flex items-center gap-2">
                <Grid className="w-5 h-5 text-emerald-400" />
                <div>
                  <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wide">
                    Spreadsheet Grid Preview (First 10 Rows)
                  </h3>
                  <p className="text-3xs text-slate-500 font-semibold uppercase tracking-wider">
                    First sheet: {currentUpload.fileName} ({totalRows} records parsed)
                  </p>
                </div>
              </div>
              <button
                onClick={() => navigate('/mapping/' + currentUpload._id)}
                className="glass-btn-primary text-xs py-2 px-4 gap-1.5 self-end sm:self-auto bg-emerald-600 hover:bg-emerald-500 focus:ring-emerald-500/50"
              >
                Proceed to Map Fields
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Table grid preview */}
            <div className="overflow-x-auto border border-slate-900 rounded-xl">
              <table className="custom-table w-full whitespace-nowrap">
                <thead>
                  <tr>
                    <th className="w-12 text-center">#</th>
                    {currentUpload.columns?.map((header) => (
                      <th key={header}>{header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paginatedData.map((row, idx) => {
                    const rowNum = (currentPage - 1) * rowsPerPage + idx + 1;
                    return (
                      <tr key={idx} className="hover:bg-slate-900/40 transition-colors">
                        <td className="text-center font-mono text-slate-500 text-xs border-r border-slate-900/60 bg-slate-950/20">
                          {rowNum}
                        </td>
                        {currentUpload.columns?.map((header) => (
                          <td key={header} className="text-xs">
                            {row[header] !== null && row[header] !== undefined 
                              ? String(row[header]) 
                              : <span className="text-slate-600 italic">null</span>}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-900/60">
                <p className="text-2xs text-slate-500 font-semibold">
                  Showing rows {(currentPage - 1) * rowsPerPage + 1} to{' '}
                  {Math.min(currentPage * rowsPerPage, totalRows)} of {totalRows}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePrevPage}
                    disabled={currentPage === 1}
                    className="p-2 rounded-lg border border-slate-800 bg-slate-950/40 text-slate-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-bold text-slate-300">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    onClick={handleNextPage}
                    disabled={currentPage === totalPages}
                    className="p-2 rounded-lg border border-slate-800 bg-slate-950/40 text-slate-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Upload;
