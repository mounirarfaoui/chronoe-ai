
import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Calendar,
  BarChart3,
  LogOut,
  Crown,
  X,
  AlertCircle,
  Cpu,
  Layers,
  Mic
} from 'lucide-react';
import { DaySegment, Task, User } from './types';
import { generateDailyPlan } from './geminiService';
import { SummaryDashboard } from './components/SummaryDashboard';
import { DaySegmentView } from './components/DaySegmentView';
import { AuthView } from './components/AuthView';
import { PricingModal } from './components/PricingModal';
import { LiveVoiceAssistant } from './components/LiveVoiceAssistant';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem('chronos-user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('chronos-tasks');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [activeTab, setActiveTab] = useState<'planner' | 'insights'>('planner');
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [isPricingModalOpen, setIsPricingModalOpen] = useState(false);
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);

  useEffect(() => {
    if (user) {
      localStorage.setItem('chronos-user', JSON.stringify(user));
    } else {
      localStorage.removeItem('chronos-user');
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('chronos-tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (title: string, segment: DaySegment) => {
    const newTask: Task = {
      id: Date.now().toString(),
      title,
      segment,
      completed: false,
      priority: 'medium'
    };
    setTasks(prev => [...prev, newTask]);
  };

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const handleLogout = () => {
    setUser(null);
  };

  const handleUpgrade = () => {
    if (user) {
      setUser({ ...user, plan: 'pro', generationsLeft: Infinity });
      const users = JSON.parse(localStorage.getItem('chronos-users') || '[]');
      const updatedUsers = users.map((u: any) => u.email === user.email ? { ...u, plan: 'pro' } : u);
      localStorage.setItem('chronos-users', JSON.stringify(updatedUsers));
    }
  };

  const handleAiGenerate = async () => {
    if (!aiPrompt.trim() || !user) return;

    if (user.plan === 'free' && user.generationsLeft <= 0) {
      setIsAiModalOpen(false);
      setIsPricingModalOpen(true);
      return;
    }

    setIsAiLoading(true);
    try {
      const result = await generateDailyPlan(aiPrompt);
      const newTasks: Task[] = result.tasks.map(t => ({
        id: Math.random().toString(36).substr(2, 9),
        title: t.title,
        description: t.description,
        segment: t.segment,
        completed: false,
        priority: t.priority
      }));
      
      setTasks(prev => [...prev, ...newTasks]);
      
      if (user.plan === 'free') {
        const nextGenerations = user.generationsLeft - 1;
        setUser({ ...user, generationsLeft: nextGenerations });
      }

      setIsAiModalOpen(false);
      setAiPrompt('');
    } catch (error) {
      console.error(error);
    } finally {
      setTimeout(() => setIsAiLoading(false), 800);
    }
  };

  if (!user) {
    return <AuthView onLogin={setUser} />;
  }

  return (
    <div className="min-h-screen pb-32 text-slate-100 flex flex-col items-center relative">
      {/* Digital Grid Background */}
      <div className="fixed inset-0 grid-bg opacity-20 pointer-events-none z-0"></div>
      <div className="fixed top-[-10%] left-[-10%] w-[50%] h-[50%] bg-cyan-500/10 blur-[120px] rounded-full pointer-events-none z-0"></div>
      <div className="fixed bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-fuchsia-500/10 blur-[120px] rounded-full pointer-events-none z-0"></div>

      <PricingModal 
        isOpen={isPricingModalOpen} 
        onClose={() => setIsPricingModalOpen(false)} 
        onUpgrade={handleUpgrade}
      />

      <LiveVoiceAssistant 
        isOpen={isVoiceOpen} 
        onClose={() => setIsVoiceOpen(false)} 
        userName={user.name} 
      />

      {/* Futuristic Header */}
      <header className="w-full max-w-lg px-6 pt-10 pb-6 flex flex-col gap-1 z-10">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 glass-panel rounded-2xl flex items-center justify-center border-cyan-500/20 shadow-lg shadow-cyan-500/10">
              <Cpu className="text-cyan-400" size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tighter text-white uppercase italic">
                Chronos <span className="text-cyan-400">OS</span>
              </h1>
              <div className="flex items-center gap-2">
                <span className="mono text-[10px] text-slate-400 uppercase tracking-widest">
                  User: {user.name.split(' ')[0]}
                </span>
                {user.plan === 'pro' && (
                  <span className="px-1.5 py-0.5 bg-indigo-500/20 text-indigo-400 text-[8px] font-black uppercase rounded border border-indigo-500/30 flex items-center gap-1">
                    PRO_ACCESS
                  </span>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsVoiceOpen(true)}
              className="w-12 h-12 glass-panel flex items-center justify-center text-fuchsia-400 rounded-2xl border-fuchsia-500/30 hover:shadow-[0_0_20px_rgba(217,70,239,0.3)] transition-all active:scale-90"
              title="Voice Uplink"
            >
              <Mic size={20} />
            </button>
            <button 
              onClick={() => setIsAiModalOpen(true)}
              className="w-14 h-14 glass-panel flex items-center justify-center text-cyan-400 rounded-full border-cyan-500/30 hover:shadow-[0_0_20px_rgba(34,211,238,0.4)] transition-all active:scale-90"
            >
              <Sparkles size={24} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="w-full max-w-lg px-6 flex-1 flex flex-col gap-10 z-10 mt-4">
        {activeTab === 'planner' ? (
          <div className="flex flex-col gap-8">
            {Object.values(DaySegment).map((segment) => (
              <DaySegmentView 
                key={segment}
                segment={segment}
                tasks={tasks.filter(t => t.segment === segment)}
                onToggle={toggleTask}
                onDelete={deleteTask}
                onAdd={addTask}
              />
            ))}
          </div>
        ) : (
          <SummaryDashboard tasks={tasks} />
        )}
      </main>

      {/* Holographic Floating Navigation */}
      <nav className="fixed bottom-6 left-6 right-6 max-w-md mx-auto z-50">
        <div className="glass-panel rounded-[2rem] border-white/10 px-8 py-4 flex justify-around items-center shadow-2xl">
          <button 
            onClick={() => setActiveTab('planner')}
            className={`flex flex-col items-center gap-1.5 transition-all ${activeTab === 'planner' ? 'text-cyan-400 scale-110 drop-shadow-[0_0_8px_rgba(34,211,238,0.6)]' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <Calendar size={22} strokeWidth={activeTab === 'planner' ? 2.5 : 2} />
            <span className="mono text-[10px] font-bold uppercase tracking-tighter">System</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('insights')}
            className={`flex flex-col items-center gap-1.5 transition-all ${activeTab === 'insights' ? 'text-fuchsia-400 scale-110 drop-shadow-[0_0_8px_rgba(217,70,239,0.6)]' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <BarChart3 size={22} strokeWidth={activeTab === 'insights' ? 2.5 : 2} />
            <span className="mono text-[10px] font-bold uppercase tracking-tighter">Analysis</span>
          </button>

          <button 
            onClick={handleLogout}
            className="flex flex-col items-center gap-1.5 text-slate-500 hover:text-rose-400 transition-all"
          >
            <LogOut size={22} />
            <span className="mono text-[10px] font-bold uppercase tracking-tighter">Exit</span>
          </button>
        </div>
      </nav>

      {/* AI Modal - Cyberpunk Styled */}
      {isAiModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl">
          <div className="glass-panel w-full max-w-lg rounded-[2.5rem] border-cyan-500/20 shadow-[0_0_50px_rgba(6,182,212,0.1)] overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-300">
            <div className="p-8 border-b border-white/5 flex justify-between items-center bg-cyan-500/5">
              <div>
                <h2 className="text-2xl font-black text-white italic uppercase flex items-center gap-3">
                  <Layers className="text-cyan-400" size={24} />
                  Neural <span className="text-cyan-400">Planner</span>
                </h2>
                {user.plan === 'free' && (
                  <p className="mono text-[9px] text-cyan-400/60 font-bold uppercase tracking-[0.2em] mt-1">
                    Cores remaining: 0{user.generationsLeft}
                  </p>
                )}
              </div>
              <button onClick={() => setIsAiModalOpen(false)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10 text-slate-400 transition-colors">
                <X size={24} />
              </button>
            </div>
            
            <div className="p-8 flex-1 overflow-y-auto custom-scrollbar">
              {user.plan === 'free' && user.generationsLeft <= 0 ? (
                <div className="p-8 glass-panel bg-amber-500/5 rounded-3xl border-amber-500/20 flex flex-col items-center text-center gap-6">
                  <div className="w-16 h-16 bg-amber-500/10 text-amber-500 rounded-full flex items-center justify-center neon-pulse">
                    <AlertCircle size={32} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white uppercase italic">Energy Depleted</h3>
                    <p className="text-sm text-slate-400 mt-2 leading-relaxed">Upgrade to Titanium tier to unlock unlimited neural cycles and hyper-tasking.</p>
                  </div>
                  <button 
                    onClick={() => {
                      setIsAiModalOpen(false);
                      setIsPricingModalOpen(true);
                    }}
                    className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20"
                  >
                    <Crown size={16} /> Upgrade System
                  </button>
                </div>
              ) : (
                <>
                  <p className="text-slate-400 text-sm mb-6 leading-relaxed mono">
                    > INPUT OPERATIONAL PARAMETERS FOR SYNTHETIC PLANNING...
                  </p>
                  <textarea 
                    autoFocus
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="Feed constraints into the neural network..."
                    className="w-full h-40 p-6 bg-black/40 border border-white/10 rounded-3xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all outline-none resize-none text-cyan-50 font-medium placeholder:text-slate-700 mono text-sm"
                  />
                  
                  <div className="mt-8 flex flex-wrap gap-3">
                    <button 
                      onClick={() => setAiPrompt("High intensity work cycle, 15 min break every 90 mins, cardio at 6pm.")}
                      className="px-4 py-2 glass-panel text-cyan-400/80 rounded-xl text-[10px] font-bold uppercase tracking-wider hover:bg-cyan-500/10 hover:text-cyan-300 transition-colors"
                    >
                      Protocol: High Intensity
                    </button>
                    <button 
                      onClick={() => setAiPrompt("System maintenance day: Reading, grocery restock, digital detox after 8pm.")}
                      className="px-4 py-2 glass-panel text-fuchsia-400/80 rounded-xl text-[10px] font-bold uppercase tracking-wider hover:bg-fuchsia-500/10 hover:text-fuchsia-300 transition-colors"
                    >
                      Protocol: Maintenance
                    </button>
                  </div>
                </>
              )}
            </div>

            <div className="p-8 bg-black/20">
              <button 
                disabled={isAiLoading || !aiPrompt.trim() || (user.plan === 'free' && user.generationsLeft <= 0)}
                onClick={handleAiGenerate}
                className="w-full py-5 bg-cyan-600 text-white rounded-2xl font-black uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-3 hover:bg-cyan-500 disabled:opacity-30 disabled:grayscale transition-all shadow-xl shadow-cyan-900/20 active:scale-[0.98]"
              >
                {isAiLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    SYNTHESIZING...
                  </>
                ) : (
                  <>
                    <Sparkles size={20} />
                    Execute Neural Map
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
