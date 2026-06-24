import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../redux/authSlice';
import { 
  LayoutDashboard, 
  UploadCloud, 
  BarChart3, 
  History, 
  Cpu, 
  ShieldAlert, 
  LogOut,
  Sparkles
} from 'lucide-react';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const navLinks = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/upload', label: 'Upload Sheet', icon: UploadCloud },
    { path: '/history', label: 'Upload & Saved List', icon: History },
  ];

  // If user is admin, add Admin Panel link
  const isAdmin = user && user.role === 'admin';

  return (
    <>
      {/* Mobile Sidebar Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 flex flex-col w-64 border-r border-slate-800/40 glass bg-slate-950/80 transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-6 py-6 border-b border-slate-900/60">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-emerald-500 shadow-md">
            <BarChart3 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-300">
              Excel Analytics
            </h1>
            <p className="text-2xs text-slate-500 font-semibold uppercase tracking-wider">MERN Platform</p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.path}
                to={link.path}
                onClick={() => {
                  if (window.innerWidth < 1024) toggleSidebar();
                }}
                className={({ isActive }) =>
                  `flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${
                    isActive
                      ? 'bg-indigo-600/15 text-indigo-400 border-l-4 border-indigo-500 shadow-inner'
                      : 'text-slate-400 hover:bg-slate-900/50 hover:text-slate-200'
                  }`
                }
              >
                <Icon className="w-5 h-5 transition-transform duration-200 group-hover:scale-105" />
                {link.label}
              </NavLink>
            );
          })}

          {/* AI Insights Special Tab */}
          <NavLink
            to="/insights"
            className={({ isActive }) =>
              `flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${
                isActive
                  ? 'bg-emerald-600/15 text-emerald-400 border-l-4 border-emerald-500 shadow-inner'
                  : 'text-slate-400 hover:bg-slate-900/50 hover:text-slate-200'
              }`
            }
          >
            <Sparkles className="w-5 h-5 text-emerald-500" />
            AI Insights
          </NavLink>

          {/* Admin routes section */}
          {isAdmin && (
            <div className="pt-6 mt-6 border-t border-slate-900/60">
              <p className="px-4 mb-2 text-2xs font-semibold tracking-wider text-slate-500 uppercase">
                Administration
              </p>
              <NavLink
                to="/admin"
                onClick={() => {
                  if (window.innerWidth < 1024) toggleSidebar();
                }}
                className={({ isActive }) =>
                  `flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${
                    isActive
                      ? 'bg-rose-600/15 text-rose-400 border-l-4 border-rose-500 shadow-inner'
                      : 'text-slate-400 hover:bg-slate-900/50 hover:text-slate-200'
                  }`
                }
              >
                <ShieldAlert className="w-5 h-5 text-rose-500" />
                Admin Panel
              </NavLink>
            </div>
          )}
        </nav>

        {/* User Footer Profile & Logout */}
        <div className="p-4 border-t border-slate-900/60 bg-slate-950/40">
          <div className="flex items-center justify-between gap-3 px-2 mb-3">
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-slate-300 truncate">
                {user?.name || 'User Profile'}
              </p>
              <p className="text-2xs text-slate-500 capitalize">{user?.role || 'User'}</p>
            </div>
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-800 border border-slate-700 text-slate-300 font-bold uppercase text-xs">
              {user?.name?.charAt(0) || 'U'}
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center justify-center w-full gap-2 py-2 text-xs font-medium text-slate-400 hover:text-rose-400 bg-slate-900/80 hover:bg-slate-900/30 border border-slate-800/80 hover:border-rose-500/20 rounded-lg transition-all duration-200"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
