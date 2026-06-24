import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { setMapping, saveAnalysis, generateAIInsights, fetchAnalysisDetail } from '../redux/analysisSlice';
import { fetchUploadDetail } from '../redux/filesSlice';
import ChartRenderer2D from '../components/ChartRenderer2D';
import ChartRenderer3D from '../components/ChartRenderer3D';
import DownloadButtons from '../components/DownloadButtons';
import Loader from '../components/Loader';
import { 
  ArrowLeft, 
  Save, 
  Sparkles, 
} from 'lucide-react';
import toast from 'react-hot-toast';
const parseBoldText = (text) => {
  if (!text) return '';
  const parts = text.split(/\*\*(.*?)\*\*/g);
  return parts.map((part, index) => {
    return index % 2 === 1 ? (
      <strong key={index} className="font-extrabold text-slate-100 text-indigo-300">
        {part}
      </strong>
    ) : (
      part
    );
  });
};

const ChartView = () => {
  const { analysisId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { currentUpload, loading: fileLoading } = useSelector((state) => state.files);
  const { xAxis, yAxis, chartType, insights, loading: analysisLoading, aiLoading } = useSelector(
    (state) => state.analysis
  );

  const [reportTitle, setReportTitle] = useState('');
  const [showSaveModal, setShowSaveModal] = useState(false);

  useEffect(() => {
    if (analysisId && analysisId !== 'new') {
      // Load saved analysis from DB
      dispatch(fetchAnalysisDetail(analysisId)).then((action) => {
        if (fetchAnalysisDetail.fulfilled.match(action)) {
          const targetUploadId = action.payload.uploadId?._id || action.payload.uploadId;
          dispatch(fetchUploadDetail(targetUploadId));
          setReportTitle(action.payload.title || 'Saved Analysis Report');
        } else {
          toast.error('Failed to load saved report details');
          navigate('/dashboard');
        }
      });
    }
  }, [dispatch, analysisId]);

  useEffect(() => {
    if (analysisId === 'new') {
      if (!currentUpload) {
        navigate('/upload');
      } else {
        setReportTitle(`${currentUpload.fileName} Analysis`);
      }
    }
  }, [currentUpload, analysisId, navigate]);

  const handleChartTypeToggle = (val) => {
    dispatch(setMapping({ chartType: val }));
  };

  const handleSaveConfig = () => {
    if (!reportTitle.trim()) {
      toast.error('Please specify a report title');
      return;
    }

    const uploadId = currentUpload?._id || (analysisId !== 'new' ? analysisId : '');

    dispatch(
      saveAnalysis({
        uploadId: currentUpload?._id,
        xAxis,
        yAxis,
        chartType,
        title: reportTitle,
        insights: insights || '',
      })
    ).then((action) => {
      if (saveAnalysis.fulfilled.match(action)) {
        toast.success('Analysis report saved to dashboard!');
        setShowSaveModal(false);
        // Redirect to new ID route
        navigate(`/chart/${action.payload._id}`);
      } else {
        toast.error('Failed to save configuration');
      }
    });
  };

  const handleAIInsightGenerate = () => {
    const uploadId = currentUpload?._id;
    if (!uploadId) return;

    dispatch(
      generateAIInsights({
        uploadId,
        xAxis,
        yAxis,
      })
    ).then((action) => {
      if (generateAIInsights.fulfilled.match(action)) {
        toast.success('AI insights generated successfully!');
      } else {
        toast.error('Failed to fetch AI insights');
      }
    });
  };

  const pageLoading = fileLoading || analysisLoading;

  if (pageLoading && !currentUpload) {
    return <Loader msg="Loading visualization layout..." />;
  }

  if (!currentUpload) return null;

  return (
    <div className="space-y-8 animate-fade-in relative">
      
      {/* Top action row */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <button
          onClick={() => {
            if (analysisId !== 'new') {
              navigate('/history');
            } else {
              navigate(`/mapping/${currentUpload._id}`);
            }
          }}
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          {analysisId !== 'new' ? 'Back to History' : 'Back to Mapping'}
        </button>

        <div className="flex flex-wrap items-center gap-3">
          {analysisId === 'new' && (
            <button
              onClick={() => setShowSaveModal(true)}
              className="glass-btn-secondary text-xs py-2 px-4 flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5 text-indigo-400" />
              Save Report
            </button>
          )}
          
          <button
            onClick={handleAIInsightGenerate}
            disabled={aiLoading}
            className="glass-btn-primary text-xs py-2 px-4 flex items-center gap-1.5 shadow-indigo-500/10 hover:shadow-indigo-500/20"
          >
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            {aiLoading ? 'Asking AI...' : 'Ask AI Insights'}
          </button>

          <DownloadButtons elementId="analytics-visuals" reportTitle={reportTitle.replace(/\s+/g, '-').toLowerCase()} />
        </div>
      </div>

      {/* Main chart visualizer container */}
      <div id="analytics-visuals" className="glass-card p-6 border-slate-800/60 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/40 pb-4">
          <div>
            <h3 className="text-base font-bold text-slate-100">{reportTitle}</h3>
            <p className="text-3xs text-slate-500 font-bold uppercase tracking-wider mt-0.5">
              X-Axis: {xAxis} | Y-Axis: {yAxis}
            </p>
          </div>
          
          {/* Quick controls inside chart dashboard */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 bg-slate-950 p-1.5 border border-slate-800 rounded-xl">
              {['bar', 'line', 'pie', 'scatter', '3d-column'].map((type) => (
                <button
                  key={type}
                  onClick={() => handleChartTypeToggle(type)}
                  className={`text-3xs font-semibold px-2.5 py-1 rounded-md capitalize transition-colors ${
                    chartType === type
                      ? 'bg-emerald-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {type.replace('-column', '')}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Renderer trigger */}
        <div className="w-full">
          {chartType === '3d-column' ? (
            <ChartRenderer3D
              data={currentUpload.parsedData}
              xAxis={xAxis}
              yAxis={yAxis}
            />
          ) : (
            <ChartRenderer2D
              data={currentUpload.parsedData}
              xAxis={xAxis}
              yAxis={yAxis}
              chartType={chartType}
            />
          )}
        </div>
      </div>

      {/* AI Narrative insights section */}
      {(insights || aiLoading) && (
        <div className="glass-card p-6 border-slate-800 flex flex-col gap-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-900">
            <Sparkles className="w-5 h-5 text-emerald-400 animate-pulse" />
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
              AI Intelligent Analysis
            </h3>
          </div>

          {aiLoading ? (
            <Loader msg="Scanning variables and consulting analytics models..." />
          ) : (
            <div className="bg-slate-950/40 border border-slate-900/60 p-6 rounded-xl text-left">
              {/* Native Markdown Renderer from AIInsights */}
              <div className="space-y-3 text-slate-300 text-xs md:text-sm leading-relaxed">
                {insights.split('\n').map((line, idx) => {
                  let trimmed = line.trim();
                  if (trimmed.startsWith('###')) {
                    return <h4 key={idx} className="text-xs font-extrabold text-slate-100 uppercase tracking-wide mt-5 mb-2 pb-1 border-b border-slate-900">{trimmed.replace('###', '').trim()}</h4>;
                  }
                  if (trimmed.startsWith('##')) {
                    return <h3 key={idx} className="text-sm font-extrabold text-slate-100 mt-5 mb-2">{trimmed.replace('##', '').trim()}</h3>;
                  }
                  if (trimmed.startsWith('-') || trimmed.startsWith('*')) {
                    return (
                      <ul key={idx} className="list-disc list-inside pl-3 space-y-0.5 text-slate-300">
                        <li>{parseBoldText(trimmed.substring(1).trim())}</li>
                      </ul>
                    );
                  }
                  if (/^\d+\./.test(trimmed)) {
                    const cleanText = trimmed.replace(/^\d+\./, '').trim();
                    const num = trimmed.match(/^\d+/)?.[0] || idx;
                    return (
                      <ol key={idx} className="list-decimal list-inside pl-3 space-y-0.5 text-slate-300">
                        <li>
                          <span className="font-extrabold text-indigo-400 mr-1">{num}.</span>
                          {parseBoldText(cleanText)}
                        </li>
                      </ol>
                    );
                  }
                  if (trimmed.startsWith('>')) {
                    return (
                      <blockquote key={idx} className="border-l-4 border-emerald-500 pl-4 py-1 italic bg-slate-950/30 text-slate-400 my-3 rounded-r-lg">
                        {trimmed.substring(1).trim()}
                      </blockquote>
                    );
                  }
                  return trimmed ? <p key={idx}>{parseBoldText(trimmed)}</p> : <div key={idx} className="h-2" />;
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Save Modal Popup */}
      {showSaveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-950/70 backdrop-blur-sm">
          <div className="glass bg-slate-900 border-slate-800 p-6 rounded-2xl w-full max-w-md space-y-4 shadow-2xl">
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wide">
              Save Analytics Report
            </h3>
            <p className="text-2xs text-slate-400 leading-normal font-medium text-left">
              Save these settings and generated AI insights to your personal history list for quick access.
            </p>
            <div className="flex flex-col gap-1.5 text-left">
              <label className="text-3xs font-bold text-slate-500 uppercase tracking-wider">
                Report Title
              </label>
              <input
                type="text"
                value={reportTitle}
                onChange={(e) => setReportTitle(e.target.value)}
                placeholder="e.g. Sales Report Q1"
                className="glass-input text-xs"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setShowSaveModal(false)}
                className="glass-btn-secondary text-xs px-4 py-2"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveConfig}
                className="glass-btn-primary text-xs px-4 py-2"
              >
                Save Analysis
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChartView;
