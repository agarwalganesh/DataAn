import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { fetchUploadHistory, fetchUploadDetail } from '../redux/filesSlice';
import { fetchAnalysisHistory, setMapping } from '../redux/analysisSlice';
import { 
  FileSpreadsheet, 
  BarChart3, 
  UploadCloud, 
  History, 
  ArrowRight,
  TrendingUp, 
  Award,
  Calendar,
  Sparkles
} from 'lucide-react';
import Loader from '../components/Loader';

const Dashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);
  const { uploads, loading: filesLoading } = useSelector((state) => state.files);
  const { analyses, loading: analysisLoading } = useSelector((state) => state.analysis);

  useEffect(() => {
    dispatch(fetchUploadHistory());
    dispatch(fetchAnalysisHistory());
  }, [dispatch]);

  const handleStartAnalysis = (uploadId) => {
    dispatch(fetchUploadDetail(uploadId)).then(() => {
      navigate('/mapping');
    });
  };

  const isStatsLoading = filesLoading || analysisLoading;

  if (isStatsLoading && uploads.length === 0) {
    return <Loader msg="Loading dashboard overview..." />;
  }

  const totalUploads = uploads.length;
  const totalSavedReports = analyses.length;
  const recentUploads = uploads.slice(0, 3);

  // Count reports that actually have AI insights generated
  const totalAiInsightsUsed = analyses.filter((a) => a.insights && a.insights.trim() !== '').length;

  const joinDate = user?.createdAt 
    ? new Date(user.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
    : new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Welcome banner */}
      <div className="glass-card p-8 bg-gradient-to-r from-slate-900/50 via-slate-900/20 to-slate-900/50">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-slate-100 flex items-center gap-2">
              Welcome back, {user?.name || 'User'}!
              <Sparkles className="w-5 h-5 text-indigo-400 animate-pulse" />
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-xl font-medium">
              Upload spreadsheets, configure variables, generate 2D/3D column charts, and read AI reports.
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold text-slate-400 bg-slate-950/60 p-4 border border-slate-900 rounded-xl">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-400" />
              <span>Joined: {joinDate}</span>
            </div>
            <div className="h-4 w-px bg-slate-800" />
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-emerald-400" />
              <span className="capitalize">{user?.role} Access</span>
            </div>
          </div>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Uploads Count */}
        <div className="glass-card p-6 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-2xs font-bold text-slate-500 uppercase tracking-wider">Spreadsheets Uploaded</p>
            <h3 className="text-2xl font-extrabold text-slate-100">{totalUploads}</h3>
            <p className="text-2xs text-slate-500 font-medium">Workbook uploads history</p>
          </div>
          <div className="p-4 rounded-2xl bg-indigo-500/10 text-indigo-400">
            <FileSpreadsheet className="w-8 h-8" />
          </div>
        </div>

        {/* Saved Analysis Count */}
        <div className="glass-card p-6 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-2xs font-bold text-slate-500 uppercase tracking-wider">Reports Created</p>
            <h3 className="text-2xl font-extrabold text-slate-100">{totalSavedReports}</h3>
            <p className="text-2xs text-slate-500 font-medium">Saved configurations</p>
          </div>
          <div className="p-4 rounded-2xl bg-emerald-500/10 text-emerald-400">
            <BarChart3 className="w-8 h-8" />
          </div>
        </div>

        {/* AI insights used count */}
        <div className="glass-card p-6 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-2xs font-bold text-slate-500 uppercase tracking-wider">AI Insights Consulted</p>
            <h3 className="text-2xl font-extrabold text-slate-100">{totalAiInsightsUsed}</h3>
            <p className="text-2xs text-slate-500 font-medium">Active AI reports generated</p>
          </div>
          <div className="p-4 rounded-2xl bg-purple-500/10 text-purple-400">
            <Sparkles className="w-8 h-8" />
          </div>
        </div>
      </div>

      {/* Main split dashboard section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Recent Activity (Spreadsheets list) */}
        <div className="glass-card p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800/40">
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              Recent Spreadsheet Imports
            </h3>
            <Link to="/history" className="text-2xs font-bold text-slate-500 hover:text-indigo-400 transition-colors">
              View All History
            </Link>
          </div>

          {recentUploads.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <p className="text-xs text-slate-500 mb-4 font-semibold">You have not uploaded any spreadsheets yet.</p>
              <Link to="/upload" className="glass-btn-primary text-2xs">
                Upload First File
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {recentUploads.map((up) => (
                <div 
                  key={up._id}
                  className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 border border-slate-900 bg-slate-950/20 rounded-xl hover:border-slate-800 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-lg bg-indigo-500/10 text-indigo-400">
                      <FileSpreadsheet className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-200">{up.fileName}</p>
                      <p className="text-2xs text-slate-500 font-semibold">
                        Rows: {up.rowCount} | Cols: {up.columns?.length || 0} | Imported on:{' '}
                        {new Date(up.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleStartAnalysis(up._id)}
                    className="glass-btn-secondary text-2xs py-2 px-3 self-end sm:self-auto"
                  >
                    Select & Map Columns
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Saved Reports Log history */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800/40">
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <History className="w-4 h-4 text-indigo-400" />
              Latest Saved Analyses
            </h3>
          </div>

          {analyses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <p className="text-xs text-slate-500 leading-normal font-semibold">
                Mapped configurations will appear here for quick loading.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {analyses.slice(0, 4).map((report) => (
                <div 
                  key={report._id}
                  className="p-3 border border-slate-900 bg-slate-950/20 rounded-xl flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-2xs font-bold text-slate-200 truncate">{report.title}</p>
                    <p className="text-3xs text-slate-500 font-semibold">
                      X: {report.xAxis} | Y: {report.yAxis} ({report.chartType})
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      dispatch(fetchUploadDetail(report.uploadId?._id || report.uploadId)).then(() => {
                        dispatch(setMapping({
                          xAxis: report.xAxis,
                          yAxis: report.yAxis,
                          chartType: report.chartType,
                        }));
                        navigate(`/chart/${report._id}`);
                      });
                    }}
                    className="p-1.5 text-indigo-400 hover:text-white bg-indigo-500/10 hover:bg-indigo-500 rounded-lg transition-colors flex-shrink-0"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
