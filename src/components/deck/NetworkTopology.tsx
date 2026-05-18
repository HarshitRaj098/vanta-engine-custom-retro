"use client"

import React from 'react';
import { useEngine } from '@/store/engine-store';
import { Network, Circle, ArrowUpRight, Radio } from 'lucide-react';
import { cn } from '@/lib/utils';

export const NetworkTopology = ({ className }: { className?: string }) => {
  const { state } = useEngine();
  const processes = Object.values(state.processes);

  return (
    <div className={cn("bg-black/40 border border-white/5 rounded-lg p-3 flex flex-col relative overflow-hidden", className)}>
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(26,128,255,0.2),transparent_70%)]" />
        <div className="grid grid-cols-12 h-full gap-px bg-white/5" />
      </div>

      <h2 className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground mb-4 flex items-center gap-2 relative z-10">
        <Network className="w-3 h-3 text-primary" /> Routing Topology
      </h2>

      <div className="flex-1 flex items-center justify-center relative z-10 min-h-[140px]">
        <div className="relative flex items-center justify-center">
          {/* Central Hub */}
          <div className="w-10 h-10 rounded-full border-2 border-primary bg-primary/10 flex items-center justify-center relative z-20 group">
            <Radio className="w-4 h-4 text-primary animate-pulse" />
            <div className="absolute inset-[-4px] rounded-full border border-primary/40 animate-[ping_3s_linear_infinite]" />
          </div>

          {/* Connected Nodes */}
          {processes.map((proc, idx) => {
            const angle = (idx / processes.length) * (2 * Math.PI);
            const radius = 60;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;

            return (
              <div 
                key={proc.pid}
                className="absolute flex flex-col items-center group cursor-pointer"
                style={{ transform: `translate(${x}px, ${y}px)` }}
              >
                {/* Connector Line */}
                <div 
                  className="absolute w-px bg-primary/20 origin-bottom"
                  style={{ 
                    height: `${radius}px`, 
                    transform: `rotate(${angle + Math.PI/2}rad) translate(0, ${-radius/2}px)`,
                    bottom: '50%'
                  }}
                />
                
                <div className={cn(
                  "w-2.5 h-2.5 rounded-full border border-white/40 bg-black transition-all group-hover:border-primary group-hover:scale-125",
                  state.activeProcessId === proc.pid && "bg-primary border-primary shadow-[0_0_15px_rgba(26,128,255,0.4)]"
                )} />
                <span className="text-[6px] font-bold uppercase mt-1.5 text-muted-foreground group-hover:text-primary transition-colors tracking-tighter whitespace-nowrap">
                  {proc.name}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-2 flex items-center gap-4 text-[7px] font-bold text-muted-foreground uppercase relative z-10 border-t border-white/5 pt-2">
        <div className="flex items-center gap-1">
          <div className="w-1 h-1 rounded-full bg-primary" />
          <span>Active</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-1 h-1 rounded-full border border-white/20" />
          <span>Node</span>
        </div>
      </div>
    </div>
  );
};
