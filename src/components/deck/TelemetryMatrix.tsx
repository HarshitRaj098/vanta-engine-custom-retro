
"use client"

import React, { useEffect, useState } from 'react';
import { useEngine } from '@/store/engine-store';
import { Activity } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * TELEMETRY MATRIX - CONVERGENCE PHASE
 * High-density ambient awareness.
 * Optimized for peripheral glanceability.
 */

export const TelemetryMatrix = () => {
  const { state } = useEngine();
  const processes = Object.values(state.processes || {});
  const [metrics, setMetrics] = useState({ cpu: 12, ram: 18 });

  useEffect(() => {
    const interval = setInterval(() => {
      const activeCount = processes.length;
      setMetrics({
        cpu: Math.floor(Math.random() * 4) + (activeCount * 3) + 6,
        ram: Math.floor(Math.random() * 3) + (activeCount * 6) + 12,
      });
    }, 5000);
    return () => clearInterval(interval);
  }, [processes.length]);

  const coreTemp = state.registry?.coreTemp || 38;

  return (
    <div className="bg-black/10 p-4 space-y-5 rounded-sm border border-white/[0.01]">
      <div className="flex items-center justify-between">
        <h2 className="text-tactical opacity-60">Machine Signals</h2>
      </div>
      
      <div className="space-y-4">
        {[
          { label: 'Compute', value: metrics.cpu, color: 'bg-primary/20' },
          { label: 'Registry', value: metrics.ram, color: 'bg-primary/20' },
          { label: 'Thermal', value: coreTemp, color: coreTemp > 70 ? 'bg-destructive/20' : 'bg-primary/10', max: 100 },
        ].map((stat, i) => (
          <div key={stat.label} className="space-y-2">
            <div className="flex justify-between items-center text-[7px] font-bold uppercase tracking-[0.2em] text-muted-foreground/10">
              <span>{stat.label}</span>
              <span className="font-code text-white/10">{stat.value.toFixed(1)}{stat.label === 'Thermal' ? '°C' : '%'}</span>
            </div>
            <div className="h-[1px] w-full bg-white/[0.01] overflow-hidden">
              <div 
                className={cn("h-full transition-all duration-[3000ms] ease-in-out", stat.color)} 
                style={{ width: `${(stat.value / (stat.max || 100)) * 100}%` }} 
              />
            </div>
          </div>
        ))}
      </div>

      <div className="pt-3 flex items-center justify-between border-t border-white/[0.01]">
        <div className="flex items-center gap-2 text-[6px] font-bold uppercase tracking-widest text-muted-foreground/10">
          <Activity className="w-2 h-2" />
          <span>Rhythm Locked</span>
        </div>
        <div className="flex gap-[1px] h-2 items-end opacity-[0.02]">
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
