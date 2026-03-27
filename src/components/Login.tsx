import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LogIn, Brain, ChevronRight, ShieldCheck, Zap, Globe, Activity, Cpu, Network, Mail, Lock, UserPlus } from 'lucide-react';
import { cn } from '../lib/utils';

interface LoginProps {
  onLogin: () => void;
  onEmailSignIn: (email: string, pass: string) => Promise<void>;
  onEmailSignUp: (email: string, pass: string, name: string) => Promise<void>;
}

export default function Login({ onLogin, onEmailSignIn, onEmailSignUp }: LoginProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      if (isSignUp) {
        await onEmailSignUp(email, password, name);
      } else {
        await onEmailSignIn(email, password);
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setIsLoading(true);
    try {
      await onLogin();
    } catch (err: any) {
      setError(err.message || 'Google authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] flex flex-col lg:flex-row overflow-hidden selection:bg-white selection:text-black">
      {/* Editorial Side - The "Vision" */}
      <div className="hidden lg:flex flex-1 relative bg-[#080808] items-center justify-center p-24 border-r border-white/5 overflow-hidden">
        {/* Animated Background Grid */}
        <div className="absolute inset-0 opacity-[0.03]" 
             style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-white/10 blur-[120px] rounded-full animate-pulse" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-white/5 blur-[120px] rounded-full animate-pulse" style={{ animationDelay: '2s' }} />
        </div>
        
        <div className="relative z-10 max-w-2xl">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center gap-3 mb-16">
              <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10 shadow-2xl">
                <Brain className="text-white" size={24} />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-mono uppercase tracking-[0.4em] text-white/60">FocusFlow</span>
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/20">Cognitive OS v2.4</span>
              </div>
            </div>
            
            <h1 className="text-[140px] font-serif italic leading-[0.8] tracking-tighter text-white mb-16">
              Master <br />
              <span className="text-white/20">Your Mind.</span>
            </h1>
            
            <div className="grid grid-cols-2 gap-12 mt-32">
              <Feature icon={<Zap size={16} />} title="Neural Priority" desc="Gemini-powered backlog analysis that identifies your highest-leverage tasks." />
              <Feature icon={<Cpu size={16} />} title="Deep Work Engine" desc="Integrated focus cycles with biometric-inspired recovery prompts." />
            </div>
          </motion.div>
        </div>

        {/* Live System Stats */}
        <div className="absolute bottom-12 left-24 right-24 flex justify-between items-end">
          <div className="flex gap-12">
            <SystemStat label="Global Syncs" value="1.2M+" />
            <SystemStat label="Latency" value="14ms" />
            <SystemStat label="Uptime" value="99.99%" />
          </div>
          <div className="flex items-center gap-3 px-4 py-2 bg-white/5 border border-white/10 rounded-full">
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
            <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest">Network Stable</span>
          </div>
        </div>
      </div>

      {/* Login Form Side - The "Interface" */}
      <div className="flex-1 flex items-center justify-center p-8 lg:p-24 relative bg-[#050505] overflow-y-auto custom-scrollbar">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md py-12"
        >
          <div className="lg:hidden flex items-center gap-3 mb-16">
            <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center border border-white/10">
              <Brain className="text-white" size={20} />
            </div>
            <span className="text-xs font-mono uppercase tracking-[0.3em] text-white/40">FocusFlow AI</span>
          </div>

          <div className="mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-full mb-6">
              <Network size={12} className="text-white/40" />
              <span className="text-[9px] font-mono uppercase tracking-widest text-white/60">Secure Gateway 01</span>
            </div>
            
            <div className="flex gap-4 mb-8">
              <button 
                onClick={() => setIsSignUp(false)}
                className={cn(
                  "text-[10px] font-mono uppercase tracking-[0.2em] px-4 py-2 rounded-lg transition-all border",
                  !isSignUp ? "bg-white text-black border-white" : "text-white/40 border-white/5 hover:border-white/20"
                )}
              >
                Initialize
              </button>
              <button 
                onClick={() => setIsSignUp(true)}
                className={cn(
                  "text-[10px] font-mono uppercase tracking-[0.2em] px-4 py-2 rounded-lg transition-all border",
                  isSignUp ? "bg-white text-black border-white" : "text-white/40 border-white/5 hover:border-white/20"
                )}
              >
                Create Profile
              </button>
            </div>

            <h2 className="text-5xl font-serif italic text-white mb-6 tracking-tight">
              {isSignUp ? 'Create Profile' : 'Initialize Session'}
            </h2>
            <p className="text-white/40 text-sm leading-relaxed font-light">
              {isSignUp 
                ? 'Provision your cognitive workspace and join the high-performance network.' 
                : 'Connect your neural profile to begin your high-performance cycle.'}
            </p>
          </div>

          <div className="space-y-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <AnimatePresence mode="popLayout">
                {isSignUp && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-2 overflow-hidden"
                  >
                    <label className="text-[10px] font-mono uppercase tracking-widest text-white/30 ml-1">Identity Label</label>
                    <div className="relative">
                      <UserPlus className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
                      <input
                        type="text"
                        required={isSignUp}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your Name"
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-white/10 focus:outline-none focus:border-white/30 transition-all"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="space-y-2">
                <label className="text-[10px] font-mono uppercase tracking-widest text-white/30 ml-1">Neural Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email@example.com"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-white/10 focus:outline-none focus:border-white/30 transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-mono uppercase tracking-widest text-white/30 ml-1">Access Protocol</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-white/10 focus:outline-none focus:border-white/30 transition-all"
                  />
                </div>
              </div>

              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-mono"
                >
                  {error}
                </motion.div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full group relative flex items-center justify-between p-5 bg-white text-black rounded-2xl font-bold transition-all hover:scale-[1.02] active:scale-[0.98] shadow-2xl shadow-white/20 overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="flex items-center gap-4 relative z-10">
                  <div className="w-10 h-10 bg-black/5 rounded-xl flex items-center justify-center">
                    {isSignUp ? <UserPlus size={20} /> : <LogIn size={20} />}
                  </div>
                  <span className="text-lg">{isSignUp ? 'Provision Profile' : 'Initialize'}</span>
                </div>
                <ChevronRight size={24} className="relative z-10 group-hover:translate-x-1 transition-transform" />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
              </button>
            </form>

            <div className="relative py-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/5"></div>
              </div>
              <div className="relative flex justify-center text-[10px] uppercase tracking-[0.4em]">
                <span className="bg-[#050505] px-6 text-white/20">Alternative Sync</span>
              </div>
            </div>

            <button
              onClick={handleGoogleLogin}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-4 p-4 bg-white/5 border border-white/10 text-white/80 rounded-2xl font-medium hover:bg-white/10 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Globe size={18} />
              <span>{isLoading ? 'Synchronizing...' : 'Continue with Google'}</span>
            </button>

            <div className="text-center mt-8">
              <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/20">
                {isSignUp ? 'Already a member?' : 'New to the network?'}
              </p>
              <button
                onClick={() => setIsSignUp(!isSignUp)}
                className="mt-2 text-[10px] font-mono uppercase tracking-[0.2em] text-white/60 hover:text-white transition-colors underline underline-offset-4"
              >
                {isSignUp ? 'Initialize Session' : 'Request Access / Create Profile'}
              </button>
            </div>
          </div>

          <footer className="mt-24 pt-8 border-t border-white/5 flex flex-col gap-6">
            <p className="text-[10px] font-mono text-white/20 uppercase tracking-[0.2em] leading-loose">
              By initializing, you authorize FocusFlow AI to process your cognitive data under our <a href="#" className="text-white/40 hover:text-white underline underline-offset-8 decoration-white/10">Neural Privacy Framework</a>.
            </p>
            <div className="flex items-center gap-6">
              <span className="text-[9px] font-mono text-white/10 uppercase tracking-widest">© 2026 FocusFlow Labs</span>
              <span className="text-[9px] font-mono text-white/10 uppercase tracking-widest">v2.4.0-Stable</span>
            </div>
          </footer>
        </motion.div>
      </div>
    </div>
  );
}

function Feature({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 text-white/60">
        <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center border border-white/5">
          {icon}
        </div>
        <span className="text-[11px] font-mono uppercase tracking-[0.2em] font-medium">{title}</span>
      </div>
      <p className="text-sm text-white/30 leading-relaxed font-serif italic max-w-xs">
        {desc}
      </p>
    </div>
  );
}

function SystemStat({ label, value }: { label: string, value: string }) {
  return (
    <div className="flex flex-col">
      <span className="text-[9px] font-mono text-white/20 uppercase tracking-[0.3em] mb-2">{label}</span>
      <span className="text-xl font-light text-white/70 tracking-tighter">{value}</span>
    </div>
  );
}
