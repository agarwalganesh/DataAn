import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { 
  BarChart3, 
  UploadCloud, 
  Sparkles, 
  Download, 
  History, 
  Compass, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

const Landing = () => {
  const { isAuthenticated } = useSelector((state) => state.auth);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const features = [
    {
      title: 'Upload Spreadsheets',
      desc: 'Ingest and parse heavy Excel files (.xlsx, .xls) directly in the browser with instant cell preview.',
      icon: UploadCloud,
      color: 'text-indigo-400 bg-indigo-500/10'
    },
    {
      title: 'Map Columns',
      desc: 'Explicitly map categorical X-axis attributes against numerical Y-axis metrics.',
      icon: Compass,
      color: 'text-emerald-400 bg-emerald-500/10'
    },
    {
      title: 'Interactive Visuals',
      desc: 'Draw detailed 2D line, bar, pie charts, scatter plots or render 3D column layouts.',
      icon: BarChart3,
      color: 'text-violet-400 bg-violet-500/10'
    },
    {
      title: 'Instant Downloads',
      desc: 'Capture charts as clean PNG graphics or compile structural landscape PDF reports.',
      icon: Download,
      color: 'text-rose-400 bg-rose-500/10'
    },
    {
      title: 'Activity Logs History',
      desc: 'Save visualization report templates to access or restore previous setups.',
      icon: History,
      color: 'text-amber-400 bg-amber-500/10'
    },
    {
      title: 'AI Narrative Analysis',
      desc: 'Connect datasets to OpenAI engines to generate automatic business commentaries.',
      icon: Sparkles,
      color: 'text-teal-400 bg-teal-500/10'
    }
  ];

  const steps = [
    {
      step: '01',
      title: 'Upload & Preview',
      desc: 'Drop your spreadsheet files in the dashboard dropzone and inspect parsed values in a real-time data table.'
    },
    {
      step: '02',
      title: 'Map Variables',
      desc: 'Configure mapping fields, define visual properties, and generate graphs.'
    },
    {
      step: '03',
      title: 'Export & Explanations',
      desc: 'Consult machine learning summaries of records, print PDF deliverables, and manage saved analytics files.'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-between overflow-x-hidden">
      
      {/* Navigation Header */}
      <header className="max-w-7xl mx-auto w-full px-6 py-5 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-emerald-500">
            <BarChart3 className="w-5 h-5 text-white" />
          </div>
          <span className="text-sm font-bold uppercase tracking-wider text-slate-100">Excel Analytics</span>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/login" className="text-xs font-semibold text-slate-400 hover:text-white transition-colors">
            Login
          </Link>
          <Link to="/register" className="glass-btn-primary text-xs py-1.5 px-4">
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero section */}
      <main className="flex-1 flex flex-col items-center px-6 py-16 max-w-7xl mx-auto text-center z-10 w-full">
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 mb-6 text-2xs font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/25 rounded-full select-none animate-pulse-slow">
          <Sparkles className="w-3.5 h-3.5" />
          Excel Analytics Platform
        </div>

        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400">
          Transform Sales Data into <br />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-emerald-400">
            Intelligent 3D Visual Reports
          </span>
        </h1>

        <p className="text-sm md:text-base text-slate-400 max-w-2xl mb-10 leading-relaxed font-medium">
          A production-ready full-stack visualizer. Load workbooks, customize multi-format charts, print PDF analytics summaries, and consult OpenAI statistics narratives.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4 mb-24 justify-center w-full">
          <Link to="/register" className="glass-btn-primary w-full sm:w-auto px-8 py-3.5 text-sm gap-2">
            Get Started Free
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link to="/login" className="glass-btn-secondary w-full sm:w-auto px-8 py-3.5 text-sm">
            Sign In Account
          </Link>
        </div>

        {/* Features section (6 cards) */}
        <section className="w-full text-left mb-24">
          <h2 className="text-lg md:text-xl font-bold text-slate-100 uppercase tracking-wider mb-8 border-b border-slate-900 pb-3">
            Core Features
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <div key={idx} className="glass-card p-6 flex flex-col justify-between hover:-translate-y-1 transition-transform duration-300">
                  <div>
                    <div className={`p-3 rounded-xl w-fit mb-5 ${feat.color}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-sm font-bold text-slate-200 mb-2">{feat.title}</h3>
                    <p className="text-2xs text-slate-500 leading-relaxed font-medium">{feat.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* How it works section (3 steps) */}
        <section className="w-full text-left mb-16">
          <h2 className="text-lg md:text-xl font-bold text-slate-100 uppercase tracking-wider mb-8 border-b border-slate-900 pb-3">
            How It Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((st, idx) => (
              <div key={idx} className="relative glass-card p-8 flex flex-col gap-4">
                <span className="text-2xl font-black text-indigo-500/20 absolute right-6 top-6 select-none font-mono">
                  {st.step}
                </span>
                <h3 className="text-sm font-bold text-slate-200 mt-2">{st.title}</h3>
                <p className="text-2xs text-slate-500 leading-relaxed font-medium">{st.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full text-center py-6 border-t border-slate-900/60 z-10 text-2xs text-slate-600 font-semibold tracking-wider uppercase bg-slate-950/40">
        © 2026 Excel Analytics Platform. All rights reserved.
      </footer>
    </div>
  );
};

export default Landing;
