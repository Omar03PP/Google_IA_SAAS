import React, { useState } from 'react';
import { Plus, CheckCircle2, Circle, AlertCircle, Brain, ArrowUpRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Task } from '../types';
import { cn } from '../lib/utils';

interface TaskBoardProps {
  tasks: Task[];
  onAddTask: (title: string) => void;
  onToggleTask: (id: string) => void;
  onPrioritize: () => void;
  isPrioritizing: boolean;
}

export default function TaskBoard({ tasks, onAddTask, onToggleTask, onPrioritize, isPrioritizing }: TaskBoardProps) {
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTaskTitle.trim()) {
      onAddTask(newTaskTitle);
      setNewTaskTitle('');
    }
  };

  const sortedTasks = [...tasks].sort((a, b) => (b.aiPriority || 0) - (a.aiPriority || 0));

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-serif italic text-white/90">The Backlog</h2>
          <p className="text-xs font-mono text-white/40 uppercase tracking-widest mt-1">
            {tasks.filter(t => t.status !== 'done').length} Active Objectives
          </p>
        </div>
        <button
          onClick={onPrioritize}
          disabled={isPrioritizing || tasks.length === 0}
          className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full text-xs font-mono text-white/80 hover:bg-white/10 transition-all disabled:opacity-50"
        >
          <Brain size={14} className={isPrioritizing ? "animate-pulse" : ""} />
          {isPrioritizing ? "Analyzing..." : "AI Prioritize"}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mb-8">
        <div className="relative">
          <input
            type="text"
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            placeholder="Capture a new objective..."
            className="w-full bg-white/5 border-b border-white/10 py-4 px-2 text-white placeholder:text-white/20 focus:outline-none focus:border-white/40 transition-all"
          />
          <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 text-white/40 hover:text-white">
            <Plus size={20} />
          </button>
        </div>
      </form>

      <div className="flex-1 overflow-y-auto space-y-px border-t border-white/10">
        <AnimatePresence mode="popLayout">
          {sortedTasks.map((task) => (
            <motion.div
              key={task.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="group grid grid-cols-[40px_1fr_auto] items-center p-4 hover:bg-white/[0.02] transition-colors cursor-pointer border-b border-white/5"
              onClick={() => onToggleTask(task.id)}
            >
              <div className="flex items-center justify-center">
                {task.status === 'done' ? (
                  <CheckCircle2 size={18} className="text-emerald-500" />
                ) : (
                  <Circle size={18} className="text-white/20 group-hover:text-white/40" />
                )}
              </div>
              
              <div className="pr-4">
                <h3 className={cn(
                  "text-sm font-medium transition-all",
                  task.status === 'done' ? "text-white/20 line-through" : "text-white/80"
                )}>
                  {task.title}
                </h3>
                {task.aiReasoning && task.status !== 'done' && (
                  <p className="text-[10px] text-white/30 mt-1 line-clamp-1 italic font-serif">
                    {task.aiReasoning}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-3">
                {task.aiPriority && task.status !== 'done' && (
                  <div className="flex items-center gap-1.5 px-2 py-0.5 bg-white/5 rounded-md border border-white/5">
                    <span className="text-[9px] font-mono text-white/40 uppercase">Impact</span>
                    <span className="text-[10px] font-mono text-white font-bold">{task.aiPriority}</span>
                  </div>
                )}
                <ArrowUpRight size={14} className="text-white/10 group-hover:text-white/40 transition-all" />
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
