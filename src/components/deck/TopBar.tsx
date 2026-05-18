
"use client"

import React, { useState, useEffect } from 'react';
import { useEngine } from '@/store/engine-store';
import { Clock, Cpu, Shield, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * TOP STATUS BAR - STABLE RELEASE
 * Fixed geography for glancable machine signals and core telemetry.
 */

export const TopBar = () => {
  const { state } = useEngine();
  const [load, setLoad] = useState(12.4);

  useEffect(() => {
    const interval = setInterval(() => {
      setLoad(prev => Math.max(5, Math.min(95, prev + (Math.random() - 0.5) * 1)));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const coreHealth = state.registry?.coreHealth ?? 100;
  const isHealthy = coreHealth > 80;

  return (
    <header className="h-8 border-b border-white/[0.03] flex items-center justify-between px-4 bg-black relative z-50 shrink-0 select-none">
      <div className="flex items-center gap-12">
        <div className="flex items-center gap-4 group">
          <div className="flex items-center gap-2">
            <div className={cn(
              "w-1.5 h-1.5 rounded-full transition-colors duration-1000",
              isHealthy ? "bg-primary/40" : "bg-destructive/40"
            )} />
            <h1 className="text-[9px] font-bold tracking-[0.4em] uppercase text-white/20 group-hover:text-white/40 transition-colors">
              {state.registry?.machineId || 'VANTA-DECK'}
            </h1>
          </div>
          <div className="h-2 w-px bg-white/5" />
          <div className="flex items-center gap-6 text-[7px] font-code uppercase tracking-[0.2em] text-muted-foreground/20">
            <span className="flex items-center gap-2">
              LOAD <span className="text-white/30">{load.toFixed(1)}%</span>
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-12">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-[7px] font-code text-muted-foreground/20 uppercase tracking-widest">
            <Clock className="w-2.5 h-2.5 opacity-20" />
            <span>{Math.floor((state.registry?.uptime || 0) / 60).toString().padStart(2, '0')}:{( (state.registry?.uptime || 0) % 60).toString().padStart(2, '0')}</span>
          </div>
          
          <div className="flex items-center gap-2">
             <Shield className={cn(
               "w-2.5 h-2.5 opacity-20 transition-colors",
               state.registry?.signalLock ? "text-primary/40" : "text-destructive/40"
             )} />
             <span className="text-[7px] font-bold tracking-[0.3em] text-white/5">SIGNAL_LOCK</span>
          </div>

          <div className="flex items-center gap-2 px-2 py-0.5 bg-primary/[0.03] border border-primary/10 rounded-sm">
             <Zap className="w-2.5 h-2.5 text-primary/40" />
             <span className="text-[7px] font-bold tracking-widest text-primary/60">READY</span>
          </div>
        </div>
      </div>
    </header>
  );
};
