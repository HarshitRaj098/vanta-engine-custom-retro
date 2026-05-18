"use client"

import React, { useState, useEffect } from 'react';
import { useEngine } from '@/store/engine-store';
import { Clock, Cpu, Database, Shield } from 'lucide-react';
import { cn } from '@/lib/utils';

export const TopBar = () => {
  const { state } = useEngine();
  const [load, setLoad] = useState(12.4);

  useEffect(() => {
    const interval = setInterval(() => {
      setLoad(prev => Math.max(5, Math.min(95, prev + (Math.random() - 0.5) * 1.5)));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="h-8 border-b border-white/[0.03] flex items-center justify-between px-4 bg-black/95 relative z-50 shrink-0">
      <div className="flex items-center gap-12">
        <div className="flex items-center gap-3 group">
          <div className="w-2.5 h-2.5 rounded-sm border border-primary/20 flex items-center justify-center bg-primary/[0.02]">
             <div className={cn(
               "w-1 h-1 rounded-sm",
               (state.registry?.coreHealth || 100) > 80 ? "bg-primary/60" : "bg-yellow-500/40"
             )} />
          </div>
          <h1 className="text-[9px] font-bold tracking-[0.3em] uppercase text-white/20 group-hover:text-white/40 transition-colors">
            {state.registry?.machineId || 'VANTA-DECK'}
          </h1>
        </div>

        <div className="flex items-center gap-8 text-[7px] font-code uppercase tracking-widest text-muted-foreground/10">
          <div className="flex items-center gap-2">
            <Cpu className="w-2.5 h-2.5 opacity-10" />
            <span>LOAD <span className="text-white/20 ml-1">{load.toFixed(1)}%</span></span>
          </div>
          <div className="flex items-center gap-2">
            <Database className="w-2.5 h-2.5 opacity-10" />
            <span>MEM <span className="text-white/20 ml-1">{256 + Object.keys(state.processes || {}).length * 12}MB</span></span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-8">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-[7px] font-code text-muted-foreground/10">
            <Clock className="w-2.5 h-2.5" />
            <span>{Math.floor((state.registry?.uptime || 0) / 60).toString().padStart(2, '0')}:{( (state.registry?.uptime || 0) % 60).toString().padStart(2, '0')}</span>
          </div>
          
          <div className="flex items-center gap-2">
             <Shield className={cn(
               "w-2.5 h-2.5 opacity-10",
               state.registry?.signalLock ? "text-primary" : "text-destructive"
             )} />
             <span className="text-[7px] font-bold tracking-[0.2em] text-muted-foreground/5">SYSTEM_READY</span>
          </div>
        </div>
      </div>
    </header>
  );
};
