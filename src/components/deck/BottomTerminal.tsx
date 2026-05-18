"use client"

import React, { useState } from 'react';
import { useEngine } from '@/store/engine-store';
import { TerminalMatrix } from './TerminalMatrix';
import { CommandBar } from './CommandBar';
import { Terminal as TerminalIcon, Maximize2, Minimize2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export const BottomTerminal = () => {
  const [expanded, setExpanded] = useState(false);
  const { state } = useEngine();

  return (
    <div className={cn(
      "border-t border-white/5 bg-black transition-all duration-300 flex flex-col relative z-50 shrink-0",
      expanded ? "h-[50%]" : "h-48"
    )}>
      <div className="flex items-center justify-between px-4 h-8 bg-black/60 border-b border-white/5 shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <TerminalIcon className="w-3 h-3 text-primary/60" />
            <span className="text-[9px] font-bold uppercase tracking-widest text-primary/60">Terminal Bus</span>
          </div>
          <div className="h-3 w-px bg-white/5" />
          <div className="flex items-center gap-3">
            {Object.values(state.processes).slice(0, 2).map(p => (
              <span key={p.pid} className="text-[7px] font-code text-muted-foreground/30 uppercase">
                {p.name} <span className="text-green-500/30">READY</span>
              </span>
            ))}
          </div>
        </div>
        
        <button 
          onClick={() => setExpanded(!expanded)}
          className="p-1 hover:bg-white/5 rounded transition-all text-muted-foreground/40 hover:text-white"
        >
          {expanded ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
        </button>
      </div>

      <div className="flex-1 overflow-hidden bg-[#020202]">
        <TerminalMatrix className="h-full border-none rounded-none" />
      </div>

      <CommandBar />
    </div>
  );
};
