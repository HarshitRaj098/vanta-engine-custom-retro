
"use client"

import React, { useState, useEffect } from 'react';
import { useEngine } from '@/store/engine-store';
import { Cpu, Database, Network, Clock, Shield, Target, Activity, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

export const TopBar = () => {
  const { state } = useEngine();
  const processCount = Object.keys(state.processes).length;
  const [load, setLoad] = useState(12.4);

  useEffect(() => {
    const interval = setInterval(() => {
      setLoad(prev => Math.max(5, Math.min(95, prev + (Math.random() - 0.5) * 2)));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="h-10 border-b border-white/5 flex items-center justify-between px-4 bg-black/80 backdrop-blur-sm relative z-50 shrink-0">
      <div className="flex items-center gap-8">
        <div className="flex items-center gap-3">
          <Target className="w-3.5 h-3.5 text-primary" />
          <div className="flex flex-col">
            <h1 className="text-[10px] font-bold tracking-[0.3em] uppercase leading-none">
              {state.registry.machineId} <span className="text-primary">ENGINE</span>
              <span className="ml-3 text-muted-foreground/40 font-code font-normal text-[8px] tracking-widest">{state.registry.activePreset}</span>
            </h1>
          </div>
        </div>

        <div className="h-3 w-px bg-white/10" />

        <div className="flex items-center gap-6 text-[8px] font-code uppercase tracking-widest">
          <div className="flex items-center gap-2 group">
            <Cpu className="w-2.5 h-2.5 text-primary/60 group-hover:text-primary transition-colors" />
            <span className="text-muted-foreground">Load: <span className="text-white font-bold">{load.toFixed(1)}%</span></span>
          </div>
          <div className="flex items-center gap-2 group">
            <Database className="w-2.5 h-2.5 text-accent/60 group-hover:text-accent transition-colors" />
            <span className="text-muted-foreground">Mem: <span className="text-white font-bold">{(256 + processCount * 12).toFixed(0)}MB</span></span>
          </div>
          <div className="flex items-center gap-2 group">
            <Zap className="w-2.5 h-2.5 text-accent/60 group-hover:text-accent transition-colors" />
            <span className={cn("font-code", state.registry.coreTemp > 65 ? "text-destructive" : "text-muted-foreground")}>
              {state.registry.coreTemp.toFixed(1)}°C
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-4 text-[8px] font-code uppercase tracking-widest">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="w-2.5 h-2.5" />
            <span>{Math.floor(state.registry.uptime / 60).toString().padStart(2, '0')}:{(state.registry.uptime % 60).toString().padStart(2, '0')}</span>
          </div>
          <div className="flex items-center gap-2 px-2 py-0.5 bg-primary/5 border border-primary/20 rounded-sm">
            <Shield className="w-2.5 h-2.5 text-primary/60" />
            <span className="text-primary font-bold">CORE_SEC</span>
          </div>
        </div>
      </div>
    </header>
  );
};
