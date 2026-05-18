"use client"

import React, { useEffect, useState } from 'react';
import { useEngine } from '@/store/engine-store';
import { Activity, Cpu, Database, Gauge, Radio, Clock } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

export const TelemetryMatrix = () => {
  const { state } = useEngine();
  const processes = Object.values(state.processes);
  const [metrics, setMetrics] = useState({ cpu: 12, ram: 18, io: 2, network: 0 });

  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics({
        cpu: Math.floor(Math.random() * 10) + (processes.length * 3) + 2,
        ram: Math.floor(Math.random() * 8) + (processes.length * 5) + 8,
        io: Math.floor(Math.random() * 5) + (processes.length * 1),
        network: Math.floor(Math.random() * 100),
      });
    }, 2500);
    return () => clearInterval(interval);
  }, [processes.length]);

  return (
    <div className="flex-1 bg-black/40 border border-white/5 rounded-lg p-4 flex flex-col gap-4">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
          <Gauge className="w-3.5 h-3.5 text-accent" /> Machine Telemetry
        </h2>
        <div className="flex items-center gap-3 text-[8px] font-bold text-muted-foreground uppercase tracking-widest">
          <span className="flex items-center gap-1"><Clock className="w-2.5 h-2.5" /> UPTIME: 00:42:15</span>
          <span className="flex items-center gap-1"><Radio className="w-2.5 h-2.5" /> IO: {metrics.io}GB/s</span>
        </div>
      </div>
      
      <div className="grid grid-cols-4 gap-4 flex-1">
        {/* Core Stats */}
        {[
          { icon: Cpu, label: 'Core Load', value: metrics.cpu, color: 'text-primary' },
          { icon: Database, label: 'Memory', value: metrics.ram, color: 'text-purple-500' },
          { icon: Radio, label: 'Network', value: metrics.network, color: 'text-cyan-400' },
          { icon: Activity, label: 'IO Ops', value: metrics.io * 20, color: 'text-green-500' },
        ].map((stat, i) => (
          <div key={i} className="space-y-2 bg-white/5 p-3 rounded border border-white/5">
            <div className="flex justify-between items-center text-[9px] font-bold uppercase tracking-widest">
              <span className="text-muted-foreground flex items-center gap-1.5">
                <stat.icon className={cn("w-3 h-3", stat.color)} /> {stat.label}
              </span>
              <span className={stat.color}>{stat.value}%</span>
            </div>
            <Progress value={stat.value} className="h-[2px] bg-white/5" />
          </div>
        ))}
      </div>

      <div className="p-3 bg-black/40 rounded border border-white/5 relative overflow-hidden h-16 shrink-0">
        <div className="flex justify-between items-center text-[8px] font-bold uppercase text-muted-foreground mb-2 relative z-10">
          <span>Heat Gradient :: Node {state.activeProcessId || 'Global'}</span>
          <span className="text-accent">42.4°C</span>
        </div>
        <div className="flex gap-[1px] h-6 items-end relative z-10">
          {Array.from({ length: 72 }).map((_, i) => (
            <div 
              key={i} 
              className={cn(
                "flex-1 rounded-t-[1px] transition-all duration-1000", 
                i < 55 ? "bg-accent/20" : i < 65 ? "bg-primary/30" : "bg-destructive/40",
              )}
              style={{ height: `${15 + Math.random() * 85}%` }}
            />
          ))}
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.05)_50%,transparent)] animate-[scanline_3s_linear_infinite] pointer-events-none" />
      </div>
    </div>
  );
};
