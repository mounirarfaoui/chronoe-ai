
import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Mail, Lock, User, ArrowRight, AlertCircle, Info, Copy, Check, ShieldAlert } from 'lucide-react';
import { User as UserType } from '../types';

// Your official Google Client ID
const GOOGLE_CLIENT_ID = "699616789678-uchipn1l217d47e7l1pr5ofj5rqu2c7e.apps.googleusercontent.com"; 

interface AuthViewProps {
  onLogin: (user: UserType) => void;
}

export const AuthView: React.FC<AuthViewProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showOriginHelp, setShowOriginHelp] = useState(false);
  const [copied, setCopied] = useState(false);
  const [googleAvailable, setGoogleAvailable] = useState(true);
  const googleBtnRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setError(null);
    setShowOriginHelp(false);
  }, [isLogin]);

  const handleGoogleCallback = (response: any) => {
    setIsLoading(true);
    try {
      const base64Url = response.credential.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(atob(base64).split('').map((c) => {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      
      const payload = JSON.parse(jsonPayload);
      
      const googleUser: UserType = {
        id: payload.sub,
        name: payload.name,
        email: payload.email,
        plan: 'free',
        generationsLeft: 3
      };
      
      onLogin(googleUser);
    } catch (err) {
      console.error("Google Auth Error:", err);
      setError("Failed to decode user information. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const copyOrigin = () => {
    navigator.clipboard.writeText(window.location.origin);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const loginAsDemo = () => {
    setIsLoading(true);
    setTimeout(() => {
      const demoUser: UserType = {
        id: 'demo-user-123',
        name: 'Demo Architect',
        email: 'demo@chronos.ai',
        plan: 'pro',
        generationsLeft: Infinity
      };
      onLogin(demoUser);
      setIsLoading(false);
    }, 800);
  };

  useEffect(() => {
    const initGSI = () => {
      if (GOOGLE_CLIENT_ID && (window as any).google) {
        const google = (window as any).google;
        try {
          google.accounts.id.initialize({
            client_id: GOOGLE_CLIENT_ID,
            callback: handleGoogleCallback,
            use_fedcm_for_prompt: false,
            auto_select: false,
            itp_support: true,
          });
          
          if (googleBtnRef.current) {
            google.accounts.id.renderButton(googleBtnRef.current, {
              theme: 'outline',
              size: 'large',
              width: googleBtnRef.current.offsetWidth || 320,
              shape: 'pill',
              text: 'continue_with',
            });
          }

          google.accounts.id.prompt((notification: any) => {
            if (notification.isNotDisplayed()) {
              const reason = notification.getNotDisplayedReason();
              if (reason === 'origin_not_allowed') {
                console.error("GSI Error: Origin not allowed. URL:", window.location.origin);
                setGoogleAvailable(false);
                setShowOriginHelp(true);
              }
            }
          });
        } catch (err) {
          console.warn("GSI init failed:", err);
          setGoogleAvailable(false);
        }
      } else {
        setGoogleAvailable(false);
      }
    };

    const timer = setTimeout(initGSI, 1000);
    return () => clearTimeout(timer);
  }, [isLogin]); 

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const storedUsers = JSON.parse(localStorage.getItem('chronos-users') || '[]');

    setTimeout(() => {
      if (isLogin) {
        const foundUser = storedUsers.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
        
        if (!foundUser) {
          setError("No account found with this email.");
          setIsLoading(false);
          return;
        }

        if (foundUser.password !== password) {
          setError("Incorrect password. Please try again.");
          setIsLoading(false);
          return;
        }

        const userToLogin: UserType = {
          id: foundUser.id,
          name: foundUser.name,
          email: foundUser.email,
          plan: foundUser.plan || 'free',
          generationsLeft: foundUser.generationsLeft !== undefined ? foundUser.generationsLeft : 3
        };
        onLogin(userToLogin);
      } else {
        const emailExists = storedUsers.some((u: any) => u.email.toLowerCase() === email.toLowerCase());
        
        if (emailExists) {
          setError("An account with this email already exists.");
          setIsLoading(false);
          return;
        }

        const newUser: UserType = {
          id: Math.random().toString(36).substr(2, 9),
          name: name,
          email: email,
          plan: 'free',
          generationsLeft: 3
        };
        
        storedUsers.push({ ...newUser, password });
        localStorage.setItem('chronos-users', JSON.stringify(storedUsers));
        
        onLogin(newUser);
      }
      setIsLoading(false);
    }, 1200);
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-6 bg-slate-50 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-indigo-200/40 rounded-full blur-[120px] animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-purple-200/40 rounded-full blur-[120px]"></div>

      <div className="w-full max-w-md z-10 transition-all duration-500">
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-gradient-to-tr from-indigo-600 to-violet-600 rounded-[2rem] shadow-2xl shadow-indigo-200 flex items-center justify-center mx-auto mb-6 rotate-6 hover:rotate-0 transition-transform duration-500">
            <Sparkles className="text-white" size={40} />
          </div>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Chronos AI</h1>
          <p className="text-slate-500 mt-2 font-medium">Architect your perfect day</p>
        </div>

        <div className="bg-white/80 backdrop-blur-xl rounded-[2.5rem] shadow-2xl shadow-slate-200/60 p-8 border border-white relative overflow-hidden">
          <div className="flex bg-slate-100 p-1.5 rounded-2xl mb-8">
            <button 
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${isLogin ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Log In
            </button>
            <button 
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${!isLogin ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Sign Up
            </button>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center gap-3 text-rose-600 text-sm font-medium animate-in slide-in-from-top-2 duration-300">
              <AlertCircle size={18} className="shrink-0" />
              {error}
            </div>
          )}

          {showOriginHelp && (
            <div className="mb-6 p-5 bg-amber-50/50 border border-amber-100 rounded-[1.5rem] animate-in slide-in-from-top-4 duration-500">
              <div className="flex items-center gap-2 text-amber-700 font-bold text-sm mb-3">
                <ShieldAlert size={18} />
                Domain Authorization Required
              </div>
              <p className="text-[11px] text-amber-800 leading-relaxed mb-4">
                Google blocks sign-in from unauthorized domains. Add this URL to your <strong>Authorized JavaScript origins</strong> in Google Console:
              </p>
              <div className="flex items-center gap-2 p-2 bg-white rounded-xl border border-amber-200 mb-4 group">
                <code className="flex-1 text-[10px] font-mono truncate text-amber-900">{window.location.origin}</code>
                <button 
                  onClick={copyOrigin}
                  className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-indigo-600 transition-colors"
                  title="Copy Origin"
                >
                  {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                </button>
              </div>
              <button 
                onClick={loginAsDemo}
                className="w-full py-2 bg-amber-600/10 hover:bg-amber-600/20 text-amber-700 rounded-xl text-xs font-bold transition-colors border border-amber-600/20"
              >
                Bypass & Continue as Demo User
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {!isLogin && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input 
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition-all text-slate-700 font-medium"
                    placeholder="John Doe"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition-all text-slate-700 font-medium"
                  placeholder="name@example.com"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition-all text-slate-700 font-medium"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button 
              disabled={isLoading}
              type="submit"
              className="w-full py-4 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:from-indigo-700 hover:to-indigo-800 transition-all shadow-xl shadow-indigo-100 active:scale-95 disabled:opacity-70"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  {isLogin ? 'Sign In' : 'Create Account'}
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-slate-100"></span>
            </div>
            <div className="relative flex justify-center text-[10px] uppercase">
              <span className="bg-white px-3 text-slate-400 font-bold tracking-[0.2em]">or explore with</span>
            </div>
          </div>

          <div className="space-y-4">
            <div ref={googleBtnRef} className="w-full flex justify-center min-h-[44px]"></div>
            
            {!googleAvailable && !showOriginHelp && (
              <button 
                onClick={loginAsDemo}
                className="w-full py-3.5 border border-slate-200 rounded-full text-slate-600 font-bold text-sm hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
              >
                <Sparkles size={16} className="text-indigo-500" />
                Try Demo Account
              </button>
            )}

            {!error && !isLoading && googleAvailable && (
              <div className="flex items-center justify-center gap-2 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                <Info size={12} />
                Secure Cloud Login
              </div>
            )}
          </div>
        </div>

        <p className="text-center mt-8 text-slate-400 text-[11px] font-medium leading-relaxed max-w-[280px] mx-auto">
          By continuing, you agree to our <span className="text-slate-600 font-bold cursor-pointer hover:underline">Terms of Service</span> and <span className="text-slate-600 font-bold cursor-pointer hover:underline">Privacy Policy</span>.
        </p>
      </div>
    </div>
  );
};
