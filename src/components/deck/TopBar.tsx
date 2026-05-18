"use client"

import React, { useState, useEffect } from 'react';
import { useEngine } from '@/store/engine-store';
import { Cpu, Database, Clock, Shield, Zap, Circle, Activity } from 'lucide-react';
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
    <header className="h-9 border-b border-white/[0.05] flex items-center justify-between px-4 bg-black/95 backdrop-blur-xl relative z-50 shrink-0">
      <div className="flex items-center gap-12">
        <div className="flex items-center gap-3">
          <div className="relative group cursor-crosshair">
            <div className="w-3.5 h-3.5 rounded-sm border border-primary/40 flex items-center justify-center bg-primary/10 transition-all group-hover:border-primary">
               <div className={cn(
                 "w-1.5 h-1.5 rounded-full animate-pulse",
                 state.registry.coreHealth > 50 ? "bg-primary" : "bg-yellow-500"
               )} />
            </div>
          </div>
          <div className="flex flex-col">
            <h1 className="text-[10px] font-bold tracking-[0.5em] uppercase leading-none text-white/90">
              {state.registry.machineId} <span className="text-primary/60 font-code font-normal">OPERATIONAL</span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-8 text-tactical">
          <div className="flex items-center gap-2.5 opacity-60 hover:opacity-100 transition-opacity">
            <Cpu className="w-3 h-3 text-primary/60" />
            <span className="text-muted-foreground/40">CPU: <span className="text-white/80 font-code tracking-tight">{load.toFixed(1)}%</span></span>
          </div>
          <div className="flex items-center gap-2.5 opacity-60 hover:opacity-100 transition-opacity">
            <Database className="w-3 h-3 text-accent/60" />
            <span className="text-muted-foreground/40">MEM: <span className="text-white/80 font-code tracking-tight">{256 + processCount * 12}MB</span></span>
          </div>
          <div className="flex items-center gap-2.5 opacity-60 hover:opacity-100 transition-opacity">
            <Zap className={cn("w-3 h-3 transition-colors", state.registry.coreTemp > 65 ? "text-destructive" : "text-primary/60")} />
            <span className={cn(state.registry.coreTemp > 65 ? "text-destructive" : "text-muted-foreground/40")}>
              TMP: <span className="text-white/80 font-code tracking-tight">{(state.registry.coreTemp || 38).toFixed(1)}°C</span>
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-6 text-tactical">
          <div className="flex items-center gap-2 text-muted-foreground/30 font-code">
            <Clock className="w-3 h-3" />
            <span>{Math.floor(state.registry.uptime / 60).toString().padStart(2, '0')}:{(state.registry.uptime % 60).toString().padStart(2, '0')}</span>
          </div>
          
          <div className="flex items-center gap-2 px-2.5 py-0.5 bg-primary/5 border border-primary/20 rounded-sm">
            <Shield className="w-3 h-3 text-primary/60" />
            <span className="text-primary text-[8px] tracking-[0.2em]">CORE_SAFE</span>
          </div>

          <div className="flex items-center gap-2 group cursor-default">
             <Circle className={cn(
               "w-2 h-2 animate-pulse",
               state.registry.signalLock ? "fill-green-500/40 text-green-500/20" : "fill-destructive/40 text-destructive/20"
             )} />
             <span className="text-muted-foreground/20 group-hover:text-muted-foreground/40 transition-colors">V_SIGNAL: {state.registry.signalLock ? 'LOCK' : 'LOST'}</span>
          </div>
        </div>
      </div>
    </header>
  );
};
