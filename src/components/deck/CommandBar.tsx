"use client"

import React, { useState, useEffect, useRef } from 'react';
import { useEngine } from '@/store/engine-store';
import { Zap, Terminal, Code, Cpu, Shield, Binary, ChevronRight } from 'lucide-react';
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
    <footer className="h-12 border-t border-white/5 bg-black/90 flex items-center gap-4 px-6 relative z-50">
      <div className="flex items-center gap-3 shrink-0">
        <div className="flex items-center gap-2 group cursor-pointer">
          <Binary className="w-3.5 h-3.5 text-primary" />
          <span className="text-[9px] font-code uppercase tracking-[0.2em] text-primary font-bold">EVENT_BUS</span>
        </div>
        <div className="h-4 w-px bg-white/10" />
      </div>

      <div className="flex-1 flex items-center bg-white/5 rounded px-3 h-8 border border-white/5 focus-within:border-primary/50 transition-colors group">
        <ChevronRight className="w-3 h-3 text-muted-foreground mr-2 group-focus-within:text-primary transition-colors" />
        <input 
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="ENTER_COMMAND (e.g. 'spawn service', 'mode diagnostic', 'kill 123')"
          className="flex-1 bg-transparent border-none outline-none text-[11px] font-code text-white placeholder:text-white/20 uppercase tracking-widest"
        />
        <div className="flex items-center gap-2 text-[8px] font-bold text-muted-foreground opacity-30 select-none">
          <span>PRESS / TO FOCUS</span>
        </div>
      </div>

      <div className="flex items-center gap-6 shrink-0">
        <div className="flex items-center gap-4 text-[9px] font-code uppercase tracking-[0.2em] text-muted-foreground">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse" />
            <span className="text-accent font-bold">READY</span>
          </div>
          <span className="border border-white/10 px-1.5 py-0.5 rounded opacity-60">ID: {Math.random().toString(36).substr(2, 6).toUpperCase()}</span>
        </div>
        <div className="flex items-center gap-1 px-3 py-1 bg-primary/10 border border-primary/20 rounded text-primary hover:bg-primary/20 transition-all cursor-pointer">
          <Terminal className="w-3 h-3" />
          <span className="text-[9px] font-bold uppercase tracking-widest">SHELL_ACCESS</span>
        </div>
      </div>
    </footer>
  );
};
