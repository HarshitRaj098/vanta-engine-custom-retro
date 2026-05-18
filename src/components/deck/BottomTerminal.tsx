"use client"

import React, { useState, useEffect, useRef } from 'react';
import { useEngine } from '@/store/engine-store';
import { TerminalMatrix } from './TerminalMatrix';
import { CommandBar } from './CommandBar';
import { Terminal as TerminalIcon, Maximize2, Minimize2, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';

export const BottomTerminal = () => {
  const [expanded, setExpanded] = useState(false);
  const { state } = useEngine();

  return (
    <div className={cn(
      "border-t border-white/10 bg-[#050505] transition-all duration-300 flex flex-col relative z-50",
      expanded ? "h-[60%]" : "h-48"
    )}>
      <div className="flex items-center justify-between px-4 h-8 bg-black/80 border-b border-white/5 shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <TerminalIcon className="w-3.5 h-3.5 text-primary" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-primary">Terminal Bus</span>
          </div>
          <div className="h-3 w-px bg-white/10" />
          <div className="flex items-center gap-4">
            {Object.values(state.processes).slice(0, 3).map(p => (
              <span key={p.pid} className="text-[8px] font-code text-muted-foreground/60 uppercase">
                {p.name} <span className="text-green-500 opacity-50">READY</span>
              </span>
            ))}
          </div>
        </div>
        
        <button 
          onClick={() => setExpanded(!expanded)}
          className="p-1 hover:bg-white/5 rounded transition-all text-muted-foreground"
        >
          {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
        </button>
      </div>

      <div className="flex-1 overflow-hidden">
        <TerminalMatrix className="h-full border-none rounded-none" />
      </div>

      <CommandBar />
    </div>
  );
};
