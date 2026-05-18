"use client"

import React, { useEffect, useState } from 'react';
import { useEngine } from '@/store/engine-store';
import { Cpu, Database, Zap, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';

export const TelemetryMatrix = () => {
  const { state } = useEngine();
  const processes = Object.values(state.processes || {});
  const [metrics, setMetrics] = useState({ cpu: 12, ram: 18 });

  useEffect(() => {
    const interval = setInterval(() => {
      const activeCount = processes.length;
      setMetrics({
        cpu: Math.floor(Math.random() * 5) + (activeCount * 4) + 4,
        ram: Math.floor(Math.random() * 4) + (activeCount * 8) + 12,
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [processes.length]);

  const coreTemp = state.registry?.coreTemp || 38;

  return (
    <div className="bg-black/10 p-4 space-y-4 rounded-sm border border-white/[0.02]">
      <div className="flex items-center justify-between">
        <h2 className="text-tactical">Machine Telemetry</h2>
        <span className="text-[6px] font-code text-muted-foreground/10 uppercase tracking-tighter">LOK_SYNC_01</span>
      </div>
      
      <div className="space-y-4">
        {[
          { label: 'Compute', value: metrics.cpu, color: 'bg-primary/40' },
          { label: 'Registry', value: metrics.ram, color: 'bg-accent/40' },
          { label: 'Thermal', value: coreTemp, color: coreTemp > 70 ? 'bg-destructive/40' : 'bg-primary/20', max: 100 },
        ].map((stat, i) => (
          <div key={i} className="space-y-1.5">
            <div className="flex justify-between items-center text-[7px] font-bold uppercase tracking-widest text-muted-foreground/40">
              <span>{stat.label}</span>
              <span className="text-white/20 font-code">{stat.value.toFixed(1)}{stat.label === 'Thermal' ? '°C' : '%'}</span>
            </div>
            <div className="h-[1px] w-full bg-white/[0.02] overflow-hidden">
              <div 
                className={cn("h-full transition-all duration-1000", stat.color)} 
                style={{ width: `${(stat.value / (stat.max || 100)) * 100}%` }} 
              />
            </div>
          </div>
        ))}
      </div>

      <div className="pt-2 flex items-center justify-between border-t border-white/[0.02] mt-2">
        <div className="flex items-center gap-2 text-[6px] font-bold uppercase text-muted-foreground/20">
          <Activity className="w-2 h-2" />
          <span>Operational Rhythm</span>
        </div>
        <div className="flex gap-[1px] h-2 items-end opacity-[0.05]">
          {Array.from({ length: 16 }).map((_, i) => (
            <div 
              key={i} 
              className="w-0.5 bg-primary"
              style={{ height: `${20 + Math.random() * 80}%` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};