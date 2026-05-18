"use client"

import React, { useState, useEffect } from 'react';
import { useEngine } from '@/store/engine-store';
import { TerminalMatrix } from './TerminalMatrix';
import { CommandBar } from './CommandBar';
import { Terminal as TerminalIcon, Maximize2, Minimize2, AlertCircle, Server, Activity as ActivityIcon, Share2, Database, Layout, Cpu } from 'lucide-react';
import { cn } from '@/lib/utils';
import { UnitType } from '@/lib/engine/types';

/**
 * BOTTOM TERMINAL - STILLNESS PHASE
 * Consolidated session management.
 */

const UNIT_ICONS: Record<UnitType, any> = {
  service: Server,
  automation: ActivityIcon,
  network: Share2,
  execution: Database,
  surface: Layout,
  'pi-node': Cpu,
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
      "border-t border-white/[0.005] bg-black transition-all duration-700 flex flex-col relative z-50 shrink-0",
      expanded ? "h-[60%]" : "h-60"
    )}>
      <div className="flex items-center justify-between px-4 h-8 bg-black border-b border-white/[0.005] shrink-0">
        <div className="flex items-center gap-8 h-full">
          <div className="flex items-center gap-3 pr-8 border-r border-white/[0.01] h-full opacity-10">
            <TerminalIcon className="w-2.5 h-2.5 text-primary" />
            <span className="text-tactical tracking-[0.5em]">Session.01</span>
          </div>
          
          <div className="flex items-center h-full">
            {activeProcesses.map((p) => {
              const Icon = UNIT_ICONS[p.type];
              const isActive = state.activeProcessId === p.pid;
              
              return (
                <button
                  key={p.pid}
                  onClick={() => setActive(p.pid)}
                  className={cn(
                    "px-5 h-full flex items-center gap-3 text-[7px] uppercase font-bold tracking-[0.2em] transition-all relative border-r border-white/[0.005]",
                    isActive 
                      ? "bg-white/[0.01] text-primary/60" 
                      : "text-white/5 hover:bg-white/[0.005]"
                  )}
                >
                  <Icon className={cn("w-2 h-2", isActive ? "opacity-40" : "opacity-5")} />
                  <span className="truncate max-w-[90px]">{p.name}</span>
                  {p.status === 'error' && <AlertCircle className="w-1.5 h-1.5 text-destructive/40" />}
                  {isActive && (
                    <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-primary/20" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setExpanded(!expanded)}
            className="p-1 hover:bg-white/[0.01] rounded transition-all text-white/5 hover:text-white/10"
          >
            {expanded ? <Minimize2 className="w-2.5 h-2.5" /> : <Maximize2 className="w-2.5 h-2.5" />}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        <TerminalMatrix className="h-full" />
      </div>

      <CommandBar />
    </div>
  );
};
