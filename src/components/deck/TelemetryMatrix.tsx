"use client"

import React, { useEffect, useState } from 'react';
import { useEngine } from '@/store/engine-store';
import { Activity } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * TELEMETRY MATRIX - STILLNESS PHASE
 * Ambient machine awareness.
 * Zero visual competition, prioritized for peripheral focus.
 */

export const TelemetryMatrix = () => {
  const { state } = useEngine();
  const processes = Object.values(state.processes || {});
  const [metrics, setMetrics] = useState({ cpu: 12, ram: 18 });

  useEffect(() => {
    const interval = setInterval(() => {
      const activeCount = processes.length;
      setMetrics({
        cpu: Math.floor(Math.random() * 2) + (activeCount * 2) + 4,
        ram: Math.floor(Math.random() * 2) + (activeCount * 4) + 8,
      });
    }, 12000);
    return () => clearInterval(interval);
  }, [processes.length]);

  const coreTemp = state.registry?.coreTemp || 38;

  return (
    <div className="bg-black/5 p-4 space-y-6 rounded-sm border border-white/[0.005]">
      <div className="flex items-center justify-between">
        <h2 className="text-tactical">Machine Signals</h2>
      </div>
      
      <div className="space-y-5">
        {[
          { label: 'Compute', value: metrics.cpu, color: 'bg-primary/10' },
          { label: 'Registry', value: metrics.ram, color: 'bg-primary/10' },
          { label: 'Thermal', value: coreTemp, color: coreTemp > 70 ? 'bg-destructive/10' : 'bg-primary/5', max: 100 },
        ].map((stat) => (
          <div key={stat.label} className="space-y-2">
            <div className="flex justify-between items-center text-[6px] font-bold uppercase tracking-[0.3em] text-white/5">
              <span>{stat.label}</span>
              <span className="font-code text-white/10">{stat.value.toFixed(0)}{stat.label === 'Thermal' ? '°' : '%'}</span>
            </div>
            <div className="h-[1px] w-full bg-white/[0.005] overflow-hidden">
              <div 
                className={cn("h-full transition-all duration-[8000ms] ease-in-out", stat.color)} 
                style={{ width: `${(stat.value / (stat.max || 100)) * 100}%` }} 
              />
            </div>
          </div>
        ))}
      </div>

      <div className="pt-4 flex items-center justify-between border-t border-white/[0.005]">
        <div className="flex items-center gap-2 text-[6px] font-bold uppercase tracking-widest text-white/5">
          <Activity className="w-1.5 h-1.5" />
          <span>Sync Stable</span>
        </div>
        <div className="flex gap-[1.5px] h-1.5 items-end opacity-[0.01]">
          {Array.from({ length: 12 }).map((_, i) => (
            <div 
              key={i} 
              className="w-[1px] bg-primary"
              style={{ height: `${30 + Math.random() * 70}%` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
