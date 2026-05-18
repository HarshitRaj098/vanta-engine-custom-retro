"use client"

import React, { useEffect, useState } from 'react';
import { useEngine } from '@/store/engine-store';
import { Cpu, Database, Gauge, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

export const TelemetryMatrix = () => {
  const { state } = useEngine();
  const processes = Object.values(state.processes);
  const [metrics, setMetrics] = useState({ cpu: 12, ram: 18, temp: 38 });

  useEffect(() => {
    const interval = setInterval(() => {
      const activeCount = processes.length;
      setMetrics({
        cpu: Math.floor(Math.random() * 5) + (activeCount * 8) + 4,
        ram: Math.floor(Math.random() * 4) + (activeCount * 12) + 12,
        temp: state.registry?.coreTemp || 38,
      });
    }, 2000);
    return () => clearInterval(interval);
  }, [processes.length, state.registry?.coreTemp]);

  const cpuVal = metrics.cpu || 0;
  const ramVal = metrics.ram || 0;
  const tempVal = metrics.temp || 0;

  return (
    <div className="bg-black/40 border border-white/5 rounded-lg p-4 flex flex-col gap-4 relative overflow-hidden">
      <div className="flex items-center justify-between">
        <h2 className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
          <Gauge className="w-3.5 h-3.5 text-primary" /> Core Metrics
        </h2>
        <div className="px-1.5 py-0.5 rounded-sm border border-white/5 bg-white/5 text-[7px] font-bold text-muted-foreground/60 tracking-widest uppercase">
          Signal_Lock: OK
        </div>
      </div>
      
      <div className="grid grid-cols-1 gap-4">
        {[
          { icon: Cpu, label: 'Compute Engine', value: cpuVal, color: 'bg-primary' },
          { icon: Database, label: 'Memory Matrix', value: ramVal, color: 'bg-accent' },
        ].map((stat, i) => (
          <div key={i} className="space-y-1.5">
            <div className="flex justify-between items-center text-[8px] font-bold uppercase tracking-widest">
              <span className="text-muted-foreground/80 flex items-center gap-2">
                <stat.icon className="w-3 h-3 text-white/20" /> {stat.label}
              </span>
              <span className="text-white/60 font-code">{stat.value.toFixed(1)}%</span>
            </div>
            <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
              <div 
                className={cn("h-full transition-all duration-1000", stat.color)} 
                style={{ width: `${stat.value}%` }} 
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-2 pt-4 border-t border-white/5 space-y-3">
         <div className="flex justify-between items-center text-[8px] font-bold uppercase tracking-widest text-muted-foreground/60">
            <span className="flex items-center gap-2"><Zap className="w-2.5 h-2.5" /> Thermal Gradient</span>
            <span className={cn("font-code", tempVal > 60 ? "text-destructive" : "text-primary")}>{tempVal.toFixed(1)}°C</span>
         </div>
         <div className="flex gap-[2px] h-6 items-end px-1">
            {Array.from({ length: 32 }).map((_, i) => (
              <div 
                key={i} 
                className={cn(
                  "flex-1 rounded-t-[1px] transition-all duration-500", 
                  i < 24 ? "bg-primary/10" : "bg-accent/20",
                )}
                style={{ height: `${20 + Math.random() * 80}%` }}
              />
            ))}
          </div>
      </div>
    </div>
  );
};
