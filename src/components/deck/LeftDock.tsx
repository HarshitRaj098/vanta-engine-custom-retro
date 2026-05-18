"use client"

import React, { useEffect } from 'react';
import { useEngine } from '@/store/engine-store';
import { Cpu, Radio, Terminal, Zap, Layout, Monitor } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { OperationalMode } from '@/lib/engine/types';

export const LeftDock = () => {
  const { state, setMode } = useEngine();
  
  // LOCK: Permanent Operational Modes
  const modes: Array<{ id: OperationalMode; label: string; icon: any; shortcut: string }> = [
    { id: 'build', label: 'Build', icon: Layout, shortcut: 'B' },
    { id: 'surface', label: 'Surface', icon: Monitor, shortcut: 'F' },
    { id: 'system', label: 'System', icon: Cpu, shortcut: 'S' },
    { id: 'network', label: 'Network', icon: Radio, shortcut: 'N' },
    { id: 'terminal', label: 'Terminal', icon: Terminal, shortcut: 'T' },
    { id: 'diagnostics', label: 'Diagnostics', icon: Zap, shortcut: 'D' },
  ];

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey) {
        const mode = modes.find(m => m.shortcut.toLowerCase() === e.key);
        if (mode) {
          e.preventDefault();
          setMode(mode.id);
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [setMode]);

  return (
    <nav className="w-12 border-r border-white/5 bg-black flex flex-col items-center py-6 gap-4 relative z-40 shrink-0">
      <TooltipProvider delayDuration={0}>
        {modes.map((mode) => (
          <Tooltip key={mode.id}>
            <TooltipTrigger asChild>
              <button
                onClick={() => setMode(mode.id)}
                className={cn(
                  "p-2.5 rounded transition-all group relative",
                  state.currentMode === mode.id 
                    ? "bg-primary/10 text-primary" 
                    : "text-muted-foreground/20 hover:text-white hover:bg-white/5"
                )}
              >
                <mode.icon className="w-4 h-4" />
                {state.currentMode === mode.id && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[1.5px] h-3 bg-primary" />
                )}
              </button>
            </TooltipTrigger>
            <TooltipContent side="right" className="bg-black border-white/10 text-[8px] font-bold uppercase tracking-[0.2em] px-3 py-1.5">
              {mode.label} <span className="ml-2 text-primary opacity-60">^{mode.shortcut}</span>
            </TooltipContent>
          </Tooltip>
        ))}
      </TooltipProvider>
    </nav>
  );
};
