"use client"

import React, { useEffect, useState } from 'react';
import { useEngine } from '@/store/engine-store';
import { Card } from '@/components/ui/card';
import { Activity, Cpu, Database, Gauge } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

export const TelemetryMatrix = () => {
  const { state } = useEngine();
  const processes = Object.values(state.processes);
  const [metrics, setMetrics] = useState({ cpu: 0, ram: 0, io: 0 });

  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics({
        cpu: Math.floor(Math.random() * 20) + (processes.length * 4),
        ram: Math.floor(Math.random() * 15) + (processes.length * 6),
        io: Math.floor(Math.random() * 10) + (processes.length * 2),
      });
    }, 2000);
    return () => clearInterval(interval);
  }, [processes.length]);

  return (
    <div className="w-[300px] flex flex-col gap-2">
      <div className="p-3 bg-black/40 border border-white/5 rounded-lg flex-1">
        <h2 className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground mb-4 flex items-center gap-2">
          <Gauge className="w-3 h-3 text-accent" /> Machine Telemetry
        </h2>
        
        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-[9px] font-bold uppercase tracking-widest">
              <span className="text-muted-foreground flex items-center gap-1.5">
                <Cpu className="w-3 h-3 text-primary" /> Core Load
              </span>
              <span className="text-primary">{metrics.cpu}%</span>
            </div>
            <Progress value={metrics.cpu} className="h-1 bg-white/5" />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-[9px] font-bold uppercase tracking-widest">
              <span className="text-muted-foreground flex items-center gap-1.5">
                <Database className="w-3 h-3 text-purple-500" /> RAM Registry
              </span>
              <span className="text-purple-500">{metrics.ram}%</span>
            </div>
            <Progress value={metrics.ram} className="h-1 bg-white/5" />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-[9px] font-bold uppercase tracking-widest">
              <span className="text-muted-foreground flex items-center gap-1.5">
                <Activity className="w-3 h-3 text-green-500" /> IO Throughput
              </span>
              <span className="text-green-500">{metrics.io} Gbit/s</span>
            </div>
            <Progress value={metrics.io * 10} className="h-1 bg-white/5" />
          </div>
        </div>

        <div className="mt-6 p-2 bg-black/40 rounded border border-white/5">
          <div className="flex justify-between items-center text-[8px] font-bold uppercase text-muted-foreground mb-2">
            <span>Core Temperature</span>
            <span className="text-accent">42°C</span>
          </div>
          <div className="flex gap-0.5 h-4">
            {Array.from({ length: 24 }).map((_, i) => (
              <div 
                key={i} 
                className={cn(
                  "flex-1 rounded-t-[1px]", 
                  i < 18 ? "bg-accent/40" : "bg-primary/40",
                  i === 23 && "animate-pulse bg-primary"
                )}
                style={{ height: `${20 + Math.random() * 80}%` }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
