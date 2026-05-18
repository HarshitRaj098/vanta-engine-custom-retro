"use client"

import React, { useState, useEffect, useRef } from 'react';
import { useEngine } from '@/store/engine-store';
import { Cpu, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export const CommandBar = () => {
  const { state, executeCommand } = useEngine();
  const [input, setInput] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && input.trim()) {
      executeCommand(input);
      setInput('');
    }
  };

  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      // CMD/CTRL + K to focus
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
      <div className="flex items-center gap-2 shrink-0 opacity-40">
        <Cpu className="w-3 h-3 text-primary" />
        <span className="text-[8px] font-code uppercase tracking-[0.2em] font-bold">CORE_PROMPT</span>
      </div>

      <div className={cn(
        "flex-1 flex items-center bg-white/[0.01] rounded-sm px-3 h-7 border transition-all group",
        isFocused ? "border-primary/40 bg-white/[0.03]" : "border-white/5"
      )}>
        <span className={cn(
          "text-[10px] font-code mr-2 transition-colors",
          isFocused ? "text-primary" : "text-muted-foreground/20"
        )}>vanta@os:~$</span>
        <input 
          ref={inputRef}
          value={input}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="[spawn <type>, mode <mode>, preset <name>, snapshot save <name>, kill <id>]"
          className="flex-1 bg-transparent border-none outline-none text-[10px] font-code text-white/90 placeholder:text-white/10 uppercase tracking-widest"
        />
        <div className="flex items-center gap-2 ml-2 opacity-20">
          <kbd className="px-1 py-0.5 rounded bg-white/5 border border-white/10 text-[7px] text-muted-foreground font-bold font-code">^K</kbd>
        </div>
      </div>

      <div className="flex items-center gap-4 shrink-0 px-2">
        <div className="flex items-center gap-3 text-[8px] font-code uppercase tracking-widest font-bold">
           <span className="flex items-center gap-1.5 text-muted-foreground/40">
             <div className="w-1 h-1 rounded-full bg-green-500/40" />
             Active Units: <span className="text-white/60">{Object.keys(state.processes).length}</span>
           </span>
           <div className="w-px h-3 bg-white/5" />
           <span className="text-muted-foreground/40">
             Uptime: <span className="text-white/60">{Math.floor(state.registry.uptime / 60)}M</span>
           </span>
        </div>
      </div>
    </footer>
  );
};
