import React from 'react';
import { useSelector } from 'react-redux';
import { Menu, BarChart3, ShieldCheck } from 'lucide-react';
import { useLocation } from 'react-router-dom';

const Topbar = ({ onMenuToggle }) => {
  const { user } = useSelector((state) => state.auth);
  const location = useLocation();

  // Determine current page title from path
  const getPageTitle = (path) => {
    if (path.startsWith('/chart/')) {
      return 'Data Analytics Charts';
    }
    if (path.startsWith('/mapping/')) {
      return 'Map Visualization Fields';
    }
    if (path.startsWith('/insights/')) {
      return 'AI Business Takeaways';
    }

    switch (path) {
      case '/dashboard':
        return 'Overview Dashboard';
      case '/upload':
        return 'Import Excel Data';
      case '/mapping':
        return 'Map Visualization Fields';
      case '/history':
        return 'Spreadsheets & Saved Reports';
      case '/insights':
        return 'AI Business Takeaways';
      case '/admin':
        return 'Administrative Dashboard';
      default:
        return 'Excel Analytics Platform';
    }
  };

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between w-full h-16 px-6 border-b border-slate-800/40 glass bg-slate-950/70 backdrop-blur-md">
      {/* Left side: Hamburger (mobile) + Page Title */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuToggle}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-900 focus:outline-none lg:hidden transition-colors"
        >
          <Menu className="w-6 h-6" />
        </button>
        <div>
          <h2 className="text-sm font-bold text-slate-100 uppercase tracking-wide">
            {getPageTitle(location.pathname)}
          </h2>
        </div>
      </div>

      {/* Right side: Welcome and Profile Roles */}
      <div className="flex items-center gap-4">
        {user?.role === 'admin' && (
          <span className="hidden md:flex items-center gap-1 px-2.5 py-1 text-2xs font-bold text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-full select-none">
            <ShieldCheck className="w-3 h-3" />
            Admin Clearance
          </span>
        )}
        <div className="hidden sm:block text-right">
          <p className="text-xs text-slate-400 font-medium">Signed in as</p>
          <p className="text-xs font-bold text-slate-200">{user?.name}</p>
        </div>
      </div>
    </header>
  );
};

export default Topbar;
