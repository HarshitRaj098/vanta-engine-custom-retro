"use client"

import React, { useState, useEffect } from 'react';
import { useEngine } from '@/store/engine-store';
import { TerminalMatrix } from './TerminalMatrix';
import { CommandBar } from './CommandBar';
import { Terminal as TerminalIcon, Maximize2, Minimize2, AlertCircle, Server, Activity as ActivityIcon, Share2, Database, Layout } from 'lucide-react';
import { cn } from '@/lib/utils';
import { UnitType } from '@/lib/engine/types';

/**
 * BOTTOM TERMINAL
 * The primary operational center of the machine.
 */

const UNIT_ICONS: Record<UnitType, any> = {
  service: Server,
  automation: ActivityIcon,
  network: Share2,
  execution: Database,
  surface: Layout,
};

export const BottomTerminal = () => {
  const [expanded, setExpanded] = useState(false);
  const { state, setActive, setMode } = useEngine();

  // LOCK: Alt+[1-9] selection logic
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.altKey && /^[1-9]$/.test(e.key)) {
        const index = parseInt(e.key) - 1;
        const pids = Object.keys(state.processes || {});
        if (pids[index]) {
          e.preventDefault();
          setActive(pids[index]);
        }
      }
      
      if (e.key === 't' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setMode('terminal');
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [state.processes, setActive, setMode]);

  const activeProcesses = Object.values(state.processes || {});

  return (
    <div className={cn(
      "border-t border-white/[0.03] bg-black transition-all duration-500 flex flex-col relative z-50 shrink-0",
      expanded ? "h-[65%]" : "h-60"
    )}>
      <div className="flex items-center justify-between px-4 h-8 bg-black border-b border-white/[0.02] shrink-0">
        <div className="flex items-center gap-6 h-full">
          <div className="flex items-center gap-2.5 pr-6 border-r border-white/[0.03] h-full">
            <TerminalIcon className="w-3 h-3 text-primary opacity-20" />
            <span className="text-tactical opacity-40">SESSION.01</span>
          </div>
          
          <div className="flex items-center h-full overflow-hidden">
            {activeProcesses.map((p, idx) => {
              const Icon = UNIT_ICONS[p.type];
              const isActive = state.activeProcessId === p.pid;
              
              return (
                <button
                  key={p.pid}
                  onClick={() => setActive(p.pid)}
                  className={cn(
                    "px-4 h-full flex items-center gap-2 text-[8px] uppercase font-bold tracking-widest transition-all relative border-r border-white/[0.02]",
                    isActive 
                      ? "bg-white/[0.02] text-primary" 
                      : "text-muted-foreground/30 hover:bg-white/[0.01]"
                  )}
                >
                  <Icon className={cn("w-2.5 h-2.5", isActive ? "opacity-100" : "opacity-20")} />
                  <span className="truncate max-w-[80px]">{p.name}</span>
                  {p.status === 'error' && <AlertCircle className="w-2 h-2 text-destructive" />}
                  {isActive && (
                    <div className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-primary/40" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
        
        <div className="flex items-center gap-4">
           <div className="flex items-center gap-2 opacity-10">
              <span className="text-[7px] font-bold uppercase tracking-widest text-primary">SECURE_SYNC</span>
           </div>
          <button 
            onClick={() => setExpanded(!expanded)}
            className="p-1 hover:bg-white/[0.03] rounded transition-all text-muted-foreground/20 hover:text-muted-foreground/40"
          >
            {expanded ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden bg-[#020202]">
        <TerminalMatrix className="h-full" />
      </div>

      <CommandBar />
    </div>
  );
};
