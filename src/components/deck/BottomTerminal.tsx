
"use client"

import React, { useState, useEffect } from 'react';
import { useEngine } from '@/store/engine-store';
import { TerminalMatrix } from './TerminalMatrix';
import { CommandBar } from './CommandBar';
import { Terminal as TerminalIcon, Maximize2, Minimize2, Activity, ShieldCheck, AlertCircle, Server, Activity as ActivityIcon, Share2, Database, Layout } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SubsystemType } from '@/lib/engine/types';

const UNIT_ICONS: Record<SubsystemType, any> = {
  service: Server,
  automation: ActivityIcon,
  network: Share2,
  execution: Database,
  surface: Layout,
};

export const BottomTerminal = () => {
  const [expanded, setExpanded] = useState(false);
  const { state, setActive, setMode } = useEngine();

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
      "border-t border-white/[0.08] bg-black transition-all duration-500 flex flex-col relative z-50 shrink-0",
      expanded ? "h-[65%]" : "h-64"
    )}>
      <div className="flex items-center justify-between px-4 h-9 bg-black/80 border-b border-white/[0.05] shrink-0">
        <div className="flex items-center gap-6 h-full">
          <div className="flex items-center gap-2.5 pr-6 border-r border-white/[0.05] h-full">
            <TerminalIcon className="w-3.5 h-3.5 text-primary opacity-40" />
            <span className="text-tactical text-primary/40">PTY_SESSION_01</span>
          </div>
          
          <div className="flex items-center gap-0.5 h-full overflow-hidden">
            {activeProcesses.map((p, idx) => {
              const Icon = UNIT_ICONS[p.type];
              const isActive = state.activeProcessId === p.pid;
              
              return (
                <button
                  key={p.pid}
                  onClick={() => setActive(p.pid)}
                  className={cn(
                    "px-4 h-full flex items-center gap-2.5 text-tactical transition-all relative group border-r border-white/[0.03]",
                    isActive 
                      ? "bg-primary/[0.08] text-primary" 
                      : "text-muted-foreground/30 hover:bg-white/[0.02] hover:text-white/40"
                  )}
                >
                  <span className="text-[7px] opacity-20 font-code mr-1">0{idx + 1}</span>
                  <Icon className={cn("w-3 h-3", isActive ? "opacity-100" : "opacity-30")} />
                  <span className="truncate max-w-[80px]">{p.name}</span>
                  {p.status === 'error' && <AlertCircle className="w-2.5 h-2.5 text-destructive animate-pulse" />}
                  {isActive && (
                    <div className="absolute bottom-0 left-0 right-0 h-px bg-primary animate-pulse" />
                  )}
                </button>
              );
            })}
            {activeProcesses.length === 0 && (
              <span className="text-tactical opacity-20 flex items-center gap-2 px-4">
                <Activity className="w-3 h-3" />
                Awaiting Unit Mount
              </span>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-4">
           <div className="flex items-center gap-2 px-2.5 py-1 bg-white/[0.02] rounded-sm border border-white/[0.05] opacity-40">
              <ShieldCheck className="w-3 h-3 text-primary" />
              <span className="text-[9px] font-bold uppercase tracking-widest text-primary/80">LOK_LINK</span>
           </div>
          <button 
            onClick={() => setExpanded(!expanded)}
            className="p-1.5 hover:bg-white/[0.05] rounded transition-all text-muted-foreground/30 hover:text-white/60"
          >
            {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden bg-[#020202] relative">
        <div className="absolute top-0 left-0 w-full h-[0.5px] bg-primary/10 z-10" />
        <TerminalMatrix className="h-full border-none rounded-none" />
      </div>

      <CommandBar />
    </div>
  );
};
