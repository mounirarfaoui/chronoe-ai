
import React, { useState } from 'react';
import { Plus, CheckCircle2, Circle, Trash2, Clock, Zap } from 'lucide-react';
import { DaySegment, Task } from '../types';

interface DaySegmentViewProps {
  segment: DaySegment;
  tasks: Task[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onAdd: (title: string, segment: DaySegment) => void;
}

export const DaySegmentView: React.FC<DaySegmentViewProps> = ({ 
  segment, 
  tasks, 
  onToggle, 
  onDelete, 
  onAdd 
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTaskTitle.trim()) {
      onAdd(newTaskTitle.trim(), segment);
      setNewTaskTitle('');
      setIsAdding(false);
    }
  };

  const getSegmentTheme = (seg: DaySegment) => {
    if (seg.includes('Sunrise')) return { color: 'text-amber-400', border: 'border-amber-500/30', bg: 'bg-amber-500/5', icon: '🌅' };
    if (seg.includes('Morning')) return { color: 'text-cyan-400', border: 'border-cyan-500/30', bg: 'bg-cyan-500/5', icon: '☀️' };
    if (seg.includes('Afternoon')) return { color: 'text-blue-400', border: 'border-blue-500/30', bg: 'bg-blue-500/5', icon: '🌤️' };
    if (seg.includes('Evening')) return { color: 'text-fuchsia-400', border: 'border-fuchsia-500/30', bg: 'bg-fuchsia-500/5', icon: '🌇' };
    return { color: 'text-indigo-400', border: 'border-indigo-500/30', bg: 'bg-indigo-500/5', icon: '🌙' };
  };

  const theme = getSegmentTheme(segment);
  const completedCount = tasks.filter(t => t.completed).length;
  const progress = tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-between items-center group">
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 glass-panel rounded-xl flex items-center justify-center text-2xl ${theme.border} shadow-lg shadow-black/40`}>
            {theme.icon}
          </div>
          <div>
            <h3 className={`font-black text-lg italic uppercase tracking-tighter ${theme.color}`}>
              {segment.split(' ')[0]} <span className="text-white/40">[{segment.match(/\(([^)]+)\)/)?.[1]}]</span>
            </h3>
            <div className="flex items-center gap-2 mt-0.5">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 neon-pulse"></div>
              <p className="mono text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                Nodes Active: {completedCount}/{tasks.length}
              </p>
            </div>
          </div>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className={`w-10 h-10 glass-panel rounded-full flex items-center justify-center transition-all hover:scale-110 active:scale-90 ${theme.color} ${theme.border} hover:bg-white/5`}
        >
          <Plus size={20} />
        </button>
      </div>

      <div className="flex flex-col gap-3">
        {tasks.map(task => (
          <div 
            key={task.id} 
            className={`scanner relative overflow-hidden group flex items-center gap-4 p-5 rounded-[1.5rem] glass-panel transition-all duration-500 border-l-4 ${
              task.completed 
                ? 'opacity-40 grayscale-[0.5] border-slate-700' 
                : task.priority === 'high' 
                  ? 'border-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.1)]' 
                  : `border-transparent hover:${theme.border}`
            }`}
          >
            <button 
              onClick={() => onToggle(task.id)}
              className={`transition-all duration-300 relative z-20 ${task.completed ? theme.color : 'text-slate-600 group-hover:text-slate-400'}`}
            >
              {task.completed ? <CheckCircle2 size={26} /> : <Circle size={26} strokeWidth={1.5} />}
            </button>
            
            <div className="flex-1 min-w-0 relative z-20">
              <p className={`font-bold tracking-tight text-sm uppercase italic transition-all ${task.completed ? 'line-through text-slate-500' : 'text-white group-hover:translate-x-1'}`}>
                {task.title}
              </p>
              {task.description && (
                <p className="mono text-[10px] text-slate-500 truncate mt-1 leading-none">{task.description}</p>
              )}
            </div>

            <div className="flex items-center gap-3 relative z-20">
              {task.priority === 'high' && !task.completed && (
                <div className="px-2 py-0.5 bg-rose-500/20 border border-rose-500/40 rounded text-[8px] font-black text-rose-400 uppercase tracking-widest">
                  CRITICAL
                </div>
              )}
              <button 
                onClick={() => onDelete(task.id)}
                className="p-1.5 text-slate-700 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100"
              >
                <Trash2 size={18} />
              </button>
            </div>

            {/* Futuristic Highlight on hover */}
            <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-r from-transparent via-white/[0.03] to-transparent pointer-events-none`}></div>
          </div>
        ))}

        {isAdding ? (
          <form onSubmit={handleSubmit} className={`p-5 glass-panel rounded-[1.5rem] border-cyan-500/30 shadow-lg shadow-cyan-500/5 animate-in slide-in-from-top-2 duration-300`}>
            <input 
              autoFocus
              type="text" 
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="System Input..."
              className="w-full bg-transparent outline-none text-cyan-50 font-bold mono text-sm placeholder:text-slate-700 uppercase"
              onBlur={() => !newTaskTitle && setIsAdding(false)}
            />
            <div className="flex justify-end gap-3 mt-4">
              <button 
                type="button" 
                onClick={() => setIsAdding(false)}
                className="mono text-[10px] font-black text-slate-500 uppercase tracking-widest px-2"
              >
                Abort
              </button>
              <button 
                type="submit"
                className="px-4 py-1.5 mono text-[10px] font-black text-cyan-400 bg-cyan-400/10 rounded-lg border border-cyan-400/30 uppercase tracking-widest"
              >
                Commit
              </button>
            </div>
          </form>
        ) : tasks.length === 0 && (
          <div className="py-8 px-4 glass-panel border-dashed border-white/5 rounded-[1.5rem] flex flex-col items-center justify-center gap-2 opacity-50">
            <Zap size={24} className="text-slate-700 mb-1" />
            <p className="mono text-[10px] text-slate-600 font-bold uppercase tracking-[0.2em]">Ready for input</p>
          </div>
        )}
      </div>

      {tasks.length > 0 && (
        <div className="px-1 mt-1">
          <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden border border-white/5">
            <div 
              className={`h-full transition-all duration-1000 ease-out shadow-[0_0_10px_currentColor] ${theme.color.replace('text-', 'bg-')}`}
              style={{ width: `${progress}%`, boxShadow: `0 0 12px ${progress > 0 ? 'rgba(34,211,238,0.5)' : 'transparent'}` }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
