"use client"

import React, { useState, useEffect } from 'react';
import { useEngine } from '@/store/engine-store';
import { TerminalMatrix } from './TerminalMatrix';
import { CommandBar } from './CommandBar';
import { Terminal as TerminalIcon, Maximize2, Minimize2, Cpu, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';

export const BottomTerminal = () => {
  const [expanded, setExpanded] = useState(false);
  const { state, setActive, setMode } = useEngine();

  // Keyboard shortcut to toggle expansion
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 't' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setMode('terminal');
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [setMode]);

  return (
    <div className={cn(
      "border-t border-white/5 bg-black transition-all duration-300 flex flex-col relative z-50 shrink-0",
      expanded ? "h-[60%]" : "h-48"
    )}>
      <div className="flex items-center justify-between px-4 h-8 bg-black/60 border-b border-white/5 shrink-0">
        <div className="flex items-center gap-4 h-full">
          <div className="flex items-center gap-2 pr-4 border-r border-white/5">
            <TerminalIcon className="w-3 h-3 text-primary/60" />
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-primary/60">PTY_BUS</span>
          </div>
          
          <div className="flex items-center gap-1 h-full overflow-hidden">
            {Object.values(state.processes).map(p => (
              <button
                key={p.pid}
                onClick={() => setActive(p.pid)}
                className={cn(
                  "px-3 h-full flex items-center gap-2 text-[8px] font-bold uppercase tracking-widest transition-all border-r border-white/5",
                  state.activeProcessId === p.pid 
                    ? "bg-primary/10 text-primary border-b border-b-primary" 
                    : "text-muted-foreground/30 hover:bg-white/5 hover:text-white/50"
                )}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>
        
        <div className="flex items-center gap-3">
           <div className="flex items-center gap-2 px-2 py-0.5 bg-white/5 rounded-sm border border-white/5 opacity-40">
              <Activity className="w-2.5 h-2.5 text-accent" />
              <span className="text-[7px] font-code uppercase font-bold">Streaming_Live</span>
           </div>
          <button 
            onClick={() => setExpanded(!expanded)}
            className="p-1 hover:bg-white/5 rounded transition-all text-muted-foreground/40 hover:text-white"
          >
            {expanded ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden bg-[#010101]">
        <TerminalMatrix className="h-full border-none rounded-none" />
      </div>

      <CommandBar />
    </div>
  );
};