"use client"

import React, { useEffect, useState } from 'react';
import { useEngine } from '@/store/engine-store';
import { Cpu, Database, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

export const TelemetryMatrix = () => {
  const { state } = useEngine();
  const processes = Object.values(state.processes);
  const [metrics, setMetrics] = useState({ cpu: 12, ram: 18, temp: 38 });

  useEffect(() => {
    const interval = setInterval(() => {
      const activeCount = processes.length;
      setMetrics({
        cpu: Math.floor(Math.random() * 5) + (activeCount * 6) + 4,
        ram: Math.floor(Math.random() * 4) + (activeCount * 10) + 12,
        temp: state.registry?.coreTemp || 38,
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [processes.length, state.registry?.coreTemp]);

  return (
    <div className="bg-black/20 p-4 space-y-4 rounded border border-white/5">
      <div className="flex items-center justify-between opacity-40">
        <h2 className="text-[9px] font-bold uppercase tracking-[0.2em] flex items-center gap-2">
          Machine Telemetry
        </h2>
        <span className="text-[7px] font-code">SYNC_OK</span>
      </div>
      
      <div className="space-y-4">
        {[
          { icon: Cpu, label: 'Compute', value: metrics.cpu, color: 'bg-primary/60' },
          { icon: Database, label: 'Matrix', value: metrics.ram, color: 'bg-accent/60' },
          { icon: Zap, label: 'Thermal', value: metrics.temp, color: 'bg-yellow-500/60', max: 100 },
        ].map((stat, i) => (
          <div key={i} className="space-y-1.5">
            <div className="flex justify-between items-center text-[8px] font-bold uppercase tracking-widest text-muted-foreground/60">
              <span className="flex items-center gap-2">
                <stat.icon className="w-2.5 h-2.5" /> {stat.label}
              </span>
              <span className="text-white/40 font-code">{stat.value.toFixed(1)}{stat.label === 'Thermal' ? '°C' : '%'}</span>
            </div>
            <div className="h-0.5 w-full bg-white/5 overflow-hidden">
              <div 
                className={cn("h-full transition-all duration-1000", stat.color)} 
                style={{ width: `${(stat.value / (stat.max || 100)) * 100}%` }} 
              />
            </div>
          </div>
        ))}
      </div>

      <div className="pt-4 flex gap-[1px] h-8 items-end opacity-10">
        {Array.from({ length: 48 }).map((_, i) => (
          <div 
            key={i} 
            className="flex-1 bg-primary"
            style={{ height: `${10 + Math.random() * 90}%` }}
          />
        ))}
      </div>
    </div>
  );
};
