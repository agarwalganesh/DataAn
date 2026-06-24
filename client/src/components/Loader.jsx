import React from 'react';

const Loader = ({ fullScreen, msg = 'Analyzing data columns...' }) => {
  return (
    <div
      className={`${
        fullScreen
          ? 'fixed inset-0 z-50 bg-slate-950 flex-col'
          : 'w-full py-12 flex-col'
      } flex items-center justify-center gap-4`}
    >
      <div className="relative flex items-center justify-center">
        {/* Outer spinner */}
        <div className="w-16 h-16 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
        {/* Inner spinner spinning in reverse */}
        <div className="absolute w-10 h-10 border-4 border-emerald-500/20 border-b-emerald-400 rounded-full animate-spin [animation-duration:1.5s] [animation-direction:reverse]"></div>
        {/* Pulse center core */}
        <div className="absolute w-4 h-4 bg-indigo-500 rounded-full animate-ping"></div>
      </div>
      <p className="text-slate-400 font-medium text-sm animate-pulse-slow">{msg}</p>
    </div>
  );
};

export default Loader;
