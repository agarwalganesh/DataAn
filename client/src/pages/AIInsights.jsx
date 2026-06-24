import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { fetchUploadHistory, fetchUploadDetail } from '../redux/filesSlice';
import { generateAIInsights } from '../redux/analysisSlice';
import { Sparkles, BrainCircuit, Columns, Play, FileSpreadsheet, ArrowLeft } from 'lucide-react';
import Loader from '../components/Loader';
import toast from 'react-hot-toast';

const parseBoldText = (text) => {
  if (!text) return '';
  const parts = text.split(/\*\*(.*?)\*\*/g);
  return parts.map((part, idx) => {
    return idx % 2 === 1 ? <strong key={idx} className="font-bold text-indigo-300">{part}</strong> : part;
  });
};

const AIInsights = () => {
  const { uploadId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { uploads, currentUpload, loading: filesLoading } = useSelector((state) => state.files);
  const { insights, aiLoading } = useSelector((state) => state.analysis);

  const [selectedColumn, setSelectedColumn] = useState('');
  const [selectedXColumn, setSelectedXColumn] = useState('');

  useEffect(() => {
    dispatch(fetchUploadHistory());
    if (uploadId) {
      dispatch(fetchUploadDetail(uploadId));
    }
  }, [dispatch, uploadId]);

  useEffect(() => {
    if (currentUpload && currentUpload.columns) {
      // Auto select first numeric column for Y and first string column for X
      const columnsList = currentUpload.columns;
      if (columnsList.length > 0) {
        setSelectedXColumn(columnsList[0]);
        setSelectedColumn(columnsList[1] || columnsList[0]);
      }
    }
  }, [currentUpload]);

  const handleSelectFileRedirect = (e) => {
    const id = e.target.value;
    if (id) {
      navigate(`/insights/${id}`);
    }
  };

  const handleRequestInsights = () => {
    if (!selectedXColumn || !selectedColumn) {
      toast.error('Please specify both categorical and numerical columns');
      return;
    }

    const toastId = toast.loading('Consulting data intelligence engines...');
    dispatch(
      generateAIInsights({
        uploadId,
        xAxis: selectedXColumn,
        yAxis: selectedColumn,
      })
    ).then((action) => {
      if (generateAIInsights.fulfilled.match(action)) {
        toast.success('Generated AI takeaways!', { id: toastId });
      } else {
        toast.error('Failed to generate insights', { id: toastId });
      }
    });
  };

  // Parsing markdown reports for cards layout
  const insightsCards = React.useMemo(() => {
    if (!insights) return null;
    // Split key blocks (Executive Summary, Highlights, Recommendations)
    const blocks = {
      summary: '',
      highlights: [],
      recommendations: []
    };

    let activeBlock = 'summary';
    const lines = insights.split('\n');

    lines.forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed) return;

      if (trimmed.toLowerCase().includes('summary')) {
        activeBlock = 'summary';
      } else if (trimmed.toLowerCase().includes('highlight') || trimmed.toLowerCase().includes('metrics')) {
        activeBlock = 'highlights';
      } else if (trimmed.toLowerCase().includes('recommendation') || trimmed.toLowerCase().includes('action')) {
        activeBlock = 'recommendations';
      } else {
        if (activeBlock === 'summary') {
          blocks.summary += trimmed + ' ';
        } else if (activeBlock === 'highlights') {
          if (trimmed.startsWith('-') || trimmed.startsWith('*') || /^\d+\./.test(trimmed)) {
            blocks.highlights.push(trimmed.replace(/^[-*\d.]+\s*/, ''));
          }
        } else if (activeBlock === 'recommendations') {
          if (trimmed.startsWith('-') || trimmed.startsWith('*') || /^\d+\./.test(trimmed)) {
            blocks.recommendations.push(trimmed.replace(/^[-*\d.]+\s*/, ''));
          }
        }
      }
    });

    // If parsing fails to segregate, dump all inside summary
    if (!blocks.summary && blocks.highlights.length === 0 && blocks.recommendations.length === 0) {
      blocks.summary = insights;
    }

    return blocks;
  }, [insights]);

  if (filesLoading && uploads.length === 0) {
    return <Loader msg="Loading AI portal files..." />;
  }

  return (
    <div className="space-y-8 animate-fade-in text-left">
      
      {/* Title Header */}
      <div className="glass-card p-6 bg-gradient-to-r from-emerald-950/20 via-slate-900/10 to-indigo-950/10 flex items-start gap-4">
        <div className="p-3 bg-emerald-500/15 text-emerald-400 rounded-2xl animate-pulse">
          <BrainCircuit className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-slate-100 uppercase tracking-wide">
            Automated Business Insights
          </h2>
          <p className="text-2xs text-slate-400 mt-1 leading-normal font-medium">
            AI models evaluate categories in your files to outline operational performance, trend anomalies, and strategic actions.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left Control Card */}
        <div className="glass-card p-6 space-y-6 lg:col-span-1">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-900">
            <Columns className="w-4 h-4 text-indigo-400" />
            <h3 className="text-2xs font-extrabold text-slate-400 uppercase tracking-wider">
              Data Configuration
            </h3>
          </div>

          {/* Select Upload Dropdown if not set */}
          <div className="flex flex-col gap-1.5">
            <label className="text-3xs font-bold text-slate-500 uppercase tracking-wider">
              Target Spreadsheet File
            </label>
            <select
              value={uploadId || ''}
              onChange={handleSelectFileRedirect}
              className="glass-input text-xs cursor-pointer"
            >
              <option value="">-- Select Excel File --</option>
              {uploads.map((up) => (
                <option key={up._id} value={up._id}>
                  {up.fileName}
                </option>
              ))}
            </select>
          </div>

          {uploadId && currentUpload && (
            <>
              {/* Select Category X Column */}
              <div className="flex flex-col gap-1.5">
                <label className="text-3xs font-bold text-slate-500 uppercase tracking-wider">
                  Categorical Variable (X-Axis)
                </label>
                <select
                  value={selectedXColumn}
                  onChange={(e) => setSelectedXColumn(e.target.value)}
                  className="glass-input text-xs cursor-pointer"
                  disabled={aiLoading}
                >
                  <option value="">-- Choose Category --</option>
                  {currentUpload.columns?.map((col) => (
                    <option key={col} value={col}>
                      {col}
                    </option>
                  ))}
                </select>
              </div>

              {/* Select Numeric Y Column */}
              <div className="flex flex-col gap-1.5">
                <label className="text-3xs font-bold text-slate-500 uppercase tracking-wider">
                  Numerical Target (Y-Axis)
                </label>
                <select
                  value={selectedColumn}
                  onChange={(e) => setSelectedColumn(e.target.value)}
                  className="glass-input text-xs cursor-pointer"
                  disabled={aiLoading}
                >
                  <option value="">-- Choose Column to Analyze --</option>
                  {currentUpload.columns?.map((col) => (
                    <option key={col} value={col}>
                      {col}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleRequestInsights}
                disabled={aiLoading}
                className="glass-btn-primary w-full py-3 mt-4 text-xs"
              >
                {aiLoading ? (
                  'Scanning Cells...'
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate AI Insights
                  </>
                )}
              </button>
            </>
          )}

          {!uploadId && (
            <div className="text-center py-6 text-2xs text-slate-500 leading-normal font-semibold">
              Please select one of your uploaded Excel files from the dropdown to start columns analysis.
            </div>
          )}
        </div>

        {/* Right Insights Cards Layout */}
        <div className="lg:col-span-2 space-y-6">
          {aiLoading ? (
            <Loader msg="Engaging OpenAI analysis libraries..." />
          ) : insightsCards ? (
            <div className="space-y-6 animate-fade-in">
              {/* Card 1: Executive Summary */}
              {insightsCards.summary && (
                <div className="glass-card p-6 bg-gradient-to-br from-slate-900/50 to-slate-950 border-slate-900/80">
                  <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-3">
                    Executive Summary
                  </h4>
                  <p className="text-xs md:text-sm text-slate-300 leading-relaxed font-medium">
                    {parseBoldText(insightsCards.summary)}
                  </p>
                </div>
              )}

              {/* Card 2: Highlights Grid */}
              {insightsCards.highlights.length > 0 && (
                <div className="glass-card p-6 border-slate-900/80">
                  <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-4 border-b border-slate-900 pb-2">
                    Key Performance Highlights
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {insightsCards.highlights.map((item, idx) => (
                      <div key={idx} className="p-3 border border-slate-900 bg-slate-950/20 rounded-xl text-xs text-slate-300 font-medium leading-relaxed">
                        {parseBoldText(item)}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Card 3: Actionable Recommendations */}
              {insightsCards.recommendations.length > 0 && (
                <div className="glass-card p-6 border-slate-900/80">
                  <h4 className="text-xs font-bold text-purple-400 uppercase tracking-wider mb-4 border-b border-slate-900 pb-2">
                    Actionable Recommendations
                  </h4>
                  <div className="space-y-3">
                    {insightsCards.recommendations.map((item, idx) => (
                      <div key={idx} className="flex gap-3 items-start text-xs text-slate-300 leading-relaxed font-medium">
                        <span className="flex-shrink-0 flex items-center justify-center w-5 h-5 rounded bg-purple-500/10 border border-purple-500/20 text-purple-400 font-mono font-bold text-3xs">
                          {idx + 1}
                        </span>
                        <p>{parseBoldText(item)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="glass-card p-12 text-center text-slate-500 border-dashed border-slate-900 flex flex-col items-center gap-3">
              <BrainCircuit className="w-8 h-8 text-slate-700" />
              <p className="text-xs font-semibold text-slate-500">Insights will appear here after column selection.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default AIInsights;
