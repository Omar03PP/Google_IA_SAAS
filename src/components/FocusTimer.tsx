import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Timer as TimerIcon } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

interface FocusTimerProps {
  onComplete: (duration: number) => void;
  defaultDuration?: number;
}

export default function FocusTimer({ onComplete, defaultDuration = 25 }: FocusTimerProps) {
  const [duration, setDuration] = useState(defaultDuration);
  const [timeLeft, setTimeLeft] = useState(defaultDuration * 60);
  const [isActive, setIsActive] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      if (timerRef.current) clearInterval(timerRef.current);
      handleComplete();
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, timeLeft]);

  const handleComplete = () => {
    setIsActive(false);
    if (!isBreak) {
      onComplete(duration);
      setIsBreak(true);
      setTimeLeft(5 * 60); // 5 min break
    } else {
      setIsBreak(false);
      setTimeLeft(duration * 60);
    }
  };

  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = () => {
    setIsActive(false);
    setIsBreak(false);
    setTimeLeft(duration * 60);
  };

  const adjustDuration = (amount: number) => {
    if (isActive) return;
    const newDuration = Math.max(1, Math.min(120, duration + amount));
    setDuration(newDuration);
    if (!isBreak) {
      setTimeLeft(newDuration * 60);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = (timeLeft / (isBreak ? 5 * 60 : duration * 60)) * 100;

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-[#151619] rounded-3xl shadow-2xl border border-white/5">
      <div className="relative w-64 h-64 flex items-center justify-center">
        {/* Radial Track */}
        <svg className="absolute w-full h-full -rotate-90">
          <circle
            cx="128"
            cy="128"
            r="120"
            fill="transparent"
            stroke="rgba(255,255,255,0.05)"
            strokeWidth="4"
            strokeDasharray="8 8"
          />
          <motion.circle
            cx="128"
            cy="128"
            r="120"
            fill="transparent"
            stroke={isBreak ? "#10b981" : "#f43f5e"}
            strokeWidth="4"
            strokeDasharray="753.98"
            initial={{ strokeDashoffset: 0 }}
            animate={{ strokeDashoffset: 753.98 * (1 - progress / 100) }}
            transition={{ duration: 0.5, ease: "linear" }}
          />
        </svg>

        <div className="text-center z-10">
          <span className="text-xs font-mono uppercase tracking-[0.2em] text-white/40 mb-2 block">
            {isBreak ? 'Recovery' : 'Deep Work'}
          </span>
          <span className="text-6xl font-mono font-light text-white tracking-tighter">
            {formatTime(timeLeft)}
          </span>
        </div>
      </div>

      {!isActive && !isBreak && (
        <div className="mt-6 flex flex-col items-center gap-3">
          <div className="flex items-center gap-4 bg-white/5 px-6 py-3 rounded-2xl border border-white/5">
            <div className="flex flex-col items-center gap-1">
              <div className="flex gap-2">
                <button 
                  onClick={() => adjustDuration(-5)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 text-white/40 hover:text-white hover:bg-white/10 transition-all text-[10px] font-mono"
                  title="Subtract 5 minutes"
                >
                  -5
                </button>
                <button 
                  onClick={() => adjustDuration(-1)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 text-white/40 hover:text-white hover:bg-white/10 transition-all text-[10px] font-mono"
                  title="Subtract 1 minute"
                >
                  -1
                </button>
              </div>
            </div>

            <div className="flex flex-col items-center px-4 border-x border-white/5">
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/30 mb-1">Set</span>
              <span className="text-xl font-mono text-white font-light tracking-tighter">
                {duration}<span className="text-[10px] ml-0.5 opacity-40">m</span>
              </span>
            </div>

            <div className="flex flex-col items-center gap-1">
              <div className="flex gap-2">
                <button 
                  onClick={() => adjustDuration(1)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 text-white/40 hover:text-white hover:bg-white/10 transition-all text-[10px] font-mono"
                  title="Add 1 minute"
                >
                  +1
                </button>
                <button 
                  onClick={() => adjustDuration(5)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 text-white/40 hover:text-white hover:bg-white/10 transition-all text-[10px] font-mono"
                  title="Add 5 minutes"
                >
                  +5
                </button>
              </div>
            </div>
          </div>
          <p className="text-[9px] font-mono uppercase tracking-[0.3em] text-white/20">Precision Adjustment</p>
        </div>
      )}

      <div className="flex gap-4 mt-8">
        <button
          onClick={toggleTimer}
          className={cn(
            "w-14 h-14 rounded-full flex items-center justify-center transition-all",
            isActive ? "bg-white/10 text-white" : "bg-white text-black hover:scale-105"
          )}
        >
          {isActive ? <Pause size={24} /> : <Play size={24} className="ml-1" />}
        </button>
        <button
          onClick={resetTimer}
          className="w-14 h-14 rounded-full bg-white/5 text-white/60 flex items-center justify-center hover:bg-white/10 transition-all"
        >
          <RotateCcw size={20} />
        </button>
      </div>

      <div className="mt-6 flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-white/30">
        <TimerIcon size={12} />
        <span>FocusFlow Engine v1.0</span>
      </div>
    </div>
  );
}
