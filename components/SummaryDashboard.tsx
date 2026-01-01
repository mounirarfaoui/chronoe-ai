
import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell
} from 'recharts';
import { Task, DaySegment } from '../types';
import { Trophy, Target, Zap, Activity, Cpu } from 'lucide-react';

interface SummaryDashboardProps {
  tasks: Task[];
}

export const SummaryDashboard: React.FC<SummaryDashboardProps> = ({ tasks }) => {
  const completedTasks = tasks.filter(t => t.completed).length;
  const completionRate = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

  const data = Object.values(DaySegment).map(segment => ({
    name: segment.split(' ')[0].toUpperCase(),
    count: tasks.filter(t => t.segment === segment).length,
    completed: tasks.filter(t => t.segment === segment && t.completed).length
  }));

  const COLORS = ['#22d3ee', '#d946ef', '#6366f1', '#f59e0b', '#10b981'];

  return (
    <div className="flex flex-col gap-10 animate-in fade-in duration-700">
      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-5">
        <div className="glass-panel p-6 rounded-[2rem] border-cyan-500/20 shadow-lg shadow-cyan-900/10 flex flex-col gap-4 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/5 blur-3xl -mr-8 -mt-8 group-hover:bg-cyan-500/10 transition-colors"></div>
          <div className="w-12 h-12 bg-cyan-500/10 text-cyan-400 rounded-2xl flex items-center justify-center border border-cyan-500/20">
            <Activity size={24} />
          </div>
          <div>
            <p className="text-4xl font-black text-white tracking-tighter italic">{completionRate}%</p>
            <p className="mono text-[10px] font-bold text-cyan-400 uppercase tracking-[0.2em] mt-1">Sync_Rate</p>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-[2rem] border-fuchsia-500/20 shadow-lg shadow-fuchsia-900/10 flex flex-col gap-4 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-fuchsia-500/5 blur-3xl -mr-8 -mt-8 group-hover:bg-fuchsia-500/10 transition-colors"></div>
          <div className="w-12 h-12 bg-fuchsia-500/10 text-fuchsia-400 rounded-2xl flex items-center justify-center border border-fuchsia-500/20">
            <Target size={24} />
          </div>
          <div>
            <p className="text-4xl font-black text-white tracking-tighter italic">{completedTasks}</p>
            <p className="mono text-[10px] font-bold text-fuchsia-400 uppercase tracking-[0.2em] mt-1">Nodes_Closed</p>
          </div>
        </div>
      </div>

      {/* Activity Graph */}
      <div className="glass-panel p-8 rounded-[2.5rem] border-white/5 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500/40 to-transparent"></div>
        
        <h3 className="text-xl font-black text-white italic uppercase flex items-center gap-3 mb-8">
          <Cpu className="text-cyan-400" size={20} />
          Resource <span className="text-cyan-400">Analysis</span>
        </h3>
        
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#64748b', fontSize: 10, fontWeight: 800, fontFamily: 'JetBrains Mono' }} 
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#64748b', fontSize: 10, fontWeight: 800, fontFamily: 'JetBrains Mono' }} 
              />
              <Tooltip 
                cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                contentStyle={{ 
                  backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                  borderRadius: '16px', 
                  border: '1px solid rgba(255,255,255,0.1)',
                  backdropFilter: 'blur(10px)',
                  color: '#fff',
                  fontFamily: 'JetBrains Mono',
                  fontSize: '10px'
                }}
              />
              <Bar dataKey="count" fill="rgba(255,255,255,0.05)" radius={[4, 4, 0, 0]} barSize={20} />
              <Bar dataKey="completed" fill="#22d3ee" radius={[4, 4, 0, 0]} barSize={20}>
                {data.map((entry, index) => (
                   <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Futuristic Tip */}
      <div className="glass-panel p-8 rounded-[2.5rem] border-cyan-500/20 relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-transparent to-indigo-500/5"></div>
        <div className="relative z-10">
          <div className="flex items-center gap-2 text-[10px] font-black text-cyan-400 uppercase tracking-[0.3em] mb-3">
             <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 neon-pulse"></div>
             Neural Insight
          </div>
          <h3 className="text-2xl font-black text-white italic mb-3 tracking-tight">Optimal Workflow Detected</h3>
          <p className="text-slate-400 text-sm leading-relaxed mono">
            AI analysis suggests peak cognitive load occurs during <strong className="text-cyan-400">Morning</strong> phases. Redirect high-complexity computations to this segment for 24% increased output.
          </p>
        </div>
        <div className="absolute -right-6 -bottom-6 text-cyan-500/5 group-hover:text-cyan-500/10 transition-colors">
          <Trophy size={180} />
        </div>
      </div>

      {tasks.length === 0 && (
        <div className="text-center py-16 opacity-30">
          <p className="mono text-[10px] font-black uppercase tracking-[0.4em]">Awaiting data sync...</p>
        </div>
      )}
    </div>
  );
};
