"use client"

import React, { useState, useEffect, useRef } from 'react';
import { useEngine } from '@/store/engine-store';
import { Terminal, ChevronRight, Database, Search, Cpu } from 'lucide-react';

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
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || e.key === '/') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, []);

  return (
    <footer className="h-10 border-t border-white/5 bg-black flex items-center gap-4 px-4 relative z-50 shrink-0">
      <div className="flex items-center gap-2 shrink-0">
        <Cpu className="w-3 h-3 text-primary/40" />
        <span className="text-[8px] font-code uppercase tracking-widest text-muted-foreground/40 font-bold">BUS_ROUTER</span>
      </div>

      <div className="flex-1 flex items-center bg-white/[0.02] rounded-sm px-3 h-7 border border-white/5 focus-within:border-primary/30 transition-all group">
        <ChevronRight className="w-2.5 h-2.5 text-muted-foreground/30 mr-2 group-focus-within:text-primary transition-colors" />
        <input 
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Route Signal: [spawn unit, mode diagnostic, preset secure, kill pid, clear]"
          className="flex-1 bg-transparent border-none outline-none text-[10px] font-code text-white/80 placeholder:text-white/10 uppercase tracking-widest"
        />
        <div className="flex items-center gap-2 ml-2 opacity-20">
          <kbd className="px-1 py-0.5 rounded bg-white/5 border border-white/10 text-[7px] text-muted-foreground font-bold">^K</kbd>
        </div>
      </div>

      <div className="flex items-center gap-4 shrink-0 px-2">
        <div className="flex items-center gap-1.5 text-[8px] font-code uppercase tracking-widest text-muted-foreground/40">
           <span>Subsystems: <span className="text-white/60">{Object.keys(state.processes).length}</span></span>
        </div>
      </div>
    </footer>
  );
};
