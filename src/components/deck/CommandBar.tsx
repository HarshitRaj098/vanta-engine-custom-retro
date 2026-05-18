
"use client"

import React, { useState, useEffect, useRef } from 'react';
import { useEngine } from '@/store/engine-store';
import { Cpu, Terminal as TerminalIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * COMMAND BAR - AGENCY PHASE
 * The direct protocol interface.
 * Restoring the direct line between human intent and machine execution.
 */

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
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || e.key === '/') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, []);

  return (
    <footer className="h-8 border-t border-white/[0.03] bg-black flex items-center gap-4 px-4 relative z-50 shrink-0">
      <div className="flex items-center gap-2 shrink-0 opacity-20">
        <TerminalIcon className="w-2.5 h-2.5 text-primary" />
        <span className="text-[7px] font-code uppercase tracking-widest font-bold">Protocol Interface</span>
      </div>

      <div className={cn(
        "flex-1 flex items-center px-3 h-5 border transition-all",
        isFocused ? "border-primary/20 bg-white/[0.01]" : "border-white/[0.02]"
      )}>
        <span className={cn(
          "text-[9px] font-code mr-2 transition-colors",
          isFocused ? "text-primary/40" : "text-muted-foreground/10"
        )}>vanta@kernel:~$</span>
        <input 
          ref={inputRef}
          value={input}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="[SPAWN, MODE, PRESET, SNAPSHOT, KILL]"
          className="flex-1 bg-transparent border-none outline-none text-[9px] font-code text-white/60 placeholder:text-white/5 uppercase tracking-[0.2em]"
        />
      </div>

      <div className="flex items-center gap-6 shrink-0 opacity-20">
        <div className="flex items-center gap-3 text-[7px] font-code uppercase tracking-widest font-bold">
           <span>UNITS: {Object.keys(state.processes).length}</span>
           <div className="w-px h-2 bg-white/10" />
           <span>KERNEL: {state.registry.os}</span>
        </div>
      </div>
    </footer>
  );
};
