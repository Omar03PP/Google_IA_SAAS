import React from 'react';
import Markdown from 'react-markdown';
import { motion } from 'motion/react';
import { Reflection as ReflectionType } from '../types';
import { Sparkles, Calendar, CheckCircle } from 'lucide-react';

interface ReflectionProps {
  reflection: ReflectionType | null;
  onGenerate: () => void;
  isGenerating: boolean;
}

export default function Reflection({ reflection, onGenerate, isGenerating }: ReflectionProps) {
  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-serif italic text-white/90">Daily Sync</h2>
          <p className="text-xs font-mono text-white/40 uppercase tracking-widest mt-1">
            AI Cognitive Review
          </p>
        </div>
        <button
          onClick={onGenerate}
          disabled={isGenerating}
          className="flex items-center gap-2 px-6 py-2 bg-white text-black rounded-full text-xs font-bold hover:scale-105 transition-all disabled:opacity-50"
        >
          <Sparkles size={14} />
          {isGenerating ? "Reflecting..." : "Generate Review"}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto pr-4 custom-scrollbar">
        {reflection ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-8"
          >
            <section>
              <div className="flex items-center gap-2 mb-4 text-white/40">
                <Calendar size={14} />
                <span className="text-[10px] font-mono uppercase tracking-widest">The Summary</span>
              </div>
              <div className="text-lg font-serif italic text-white/80 leading-relaxed">
                <Markdown>{reflection.summary}</Markdown>
              </div>
            </section>

            <section>
              <div className="flex items-center gap-2 mb-4 text-white/40">
                <CheckCircle size={14} />
                <span className="text-[10px] font-mono uppercase tracking-widest">Key Achievements</span>
              </div>
              <ul className="space-y-3">
                {reflection.achievements.map((achievement, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="flex items-start gap-3 text-sm text-white/60"
                  >
                    <span className="text-white/20 font-mono mt-0.5">0{i + 1}</span>
                    {achievement}
                  </motion.li>
                ))}
              </ul>
            </section>

            <section className="p-6 bg-white/[0.03] rounded-2xl border border-white/5">
              <div className="flex items-center gap-2 mb-4 text-white/40">
                <Sparkles size={14} />
                <span className="text-[10px] font-mono uppercase tracking-widest">Tomorrow's Strategy</span>
              </div>
              <p className="text-sm text-white/70 leading-relaxed">
                {reflection.tomorrowPlan}
              </p>
            </section>
          </motion.div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center opacity-20">
            <Sparkles size={48} className="mb-4" />
            <p className="text-sm font-serif italic">Complete your focus sessions to unlock your daily AI reflection.</p>
          </div>
        )}
      </div>
    </div>
  );
}
