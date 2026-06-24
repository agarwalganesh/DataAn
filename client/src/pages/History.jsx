import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchUploadHistory, deleteUpload, fetchUploadDetail } from '../redux/filesSlice';
import { fetchAnalysisHistory, setMapping, deleteAnalysis } from '../redux/analysisSlice';
import { 
  FileSpreadsheet, 
  BarChart3, 
  Trash2, 
  Play, 
  Clock, 
  Search,
  SlidersHorizontal
} from 'lucide-react';
import Loader from '../components/Loader';
import toast from 'react-hot-toast';

const History = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { uploads, loading: uploadsLoading } = useSelector((state) => state.files);
  const { analyses, loading: analysesLoading } = useSelector((state) => state.analysis);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    dispatch(fetchUploadHistory());
    dispatch(fetchAnalysisHistory());
  }, [dispatch]);

  const handleStartAnalysis = (uploadId) => {
    const toastId = toast.loading('Loading spreadsheet records...');
    dispatch(fetchUploadDetail(uploadId)).then((action) => {
      toast.dismiss(toastId);
      if (fetchUploadDetail.fulfilled.match(action)) {
        navigate('/mapping');
      } else {
        toast.error('Failed to load file detail');
      }
    });
  };

  const handleLoadAnalysis = (report) => {
    const toastId = toast.loading('Re-hydrating chart report variables...');
    dispatch(fetchUploadDetail(report.uploadId?._id || report.uploadId)).then((action) => {
      toast.dismiss(toastId);
      if (fetchUploadDetail.fulfilled.match(action)) {
        dispatch(
          setMapping({
            xAxis: report.xAxis,
            yAxis: report.yAxis,
            chartType: report.chartType,
          })
        );
        navigate(`/chart/${report._id}`);
      } else {
        toast.error('Linked spreadsheet file not found or has been deleted');
      }
    });
  };

  const handleDeleteUpload = (id, e) => {
    e.stopPropagation();
    if (window.confirm('Delete this spreadsheet? This deletes all associated charts.')) {
      dispatch(deleteUpload(id)).then((action) => {
        if (deleteUpload.fulfilled.match(action)) {
          toast.success('File deleted successfully');
          dispatch(fetchAnalysisHistory()); // reload reports
        } else {
          toast.error('Failed to delete file');
        }
      });
    }
  };

  const handleDeleteReport = (id, e) => {
    e.stopPropagation();
    if (window.confirm('Delete this saved analysis report?')) {
      dispatch(deleteAnalysis(id)).then((action) => {
        if (deleteAnalysis.fulfilled.match(action)) {
          toast.success('Analysis report removed');
          dispatch(fetchAnalysisHistory());
        } else {
          toast.error('Failed to delete report');
        }
      });
    }
  };

  // Search & Filter saved reports
  const filteredAnalyses = analyses.filter((report) => {
    const matchesSearch = 
      report.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.fileName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'all' || report.chartType === filterType;
    return matchesSearch && matchesFilter;
  });

  const isLoading = uploadsLoading || analysesLoading;

  if (isLoading && uploads.length === 0 && analyses.length === 0) {
    return <Loader msg="Gathering activity historical data..." />;
  }

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Uploaded Sheets Section */}
      <div className="glass-card p-6">
        <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-800/40">
          <FileSpreadsheet className="w-5 h-5 text-indigo-400" />
          <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wide">
            My Ingested Excel Sheets ({uploads.length})
          </h3>
        </div>

        {uploads.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-xs text-slate-500 font-semibold mb-4">No uploaded files in record history.</p>
            <button onClick={() => navigate('/upload')} className="glass-btn-primary text-2xs py-2 px-4 mx-auto">
              Upload Sheet
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {uploads.map((up) => (
              <div 
                key={up._id}
                onClick={() => handleStartAnalysis(up._id)}
                className="flex items-center justify-between p-4 border border-slate-900 bg-slate-950/20 rounded-xl hover:border-slate-800 cursor-pointer transition-all duration-200"
              >
                <div className="min-w-0 pr-4">
                  <p className="text-xs font-bold text-slate-200 truncate">{up.fileName}</p>
                  <p className="text-3xs text-slate-500 font-semibold mt-1">
                    Rows: {up.rowCount} | Cols: {up.columns?.length || 0}
                  </p>
                  <p className="text-3xs text-slate-600 flex items-center gap-1 mt-1 font-semibold">
                    <Clock className="w-3 h-3" />
                    {new Date(up.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleStartAnalysis(up._id);
                    }}
                    className="p-2 text-indigo-400 hover:text-white bg-indigo-500/10 hover:bg-indigo-600 rounded-lg transition-colors"
                  >
                    <Play className="w-3 h-3 fill-current" />
                  </button>
                  <button
                    onClick={(e) => handleDeleteUpload(up._id, e)}
                    className="p-2 text-rose-500 hover:text-white bg-rose-500/10 hover:bg-rose-600 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Saved Analysis Section (Table view as requested) */}
      <div className="glass-card p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800/40">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wide">
              Saved Analysis Reports ({filteredAnalyses.length})
            </h3>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                <Search className="w-3.5 h-3.5" />
              </span>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search reports..."
                className="glass-input pl-9 py-1.5 text-xs w-48"
              />
            </div>
            
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                <SlidersHorizontal className="w-3.5 h-3.5" />
              </span>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="glass-input pl-9 py-1.5 text-xs pr-8 cursor-pointer"
              >
                <option value="all">All Charts</option>
                <option value="bar">Bar</option>
                <option value="line">Line</option>
                <option value="pie">Pie</option>
                <option value="scatter">Scatter</option>
                <option value="3d-column">3D Column</option>
              </select>
            </div>
          </div>
        </div>

        {filteredAnalyses.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-xs text-slate-500 font-semibold">No saved analysis reports match your queries.</p>
          </div>
        ) : (
          <div className="overflow-x-auto border border-slate-900 rounded-xl">
            <table className="custom-table w-full whitespace-nowrap">
              <thead>
                <tr>
                  <th>File Name</th>
                  <th>Chart Type</th>
                  <th>X Axis</th>
                  <th>Y Axis</th>
                  <th>Date Saved</th>
                  <th className="w-20 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAnalyses.map((report) => (
                  <tr 
                    key={report._id} 
                    onClick={() => handleLoadAnalysis(report)}
                    className="hover:bg-slate-900/35 cursor-pointer transition-colors"
                  >
                    <td className="text-xs font-bold text-slate-200">
                      <p className="truncate max-w-xs">{report.title}</p>
                      <p className="text-3xs text-slate-500 font-semibold">{report.fileName}</p>
                    </td>
                    <td className="text-xs">
                      <span className="px-2 py-0.5 text-3xs font-extrabold uppercase rounded bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                        {report.chartType}
                      </span>
                    </td>
                    <td className="text-xs text-slate-400 font-medium">{report.xAxis}</td>
                    <td className="text-xs text-slate-400 font-medium">{report.yAxis}</td>
                    <td className="text-2xs text-slate-500 font-semibold">
                      {new Date(report.createdAt).toLocaleDateString()}
                    </td>
                    <td className="text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleLoadAnalysis(report);
                          }}
                          className="p-1.5 text-emerald-400 hover:text-white bg-emerald-500/10 hover:bg-emerald-600 rounded-lg transition-colors"
                          title="Render Chart"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                        </button>
                        <button
                          onClick={(e) => handleDeleteReport(report._id, e)}
                          className="p-1.5 text-rose-500 hover:text-white bg-rose-500/10 hover:bg-rose-600 rounded-lg transition-colors"
                          title="Delete Report"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};

export default History;
