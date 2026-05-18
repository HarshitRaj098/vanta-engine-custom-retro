"use client"

import React, { useState, useEffect } from 'react';
import { useEngine } from '@/store/engine-store';
import { Clock, Shield, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * TOP STATUS BAR - STILLNESS PHASE
 * Ambient machine signals with zero visual restlessness.
 */

export const TopBar = () => {
  const { state } = useEngine();
  const [load, setLoad] = useState(12.4);

  useEffect(() => {
    const interval = setInterval(() => {
      setLoad(prev => Math.max(5, Math.min(95, prev + (Math.random() - 0.5) * 0.5)));
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const coreHealth = state.registry?.coreHealth ?? 100;
  const isHealthy = coreHealth > 80;

  return (
    <header className="h-8 border-b border-white/[0.01] flex items-center justify-between px-4 bg-black relative z-50 shrink-0 select-none">
      <div className="flex items-center gap-10">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className={cn(
              "w-1 h-1 rounded-full transition-colors duration-2000",
              isHealthy ? "bg-primary/20" : "bg-destructive/20"
            )} />
            <h1 className="text-[8px] font-bold tracking-[0.5em] uppercase text-white/10">
              {state.registry?.machineId || 'VANTA-DECK'}
            </h1>
          </div>
          <div className="h-1.5 w-px bg-white/[0.02]" />
          <div className="flex items-center gap-6 text-[7px] font-code uppercase tracking-[0.3em] text-white/5">
            <span>LOAD <span className="text-white/20">{load.toFixed(1)}%</span></span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-10">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-[7px] font-code text-white/5 uppercase tracking-widest">
            <Clock className="w-2 h-2 opacity-10" />
            <span>{Math.floor((state.registry?.uptime || 0) / 60).toString().padStart(2, '0')}:{( (state.registry?.uptime || 0) % 60).toString().padStart(2, '0')}</span>
          </div>
          
          <div className="flex items-center gap-2">
             <Shield className={cn(
               "w-2 h-2 transition-colors",
               state.registry?.signalLock ? "text-primary/10" : "text-destructive/10"
             )} />
             <span className="text-[6px] font-bold tracking-[0.4em] text-white/5 uppercase">Signal Lock</span>
          </div>

          <div className="flex items-center gap-2 px-2 py-0.5 bg-primary/[0.01] border border-primary/5 rounded-sm">
             <Zap className="w-2 h-2 text-primary/20" />
             <span className="text-[6px] font-bold tracking-widest text-primary/30 uppercase">Ready</span>
          </div>
        </div>
      </div>
    </header>
  );
};
