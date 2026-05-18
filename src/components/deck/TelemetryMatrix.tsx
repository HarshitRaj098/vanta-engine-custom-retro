"use client"

import React, { useEffect, useState } from 'react';
import { useEngine } from '@/store/engine-store';
import { Activity, Cpu, Database, Gauge, Radio, Clock, Shield } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

export const TelemetryMatrix = () => {
  const { state } = useEngine();
  const processes = Object.values(state.processes);
  const [metrics, setMetrics] = useState({ cpu: 12, ram: 18, io: 2, network: 0 });

  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics({
        cpu: Math.floor(Math.random() * 5) + (processes.length * 8) + 4,
        ram: Math.floor(Math.random() * 4) + (processes.length * 12) + 12,
        io: Math.floor(Math.random() * 3) + (processes.length * 2),
        network: Math.floor(Math.random() * 100),
      });
    }, 2000);
    return () => clearInterval(interval);
  }, [processes.length]);

  return (
    <div className="bg-black/40 border border-white/5 rounded-lg p-4 flex flex-col gap-4 relative overflow-hidden">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
          <Gauge className="w-3.5 h-3.5 text-primary" /> System Telemetry
        </h2>
        <div className="flex items-center gap-4 text-[8px] font-bold text-muted-foreground uppercase tracking-widest">
          <span className="flex items-center gap-1.5 px-2 py-0.5 bg-primary/5 border border-primary/10 rounded-sm">
            <Shield className="w-2.5 h-2.5 text-primary" /> CORE_DAEMON: OK
          </span>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        {[
          { icon: Cpu, label: 'Core Load', value: metrics.cpu, color: 'text-primary' },
          { icon: Database, label: 'Memory Bus', value: metrics.ram, color: 'text-accent' },
        ].map((stat, i) => (
          <div key={i} className="space-y-2 bg-white/[0.02] p-3 rounded border border-white/5">
            <div className="flex justify-between items-center text-[9px] font-bold uppercase tracking-widest">
              <span className="text-muted-foreground flex items-center gap-1.5">
                <stat.icon className={cn("w-3 h-3", stat.color)} /> {stat.label}
              </span>
              <span className={stat.color}>{stat.value.toFixed(1)}%</span>
            </div>
            <Progress value={stat.value} className="h-[2px] bg-white/5" />
          </div>
        ))}
      </div>

      <div className="p-3 bg-black/40 rounded border border-white/5 relative overflow-hidden h-12 shrink-0">
        <div className="flex justify-between items-center text-[8px] font-bold uppercase text-muted-foreground mb-1 relative z-10">
          <span>Thermal Gradient</span>
          <span className={cn("font-code", state.coreTemp > 60 ? "text-destructive" : "text-primary")}>{state.coreTemp.toFixed(1)}°C</span>
        </div>
        <div className="flex gap-[1px] h-4 items-end relative z-10">
          {Array.from({ length: 40 }).map((_, i) => (
            <div 
              key={i} 
              className={cn(
                "flex-1 rounded-t-[1px]", 
                i < 30 ? "bg-primary/20" : "bg-accent/30",
              )}
              style={{ height: `${20 + Math.random() * 80}%` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
