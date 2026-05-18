"use client"

import React, { useState, useEffect, useRef } from 'react';
import { useEngine } from '@/store/engine-store';
import { Zap, Terminal, Code, Cpu, Shield, Binary, ChevronRight, Activity, Database } from 'lucide-react';
import { cn } from '@/lib/utils';

export const CommandBar = () => {
  const { state, executeCommand } = useEngine();
  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && input.trim()) {
      executeCommand(input);
      setInput('');
    }
  };

  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement !== inputRef.current) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, []);

  return (
    <footer className="h-14 border-t border-white/5 bg-black/90 flex items-center gap-6 px-6 relative z-50">
      {/* VantaCore Status Monitor */}
      <div className="flex items-center gap-4 shrink-0">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <Database className="w-3.5 h-3.5 text-primary" />
            <span className="text-[9px] font-code uppercase tracking-[0.2em] text-primary font-bold">VantaCore_Bus</span>
          </div>
          <div className="text-[7px] text-muted-foreground font-bold tracking-widest flex items-center gap-2">
            <span className="text-green-500">READY</span>
            <span className="opacity-30">|</span>
            <span>ACTIVE_NODE: {Object.keys(state.processes).length}</span>
            <span className="opacity-30">|</span>
            <span>TEMP: {state.coreTemp.toFixed(1)}°C</span>
          </div>
        </div>
        <div className="h-6 w-px bg-white/10 mx-2" />
      </div>

      {/* Unified Machine Input */}
      <div className="flex-1 flex items-center bg-white/[0.03] rounded-md px-4 h-9 border border-white/5 focus-within:border-primary/50 focus-within:bg-primary/[0.02] transition-all group">
        <ChevronRight className="w-3.5 h-3.5 text-muted-foreground mr-3 group-focus-within:text-primary transition-colors" />
        <input 
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="CORE_INPUT: [spawn service, preset web, mode diagnostic, clear]"
          className="flex-1 bg-transparent border-none outline-none text-[12px] font-code text-white placeholder:text-white/10 uppercase tracking-[0.1em]"
        />
        <div className="flex items-center gap-3 ml-4">
          <div className="flex gap-1">
            <kbd className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[8px] text-muted-foreground font-bold">/</kbd>
            <span className="text-[8px] font-bold text-muted-foreground/40 uppercase">FOCUS</span>
          </div>
        </div>
      </div>

      {/* Session Topology Metadata */}
      <div className="flex items-center gap-8 shrink-0">
        <div className="flex items-center gap-6 text-[9px] font-code uppercase tracking-[0.2em] text-muted-foreground/60">
          <div className="flex flex-col items-end">
            <span className="text-[7px] font-bold text-primary opacity-50">STACK_PRESET</span>
            <span className="text-primary font-bold">{state.activePreset || 'DEFAULT'}</span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-[7px] font-bold opacity-50">PTY_CHANNELS</span>
            <span className="text-white font-bold">{Object.keys(state.processes).length}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-2 px-4 py-1.5 bg-primary/10 border border-primary/20 rounded-md text-primary hover:bg-primary/20 transition-all cursor-pointer group shadow-[0_0_15px_rgba(26,128,255,0.1)]">
          <Terminal className="w-3.5 h-3.5 transition-transform group-hover:scale-110" />
          <span className="text-[10px] font-bold uppercase tracking-widest">PTY_ACCESS</span>
        </div>
      </div>
    </footer>
  );
};
