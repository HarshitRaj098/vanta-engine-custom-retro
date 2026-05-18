"use client"

import React from 'react';
import { useEngine } from '@/store/engine-store';
import { Zap, Terminal, Code, Cpu, Shield, Binary } from 'lucide-react';

export const CommandBar = () => {
  const { state } = useEngine();
  
  return (
    <footer className="h-10 border-t border-white/5 bg-black/80 flex items-center justify-between px-6 text-[9px] font-code uppercase tracking-[0.2em] text-muted-foreground relative z-50">
      <div className="flex items-center gap-8">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 group cursor-pointer">
            <Binary className="w-3.5 h-3.5 text-primary opacity-50 group-hover:opacity-100" />
            <span className="text-primary font-bold">EVENT_BUS</span>
          </div>
          <div className="h-3 w-px bg-white/10" />
          <span className="animate-pulse flex items-center gap-2">
            <span className="w-1 h-1 bg-white/40 rounded-full" />
            Awaiting incoming telemetry...
          </span>
        </div>
        
        <div className="flex items-center gap-6 opacity-60">
          <span className="flex items-center gap-2"><Cpu className="w-3 h-3" /> NODE: v22.1.0</span>
          <span className="flex items-center gap-2"><Shield className="w-3 h-3" /> SEC_LAYER: ENABLED</span>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse" />
            <span className="text-accent font-bold">COPROCESSOR_ONLINE</span>
          </div>
          <span className="text-[8px] font-bold border border-white/10 px-1.5 py-0.5 rounded">SESSION_ID: {Math.random().toString(36).substr(2, 6).toUpperCase()}</span>
        </div>
        <div className="flex items-center gap-1 px-3 py-1 bg-primary/10 border border-primary/20 rounded text-primary group cursor-pointer hover:bg-primary/20 transition-all">
          <Terminal className="w-3 h-3" />
          <span className="font-bold">SHELL_ACCESS</span>
        </div>
      </div>
    </footer>
  );
};
