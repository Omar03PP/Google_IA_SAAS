import React, { useState, useEffect } from 'react';
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  User
} from 'firebase/auth';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  doc, 
  deleteDoc,
  serverTimestamp,
  orderBy,
  limit
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { Task, FocusSession, Reflection as ReflectionType } from './types';
import { prioritizeTasks, generateDailyReflection } from './services/geminiService';
import TaskBoard from './components/TaskBoard';
import FocusTimer from './components/FocusTimer';
import Reflection from './components/Reflection';
import Login from './components/Login';
import { LogOut, Brain, Timer, Sparkles, LayoutDashboard } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [sessions, setSessions] = useState<FocusSession[]>([]);
  const [reflection, setReflection] = useState<ReflectionType | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'timer' | 'reflection'>('dashboard');
  const [isPrioritizing, setIsPrioritizing] = useState(false);
  const [isReflecting, setIsReflecting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!user) return;

    const qTasks = query(collection(db, 'tasks'), where('uid', '==', user.uid), orderBy('createdAt', 'desc'));
    const unsubscribeTasks = onSnapshot(qTasks, (snapshot) => {
      setTasks(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task)));
    });

    const qSessions = query(collection(db, 'focus_sessions'), where('uid', '==', user.uid), orderBy('startTime', 'desc'), limit(10));
    const unsubscribeSessions = onSnapshot(qSessions, (snapshot) => {
      setSessions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FocusSession)));
    });

    const today = new Date().toISOString().split('T')[0];
    const qReflection = query(collection(db, 'reflections'), where('uid', '==', user.uid), where('date', '==', today), limit(1));
    const unsubscribeReflection = onSnapshot(qReflection, (snapshot) => {
      if (!snapshot.empty) {
        setReflection({ id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as ReflectionType);
      } else {
        setReflection(null);
      }
    });

    return () => {
      unsubscribeTasks();
      unsubscribeSessions();
      unsubscribeReflection();
    };
  }, [user]);

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error: any) {
      if (error.code === 'auth/popup-blocked') {
        throw new Error('Popup blocked. Please allow popups for this site or open in a new tab.');
      } else if (error.code === 'auth/cancelled-popup-request') {
        // Ignore cancelled requests as they are usually user-initiated or internal cleanup
        return;
      }
      throw error;
    }
  };

  const handleEmailSignIn = async (email: string, pass: string) => {
    await signInWithEmailAndPassword(auth, email, pass);
  };

  const handleEmailSignUp = async (email: string, pass: string, name: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
    await updateProfile(userCredential.user, { displayName: name });
  };

  const handleLogout = () => signOut(auth);

  const addTask = async (title: string) => {
    if (!user) return;
    await addDoc(collection(db, 'tasks'), {
      uid: user.uid,
      title,
      status: 'todo',
      priority: 'medium',
      createdAt: new Date().toISOString()
    });
  };

  const toggleTask = async (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    await updateDoc(doc(db, 'tasks', id), {
      status: task.status === 'done' ? 'todo' : 'done'
    });
  };

  const handlePrioritize = async () => {
    if (!user || tasks.length === 0) return;
    setIsPrioritizing(true);
    try {
      const priorities = await prioritizeTasks(tasks.filter(t => t.status !== 'done'));
      for (const p of priorities) {
        if (p.id) {
          await updateDoc(doc(db, 'tasks', p.id), {
            aiPriority: p.aiPriority,
            aiReasoning: p.aiReasoning
          });
        }
      }
    } finally {
      setIsPrioritizing(false);
    }
  };

  const handleFocusComplete = async (duration: number) => {
    if (!user) return;
    await addDoc(collection(db, 'focus_sessions'), {
      uid: user.uid,
      startTime: new Date().toISOString(),
      durationMinutes: duration,
      taskIds: tasks.filter(t => t.status === 'in-progress').map(t => t.id)
    });
    setActiveTab('dashboard');
  };

  const handleGenerateReflection = async () => {
    if (!user || tasks.length === 0) return;
    setIsReflecting(true);
    try {
      const data = await generateDailyReflection(tasks, sessions);
      const today = new Date().toISOString().split('T')[0];
      await addDoc(collection(db, 'reflections'), {
        uid: user.uid,
        date: today,
        ...data,
        createdAt: new Date().toISOString()
      });
    } finally {
      setIsReflecting(false);
    }
  };

  if (loading) return null;

  if (!user) {
    return (
      <Login 
        onLogin={handleLogin} 
        onEmailSignIn={handleEmailSignIn}
        onEmailSignUp={handleEmailSignUp}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white flex overflow-hidden">
      {/* Sidebar */}
      <nav className="w-20 border-r border-white/5 flex flex-col items-center py-8 gap-8">
        <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center border border-white/10 mb-4">
          <Brain size={20} />
        </div>
        
        <div className="flex-1 flex flex-col gap-4">
          <NavButton 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')}
            icon={<LayoutDashboard size={20} />}
            label="Dashboard"
          />
          <NavButton 
            active={activeTab === 'timer'} 
            onClick={() => setActiveTab('timer')}
            icon={<Timer size={20} />}
            label="Focus"
          />
          <NavButton 
            active={activeTab === 'reflection'} 
            onClick={() => setActiveTab('reflection')}
            icon={<Sparkles size={20} />}
            label="Sync"
          />
        </div>

        <button 
          onClick={handleLogout}
          className="w-10 h-10 rounded-xl flex items-center justify-center text-white/20 hover:text-white hover:bg-white/5 transition-all"
        >
          <LogOut size={20} />
        </button>
      </nav>

      {/* Main Content */}
      <main className="flex-1 p-12 overflow-hidden flex flex-col">
        <header className="flex items-center justify-between mb-16">
          <div className="flex items-center gap-4">
            <img 
              src={user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`} 
              className="w-12 h-12 rounded-full border border-white/10"
              alt="Profile"
            />
            <div>
              <h1 className="text-xl font-serif italic opacity-90">Welcome back, {user.displayName?.split(' ')[0]}</h1>
              <p className="text-[10px] font-mono text-white/30 uppercase tracking-[0.2em]">System Status: Optimal</p>
            </div>
          </div>
          
          <div className="flex gap-8">
            <Stat label="Focus Score" value="92" />
            <Stat label="Deep Work" value="4.2h" />
          </div>
        </header>

        <div className="flex-1 min-h-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="h-full"
            >
              {activeTab === 'dashboard' && (
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-12 h-full">
                  <TaskBoard 
                    tasks={tasks} 
                    onAddTask={addTask} 
                    onToggleTask={toggleTask}
                    onPrioritize={handlePrioritize}
                    isPrioritizing={isPrioritizing}
                  />
                  <div className="hidden lg:block space-y-8">
                    <div className="p-8 bg-white/[0.02] border border-white/5 rounded-3xl">
                      <h3 className="text-xs font-mono uppercase tracking-widest text-white/40 mb-6">Current Focus</h3>
                      <FocusTimer onComplete={handleFocusComplete} />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'timer' && (
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-12 h-full">
                  <div className="flex flex-col h-full overflow-hidden">
                    <div className="mb-8">
                      <h2 className="text-3xl font-serif italic text-white/90">Active Focus</h2>
                      <p className="text-xs font-mono text-white/40 uppercase tracking-widest mt-1">
                        Select an objective to prioritize during this session
                      </p>
                    </div>
                    <div className="flex-1 overflow-y-auto pr-4 custom-scrollbar">
                      <TaskBoard 
                        tasks={tasks.filter(t => t.status !== 'done')} 
                        onAddTask={addTask} 
                        onToggleTask={toggleTask}
                        onPrioritize={handlePrioritize}
                        isPrioritizing={isPrioritizing}
                      />
                    </div>
                  </div>
                  <div className="flex flex-col items-center justify-center">
                    <div className="p-12 bg-white/[0.02] border border-white/5 rounded-[40px] shadow-2xl backdrop-blur-sm">
                      <h3 className="text-xs font-mono uppercase tracking-widest text-white/40 mb-8 text-center">Neural Sync Active</h3>
                      <FocusTimer onComplete={handleFocusComplete} />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'reflection' && (
                <Reflection 
                  reflection={reflection} 
                  onGenerate={handleGenerateReflection}
                  isGenerating={isReflecting}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

function NavButton({ active, icon, onClick, label }: { active: boolean, icon: React.ReactNode, onClick: () => void, label: string }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-12 h-12 rounded-xl flex items-center justify-center transition-all group relative",
        active ? "bg-white text-black" : "text-white/20 hover:text-white hover:bg-white/5"
      )}
    >
      {icon}
      <span className="absolute left-16 bg-white text-black text-[10px] font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none uppercase tracking-widest">
        {label}
      </span>
    </button>
  );
}

function Stat({ label, value }: { label: string, value: string }) {
  return (
    <div className="text-right">
      <p className="text-[10px] font-mono text-white/30 uppercase tracking-widest mb-1">{label}</p>
      <p className="text-2xl font-light tracking-tighter">{value}</p>
    </div>
  );
}
