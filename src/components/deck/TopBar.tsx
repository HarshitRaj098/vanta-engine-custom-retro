"use client"

import React, { useState, useEffect } from 'react';
import { useEngine } from '@/store/engine-store';
import { Cpu, Database, Network, Clock, Shield, Target, Activity, Zap, Activity as Heartbeat } from 'lucide-react';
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
    <header className="h-10 border-b border-white/5 flex items-center justify-between px-4 bg-black/90 backdrop-blur-md relative z-50 shrink-0">
      <div className="flex items-center gap-10">
        <div className="flex items-center gap-3">
          <div className="w-4 h-4 rounded-sm border border-primary/40 flex items-center justify-center bg-primary/5">
             <div className="w-1.5 h-1.5 bg-primary animate-pulse" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-[10px] font-bold tracking-[0.4em] uppercase leading-none text-white/90">
              {state.registry.machineId} <span className="text-primary/60 font-code font-normal">:: ENGINE_CORE</span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-8 text-[8px] font-code uppercase tracking-widest font-bold">
          <div className="flex items-center gap-2 group cursor-default">
            <Cpu className="w-3 h-3 text-primary/40 group-hover:text-primary transition-colors" />
            <span className="text-muted-foreground/40">CPU: <span className="text-white/80">{load.toFixed(1)}%</span></span>
          </div>
          <div className="flex items-center gap-2 group cursor-default">
            <Database className="w-3 h-3 text-accent/40 group-hover:text-accent transition-colors" />
            <span className="text-muted-foreground/40">MEM: <span className="text-white/80">{256 + processCount * 12}MB</span></span>
          </div>
          <div className="flex items-center gap-2 group cursor-default">
            <Zap className={cn("w-3 h-3 transition-colors", state.registry.coreTemp > 65 ? "text-destructive" : "text-primary/40")} />
            <span className={cn("font-code", state.registry.coreTemp > 65 ? "text-destructive" : "text-muted-foreground/40")}>
              TEMP: <span className="text-white/80">{state.registry.coreTemp.toFixed(1)}°C</span>
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-5 text-[8px] font-code uppercase tracking-widest font-bold">
          <div className="flex items-center gap-2 text-muted-foreground/40">
            <Clock className="w-3 h-3" />
            <span>{Math.floor(state.registry.uptime / 60).toString().padStart(2, '0')}:{(state.registry.uptime % 60).toString().padStart(2, '0')}</span>
          </div>
          <div className="flex items-center gap-2 px-2 py-0.5 bg-primary/5 border border-primary/20 rounded-sm">
            <Shield className="w-3 h-3 text-primary/60" />
            <span className="text-primary tracking-tighter">CORE_SEC_LOCK</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground/20">
             <Heartbeat className="w-3 h-3 animate-[pulse_1.5s_infinite]" />
             <span>SYNC_OK</span>
          </div>
        </div>
      </div>
    </header>
  );
};