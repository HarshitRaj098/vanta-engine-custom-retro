"use client"

import React from 'react';
import { useEngine } from '@/store/engine-store';
import { Cpu, Database, Network, Clock, Shield, Settings, Crosshair } from 'lucide-react';
import { cn } from '@/lib/utils';

export const TopBar = () => {
  const { state } = useEngine();
  const processCount = Object.keys(state.processes).length;

  return (
    <header className="h-10 border-b border-white/5 flex items-center justify-between px-4 bg-black/80 backdrop-blur-sm relative z-50">
      <div className="flex items-center gap-8">
        <div className="flex items-center gap-3">
          <Crosshair className="w-4 h-4 text-primary" />
          <div className="flex flex-col">
            <h1 className="text-[11px] font-bold tracking-[0.4em] uppercase leading-none">
              Vanta<span className="text-primary">Engine</span>
            </h1>
          </div>
        </div>

        <div className="h-4 w-px bg-white/10" />

        <div className="flex items-center gap-6 text-[8px] font-code uppercase tracking-widest text-muted-foreground">
          <div className="flex items-center gap-2">
            <Cpu className="w-3 h-3 text-primary" />
            <span>Core: <span className="text-white">{(Math.random() * 20 + processCount * 5).toFixed(1)}%</span></span>
          </div>
          <div className="flex items-center gap-2">
            <Database className="w-3 h-3 text-accent" />
            <span>Mem: <span className="text-white">{(256 + processCount * 12).toFixed(0)}MB</span></span>
          </div>
          <div className="flex items-center gap-2">
            <Network className="w-3 h-3 text-green-500" />
            <span>Net: <span className="text-white">Active</span></span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-4 text-[8px] font-code uppercase tracking-widest text-muted-foreground">
          <div className="flex items-center gap-2">
            <Clock className="w-3 h-3" />
            <span>{Math.floor(state.uptime / 60).toString().padStart(2, '0')}:{(state.uptime % 60).toString().padStart(2, '0')}</span>
          </div>
          <div className="flex items-center gap-2 px-2 py-0.5 bg-primary/10 border border-primary/20 rounded-sm">
            <Shield className="w-2.5 h-2.5 text-primary" />
            <span className="text-primary font-bold">ALPHA_SEC</span>
          </div>
        </div>
        <button className="p-1.5 text-muted-foreground hover:text-white hover:bg-white/5 rounded-sm transition-all">
          <Settings className="w-3.5 h-3.5" />
        </button>
      </div>
    </header>
  );
};
