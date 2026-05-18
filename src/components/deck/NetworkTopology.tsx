"use client"

import React from 'react';
import { useEngine } from '@/store/engine-store';
import { Network, Radio, Cpu, Share2 } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * NETWORK TOPOLOGY - ECOSYSTEM PHASE
 * Visualizes the Local Hub vs Edge Pi-Node hierarchy.
 */

export const NetworkTopology = ({ className }: { className?: string }) => {
  const { state, setActive } = useEngine();
  const processes = Object.values(state.processes);
  const localUnits = processes.filter(p => p.type !== 'pi-node');
  const edgeUnits = processes.filter(p => p.type === 'pi-node');

  return (
    <div className={cn("bg-black/40 border border-white/5 rounded-sm p-3 flex flex-col relative overflow-hidden", className)}>
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(26,128,255,0.2),transparent_70%)]" />
        <div className="grid grid-cols-12 h-full gap-px bg-white/5" />
      </div>

      <div className="flex items-center justify-between mb-4 relative z-10">
        <h2 className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
          <Network className="w-3 h-3 text-primary/40" /> Machine Topology
        </h2>
        <div className="flex gap-4">
           <div className="flex items-center gap-1 text-[6px] font-bold uppercase text-white/10">
              <div className="w-1 h-1 rounded-full bg-primary/40" />
              <span>Local Hub</span>
           </div>
           <div className="flex items-center gap-1 text-[6px] font-bold uppercase text-primary/20">
              <div className="w-1 h-1 rounded-full border border-primary/40" />
              <span>Edge Pi-Node</span>
           </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center relative z-10 min-h-[140px]">
        <div className="relative flex items-center justify-center">
          {/* Central Hub - Local Machine */}
          <div className="w-12 h-12 rounded-full border-2 border-primary/20 bg-primary/5 flex flex-col items-center justify-center relative z-20 group">
            <Radio className="w-4 h-4 text-primary/40 animate-pulse" />
            <span className="text-[5px] font-bold uppercase tracking-widest text-primary/20 mt-1">Local</span>
            <div className="absolute inset-[-6px] rounded-full border border-primary/5 animate-[ping_4s_linear_infinite]" />
          </div>

          {/* Connected Units */}
          {processes.map((proc, idx) => {
            const angle = (idx / processes.length) * (2 * Math.PI);
            const radius = 80;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            const isPi = proc.type === 'pi-node';
            const isActive = state.activeProcessId === proc.pid;

            return (
              <div 
                key={proc.pid}
                className="absolute flex flex-col items-center group cursor-pointer"
                style={{ transform: `translate(${x}px, ${y}px)` }}
                onClick={() => setActive(proc.pid)}
              >
                {/* Connection Bridge */}
                <div 
                  className={cn(
                    "absolute w-px origin-bottom transition-all duration-700",
                    isPi ? "bg-primary/10" : "bg-white/[0.02]",
                    isActive && "bg-primary/40"
                  )}
                  style={{ 
                    height: `${radius}px`, 
                    transform: `rotate(${angle + Math.PI/2}rad) translate(0, ${-radius/2}px)`,
                    bottom: '50%'
                  }}
                />
                
                <div className={cn(
                  "w-3 h-3 rounded-sm border bg-black transition-all group-hover:scale-125 flex items-center justify-center overflow-hidden",
                  isPi ? "border-primary/20" : "border-white/[0.05]",
                  isActive && (isPi ? "border-primary bg-primary/10 shadow-[0_0_15px_rgba(26,128,255,0.4)]" : "border-white/20 bg-white/5")
                )}>
                   {isPi ? <Cpu className={cn("w-1.5 h-1.5", isActive ? "text-primary" : "text-primary/20")} /> : <Share2 className="w-1.5 h-1.5 text-white/[0.05]" />}
                </div>
                
                <span className={cn(
                   "text-[6px] font-bold uppercase mt-2 transition-colors tracking-widest whitespace-nowrap",
                   isPi ? "text-primary/30" : "text-white/10",
                   isActive && "text-primary font-black"
                )}>
                  {proc.name}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
