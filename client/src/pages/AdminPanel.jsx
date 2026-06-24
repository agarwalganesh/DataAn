import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { 
  ShieldAlert, 
  Users, 
  FileSpreadsheet, 
  Activity, 
  Trash2, 
  HardDrive, 
  Database,
  BarChart3,
  Calendar,
  Layers,
  Sparkles
} from 'lucide-react';
import Loader from '../components/Loader';
import toast from 'react-hot-toast';

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [uploads, setUploads] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      const res = await API.get('/admin/users');
      setUsers(res.data.users);
    } catch (err) {
      toast.error('Failed to fetch user list');
    }
  };

  const fetchUploads = async () => {
    try {
      const res = await API.get('/admin/files');
      setUploads(res.data.uploads);
    } catch (err) {
      toast.error('Failed to fetch uploaded files list');
    }
  };

  const fetchStats = async () => {
    try {
      const res = await API.get('/admin/stats');
      setStats(res.data.stats);
    } catch (err) {
      toast.error('Failed to compile activity stats');
    }
  };

  const loadData = async () => {
    setLoading(true);
    await Promise.all([fetchUsers(), fetchUploads(), fetchStats()]);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDeleteUser = async (userId) => {
    if (window.confirm('WARNING: Deleting this user cascades to remove all their uploaded Excel spreadsheets and saved charts. Proceed?')) {
      try {
        const toastId = toast.loading('Purging user profile data...');
        await API.delete(`/admin/users/${userId}`);
        toast.success('User and linked storage deleted successfully!', { id: toastId });
        loadData();
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to delete user');
      }
    }
  };

  const handleDeleteFile = async (uploadId) => {
    if (window.confirm('Delete this file? This unlinks all analysis configs.')) {
      try {
        const toastId = toast.loading('Removing file from system...');
        await API.delete(`/files/${uploadId}`);
        toast.success('File removed!', { id: toastId });
        loadData();
      } catch (err) {
        toast.error('Failed to delete file');
      }
    }
  };

  if (loading) {
    return <Loader msg="Loading administrative structures..." />;
  }

  return (
    <div className="space-y-8 animate-fade-in text-left">
      
      {/* Tab Navigation header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-900 pb-4">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-rose-500" />
          <h2 className="text-sm font-bold text-slate-100 uppercase tracking-wide">
            Platform Administration
          </h2>
        </div>

        {/* Tab switchers */}
        <div className="flex items-center gap-2 bg-slate-950 p-1.5 border border-slate-900 rounded-xl">
          <button
            onClick={() => setActiveTab('users')}
            className={`flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-lg transition-all ${
              activeTab === 'users'
                ? 'bg-rose-600/15 border border-rose-500/20 text-rose-400 font-bold shadow-inner'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="w-4 h-4" />
            Users table ({users.length})
          </button>
          <button
            onClick={() => setActiveTab('uploads')}
            className={`flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-lg transition-all ${
              activeTab === 'uploads'
                ? 'bg-rose-600/15 border border-rose-500/20 text-rose-400 font-bold shadow-inner'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            Uploads table ({uploads.length})
          </button>
          <button
            onClick={() => setActiveTab('stats')}
            className={`flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-lg transition-all ${
              activeTab === 'stats'
                ? 'bg-rose-600/15 border border-rose-500/20 text-rose-400 font-bold shadow-inner'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Activity className="w-4 h-4" />
            Activity feed
          </button>
        </div>
      </div>

      {/* Tabs panels */}
      <div className="w-full">
        {/* Tab Users */}
        {activeTab === 'users' && (
          <div className="glass-card p-6">
            <div className="overflow-x-auto border border-slate-900 rounded-xl">
              <table className="custom-table w-full whitespace-nowrap">
                <thead>
                  <tr>
                    <th>Username</th>
                    <th>Email Address</th>
                    <th>System Role</th>
                    <th>Created On</th>
                    <th className="w-20 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id} className="hover:bg-slate-900/35 transition-colors">
                      <td className="text-xs font-bold text-slate-200 flex items-center gap-2">
                        <img src={u.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${u.name}`} alt="avatar" className="w-6 h-6 rounded-full bg-slate-800" />
                        {u.name}
                      </td>
                      <td className="text-xs text-slate-400 font-medium">{u.email}</td>
                      <td className="text-xs">
                        <span className={`px-2.5 py-0.5 text-3xs font-extrabold uppercase rounded-full ${
                          u.role === 'admin' 
                            ? 'text-rose-400 bg-rose-500/10 border border-rose-500/20' 
                            : 'text-slate-400 bg-slate-800/40 border border-slate-700/20'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="text-2xs text-slate-500 font-semibold">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td className="text-center">
                        <button
                          onClick={() => handleDeleteUser(u._id)}
                          className="p-1.5 text-rose-500 hover:text-white bg-rose-500/10 hover:bg-rose-600 rounded-lg transition-all"
                          title="Purge User"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab Uploads */}
        {activeTab === 'uploads' && (
          <div className="glass-card p-6">
            <div className="overflow-x-auto border border-slate-900 rounded-xl">
              <table className="custom-table w-full whitespace-nowrap">
                <thead>
                  <tr>
                    <th>Excel Filename</th>
                    <th>Uploader profile</th>
                    <th>Rows Count</th>
                    <th>Uploaded Date</th>
                    <th className="w-20 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {uploads.map((up) => (
                    <tr key={up._id} className="hover:bg-slate-900/35 transition-colors">
                      <td className="text-xs font-bold text-slate-200 truncate max-w-xs">{up.fileName}</td>
                      <td className="text-xs">
                        <p className="font-semibold text-slate-300">{up.userId?.name || 'Purged user'}</p>
                        <p className="text-3xs text-slate-500 font-semibold">{up.userId?.email || 'N/A'}</p>
                      </td>
                      <td className="text-xs font-bold text-indigo-400">{up.rowCount} rows</td>
                      <td className="text-2xs text-slate-500 font-semibold">
                        {new Date(up.createdAt).toLocaleDateString()}
                      </td>
                      <td className="text-center">
                        <button
                          onClick={() => handleDeleteFile(up._id)}
                          className="p-1.5 text-rose-500 hover:text-white bg-rose-500/10 hover:bg-rose-600 rounded-lg transition-all"
                          title="Delete File"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab Stats */}
        {activeTab === 'stats' && stats && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* User count */}
              <div className="glass-card p-6 flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-2xs font-bold text-slate-500 uppercase tracking-wider">Total Users</p>
                  <h3 className="text-2xl font-extrabold text-slate-100">{stats.totalUsers}</h3>
                  <p className="text-3xs text-slate-500 font-medium">Admins count: {stats.totalAdmins}</p>
                </div>
                <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-2xl">
                  <Users className="w-7 h-7" />
                </div>
              </div>

              {/* Total spreadsheet files */}
              <div className="glass-card p-6 flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-2xs font-bold text-slate-500 uppercase tracking-wider">Total Uploads</p>
                  <h3 className="text-2xl font-extrabold text-slate-100">{stats.totalUploads}</h3>
                  <p className="text-3xs text-slate-500 font-semibold">Active spreadsheets stored</p>
                </div>
                <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-2xl">
                  <FileSpreadsheet className="w-7 h-7" />
                </div>
              </div>

              {/* Total analyses */}
              <div className="glass-card p-6 flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-2xs font-bold text-slate-500 uppercase tracking-wider">Total Charts Created</p>
                  <h3 className="text-2xl font-extrabold text-slate-100">{stats.totalAnalyses}</h3>
                  <p className="text-3xs text-slate-500 font-medium">Saved configurations</p>
                </div>
                <div className="p-3 bg-violet-500/10 text-violet-400 rounded-2xl">
                  <BarChart3 className="w-7 h-7" />
                </div>
              </div>

              {/* Total storage size */}
              <div className="glass-card p-6 flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-2xs font-bold text-slate-500 uppercase tracking-wider">Storage Capacity</p>
                  <h3 className="text-2xl font-extrabold text-slate-100">{stats.storageUsedKb} KB</h3>
                  <p className="text-3xs text-slate-500 font-medium">Physical excel files size</p>
                </div>
                <div className="p-3 bg-rose-500/10 text-rose-400 rounded-2xl">
                  <HardDrive className="w-7 h-7" />
                </div>
              </div>
            </div>

            {/* Mock recent activity feed list */}
            <div className="glass-card p-6 max-w-2xl">
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-6 pb-2 border-b border-slate-900">
                Recent Platform Activity Feed
              </h3>
              <div className="space-y-4">
                <div className="flex gap-3 text-xs">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 mt-1.5 flex-shrink-0" />
                  <div>
                    <p className="text-slate-300 font-semibold">Spreadsheet database initialized successfully</p>
                    <p className="text-3xs text-slate-500 mt-0.5">Database system logs</p>
                  </div>
                </div>
                <div className="flex gap-3 text-xs">
                  <span className="w-2 h-2 rounded-full bg-indigo-400 mt-1.5 flex-shrink-0" />
                  <div>
                    <p className="text-slate-300 font-semibold">Admin account active and operational</p>
                    <p className="text-3xs text-slate-500 mt-0.5">Security role clearance</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};

export default AdminPanel;
