"use client"

import React from 'react';
import { useEngine } from '@/store/engine-store';
import { Box, Cpu, Radio, Terminal, Zap, Monitor } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export const LeftDock = () => {
  const { state, setMode } = useEngine();
  
  const modes = [
    { id: 'build', label: 'Build', icon: Monitor },
    { id: 'system', label: 'System', icon: Cpu },
    { id: 'network', label: 'Network', icon: Radio },
    { id: 'terminal', label: 'Terminal', icon: Terminal },
    { id: 'diagnostic', label: 'Diagnostic', icon: Zap },
  ] as const;

  return (
    <nav className="w-12 border-r border-white/5 bg-black flex flex-col items-center py-4 gap-4 relative z-40 shrink-0">
      <TooltipProvider delayDuration={0}>
        {modes.map((mode) => (
          <Tooltip key={mode.id}>
            <TooltipTrigger asChild>
              <button
                onClick={() => setMode(mode.id)}
                className={cn(
                  "p-2.5 rounded transition-all group relative",
                  state.currentMode === mode.id 
                    ? "bg-primary/5 text-primary" 
                    : "text-muted-foreground/40 hover:text-white hover:bg-white/5"
                )}
              >
                <mode.icon className="w-4 h-4" />
                {state.currentMode === mode.id && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[1px] h-3 bg-primary" />
                )}
              </button>
            </TooltipTrigger>
            <TooltipContent side="right" className="bg-black border-white/10 text-[8px] font-bold uppercase tracking-widest px-2 py-1">
              {mode.label} Mode
            </TooltipContent>
          </Tooltip>
        ))}
      </TooltipProvider>
    </nav>
  );
};
