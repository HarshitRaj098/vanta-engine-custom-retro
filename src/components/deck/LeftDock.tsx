"use client"

import React from 'react';
import { useEngine } from '@/store/engine-store';
import { Box, Cpu, Radio, Terminal, Zap, Layers, PlusSquare } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export const LeftDock = () => {
  const { state, setMode } = useEngine();
  
  const modes = [
    { id: 'build', label: 'Build', icon: Box },
    { id: 'system', label: 'System', icon: Cpu },
    { id: 'network', label: 'Network', icon: Radio },
    { id: 'terminal', label: 'Terminal', icon: Terminal },
    { id: 'diagnostic', label: 'Diagnostic', icon: Zap },
  ] as const;

  return (
    <nav className="w-14 border-r border-white/5 bg-black/40 flex flex-col items-center py-4 gap-4 relative z-40">
      <TooltipProvider delayDuration={0}>
        {modes.map((mode) => (
          <Tooltip key={mode.id}>
            <TooltipTrigger asChild>
              <button
                onClick={() => setMode(mode.id)}
                className={cn(
                  "p-3 rounded-md transition-all group relative",
                  state.currentMode === mode.id 
                    ? "bg-primary/10 text-primary shadow-[0_0_15px_rgba(26,128,255,0.1)]" 
                    : "text-muted-foreground hover:text-white hover:bg-white/5"
                )}
              >
                <mode.icon className="w-5 h-5" />
                {state.currentMode === mode.id && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[2px] h-4 bg-primary rounded-r-full" />
                )}
              </button>
            </TooltipTrigger>
            <TooltipContent side="right" className="bg-black border-white/10 text-[10px] font-bold uppercase tracking-widest">
              {mode.label} Mode
            </TooltipContent>
          </Tooltip>
        ))}

        <div className="flex-1" />

        <Tooltip>
          <TooltipTrigger asChild>
            <button className="p-3 text-muted-foreground hover:text-white hover:bg-white/5 rounded-md transition-all">
              <PlusSquare className="w-5 h-5 opacity-40" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="right" className="bg-black border-white/10 text-[10px] font-bold uppercase tracking-widest">
            Load Modules
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </nav>
  );
};
