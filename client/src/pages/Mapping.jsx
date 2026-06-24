import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchUploadDetail } from '../redux/filesSlice';
import AxisSelector from '../components/AxisSelector';
import { Sliders } from 'lucide-react';
import Loader from '../components/Loader';
import toast from 'react-hot-toast';

const Mapping = () => {
  const { uploadId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { currentUpload, loading } = useSelector((state) => state.files);

  useEffect(() => {
    if (uploadId) {
      if (!currentUpload || currentUpload._id !== uploadId) {
        dispatch(fetchUploadDetail(uploadId)).then((action) => {
          if (!fetchUploadDetail.fulfilled.match(action)) {
            toast.error('Spreadsheet record not found');
            navigate('/upload');
          }
        });
      }
    } else {
      toast.error('No spreadsheet is loaded. Please upload a file first.');
      navigate('/upload');
    }
  }, [dispatch, uploadId, currentUpload, navigate]);

  const handleMappingSubmit = () => {
    // Navigate straight to chart display page under new status
    navigate('/chart/new');
  };

  if (loading && (!currentUpload || currentUpload._id !== uploadId)) {
    return <Loader msg="Loading spreadsheet structure..." />;
  }

  if (!currentUpload) return null;

  return (
    <div className="space-y-8 animate-fade-in text-left">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Instructions banner */}
        <div className="glass-card p-6 bg-slate-900/20 border-indigo-500/10 flex items-start gap-4">
          <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-200">Setting Up Visual Axis</h3>
            <p className="text-2xs text-slate-400 mt-1 leading-relaxed font-medium">
              Configure how the data will group and compile. Choose an X-Axis containing group classes (e.g. products or regions) and map Y-Axis values to run summaries (e.g., total sales counts or averages).
            </p>
          </div>
        </div>

        {/* Axis selector dropdowns container */}
        <AxisSelector
          columns={currentUpload.columns}
          onSubmit={handleMappingSubmit}
          loading={false}
        />
      </div>
    </div>
  );
};

export default Mapping;
