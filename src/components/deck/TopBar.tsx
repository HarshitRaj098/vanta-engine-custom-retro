"use client"

import React, { useState, useEffect } from 'react';
import { useEngine } from '@/store/engine-store';
import { Clock, Shield, Circle, Cpu, Database } from 'lucide-react';
import { cn } from '@/lib/utils';

export const TopBar = () => {
  const { state } = useEngine();
  const [load, setLoad] = useState(12.4);

  useEffect(() => {
    const interval = setInterval(() => {
      setLoad(prev => Math.max(5, Math.min(95, prev + (Math.random() - 0.5) * 2)));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="h-9 border-b border-white/[0.05] flex items-center justify-between px-4 bg-black/95 backdrop-blur-xl relative z-50 shrink-0">
      <div className="flex items-center gap-10">
        <div className="flex items-center gap-3">
          <div className="w-3.5 h-3.5 rounded-sm border border-primary/20 flex items-center justify-center bg-primary/5">
             <div className={cn(
               "w-1 h-1 rounded-full animate-pulse",
               state.registry.coreHealth > 50 ? "bg-primary" : "bg-yellow-500"
             )} />
          </div>
          <h1 className="text-[10px] font-bold tracking-[0.4em] uppercase text-white/70">
            {state.registry.machineId} <span className="text-primary/40 font-code font-normal ml-2">READY</span>
          </h1>
        </div>

        <div className="flex items-center gap-6 text-[8px] font-code uppercase tracking-widest text-muted-foreground/40">
          <div className="flex items-center gap-2">
            <Cpu className="w-2.5 h-2.5" />
            <span>LOAD: <span className="text-white/60">{load.toFixed(1)}%</span></span>
          </div>
          <div className="flex items-center gap-2">
            <Database className="w-2.5 h-2.5" />
            <span>MEM: <span className="text-white/60">{256 + Object.keys(state.processes).length * 12}MB</span></span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-4 text-tactical">
          <div className="flex items-center gap-2 text-muted-foreground/30 font-code">
            <Clock className="w-3 h-3" />
            <span>{Math.floor(state.registry.uptime / 60).toString().padStart(2, '0')}:{(state.registry.uptime % 60).toString().padStart(2, '0')}</span>
          </div>
          
          <div className="flex items-center gap-2 group cursor-default">
             <Circle className={cn(
               "w-1.5 h-1.5",
               state.registry.signalLock ? "fill-green-500/40 text-green-500/20" : "fill-destructive/40 text-destructive/20"
             )} />
             <span className="text-[8px] text-muted-foreground/20">SIGNAL: {state.registry.signalLock ? 'LOK' : 'LST'}</span>
          </div>
        </div>
      </div>
    </header>
  );
};
