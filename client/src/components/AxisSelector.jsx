import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { setMapping } from '../redux/analysisSlice';
import { BarChart3, HelpCircle, Sigma } from 'lucide-react';

const AxisSelector = ({ columns = [], onSubmit, loading }) => {
  const dispatch = useDispatch();
  const { xAxis, yAxis, chartType } = useSelector(
    (state) => state.analysis
  );

  const handleSelectChange = (field, val) => {
    dispatch(setMapping({ [field]: val }));
  };

  const chartOptions = [
    { value: 'bar', label: '2D Bar Chart' },
    { value: 'line', label: '2D Line Chart' },
    { value: 'pie', label: '2D Pie Chart' },
    { value: 'scatter', label: '2D Scatter Plot' },
    { value: '3d-column', label: '3D Column Chart (WebGl)' },
  ];

  const isFormValid = xAxis && yAxis && chartType;

  return (
    <div className="glass-card p-6 w-full max-w-4xl mx-auto">
      <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-800/40">
        <Sigma className="w-5 h-5 text-indigo-400" />
        <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wide">
          Axis & Chart Mapping
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* X Axis */}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
            X-Axis (Categories)
            <span className="group relative cursor-pointer">
              <HelpCircle className="w-3.5 h-3.5 text-slate-500 hover:text-slate-300" />
              <span className="absolute left-0 bottom-full mb-1.5 hidden group-hover:block w-48 bg-slate-900 border border-slate-800 text-2xs text-slate-400 p-2 rounded-lg z-10 leading-normal">
                Typically text or dates used to group the records (e.g. Region, Representative, Item)
              </span>
            </span>
          </label>
          <select
            value={xAxis}
            onChange={(e) => handleSelectChange('xAxis', e.target.value)}
            className="glass-input cursor-pointer"
            disabled={loading}
          >
            <option value="">-- Choose X-Axis --</option>
            {columns.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>
        </div>

        {/* Y Axis */}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
            Y-Axis (Numerical Values)
            <span className="group relative cursor-pointer">
              <HelpCircle className="w-3.5 h-3.5 text-slate-500 hover:text-slate-300" />
              <span className="absolute right-0 bottom-full mb-1.5 hidden group-hover:block w-48 bg-slate-900 border border-slate-800 text-2xs text-slate-400 p-2 rounded-lg z-10 leading-normal">
                Must be numerical columns representing quantities (e.g. Sales, Profit, Units)
              </span>
            </span>
          </label>
          <select
            value={yAxis}
            onChange={(e) => handleSelectChange('yAxis', e.target.value)}
            className="glass-input cursor-pointer"
            disabled={loading}
          >
            <option value="">-- Choose Y-Axis --</option>
            {columns.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>
        </div>

        {/* Chart Type */}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-semibold text-slate-400">
            Visualization Chart Format
          </label>
          <select
            value={chartType}
            onChange={(e) => handleSelectChange('chartType', e.target.value)}
            className="glass-input cursor-pointer"
            disabled={loading}
          >
            {chartOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-slate-900/60">
        <button
          onClick={onSubmit}
          disabled={!isFormValid || loading}
          className="glass-btn-primary w-full sm:w-auto"
        >
          {loading ? (
            'Preparing Visuals...'
          ) : (
            <>
              <BarChart3 className="w-4 h-4" />
              Generate Visualization
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default AxisSelector;
