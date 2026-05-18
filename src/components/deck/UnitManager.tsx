"use client"

import React from 'react';
import { useEngine } from '@/store/engine-store';
import { UnitType } from '@/lib/engine/types';
import { Server, Activity, Share2, Database, Layout, XCircle, Power, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';

const UNIT_CONFIG: Record<UnitType, { icon: any; color: string; label: string; desc: string }> = {
  service: { icon: Server, color: 'text-primary/60', label: 'Service', desc: 'Core logic' },
  automation: { icon: Activity, color: 'text-primary/60', label: 'Automation', desc: 'Workers' },
  network: { icon: Share2, color: 'text-primary/60', label: 'Network', desc: 'Routing' },
  execution: { icon: Database, color: 'text-primary/60', label: 'Storage', desc: 'Data' },
  surface: { icon: Layout, color: 'text-primary/60', label: 'Interface', desc: 'UI' },
};

export const UnitManager = () => {
  const { state, spawn, kill, setActive } = useEngine();

  const handleSpawn = (type: UnitType) => {
    const names = ['ALPHA', 'SIGMA', 'OMEGA', 'KAPPA', 'DELTA'];
    spawn(type, `${names[Math.floor(Math.random() * names.length)]}_CORE`);
  };

  return (
    <div className="w-[300px] flex flex-col gap-2 h-full">
      <div className="p-4 bg-black/40 border border-white/5 rounded-sm shrink-0">
        <h2 className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground mb-4 flex items-center gap-2">
          <Zap className="w-3 h-3 text-primary/40" /> Deploy Unit
        </h2>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(UNIT_CONFIG) as UnitType[]).map(type => {
            const Config = UNIT_CONFIG[type];
            return (
              <button
                key={type}
                onClick={() => handleSpawn(type)}
                className="flex flex-col items-center justify-center gap-2 p-3 bg-white/[0.01] border border-white/5 rounded-sm hover:bg-primary/5 hover:border-primary/20 transition-all group"
              >
                <Config.icon className="w-4 h-4 text-muted-foreground/20 group-hover:text-primary transition-colors" />
                <span className="text-[8px] uppercase font-bold tracking-widest text-muted-foreground/40 group-hover:text-white/60">{Config.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 bg-black/40 border border-white/5 rounded-sm flex flex-col overflow-hidden">
        <div className="p-3 border-b border-white/5 bg-black/20 flex items-center justify-between shrink-0">
          <h2 className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Active Units</h2>
          <span className="text-[8px] font-code text-primary/40 uppercase">{Object.keys(state.processes).length} Locked</span>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-2 space-y-1">
            {Object.values(state.processes).map((proc) => {
              const Config = UNIT_CONFIG[proc.type];
              const isActive = state.activeProcessId === proc.pid;

              return (
                <div
                  key={proc.pid}
                  onClick={() => setActive(proc.pid)}
                  className={cn(
                    "relative p-3 rounded-sm cursor-pointer transition-all border group",
                    isActive 
                      ? "bg-primary/5 border-primary/10" 
                      : "bg-black/20 border-white/5 hover:border-white/10"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Config.icon className={cn("w-3.5 h-3.5", isActive ? "text-primary/60" : "text-muted-foreground/20")} />
                      <div>
                        <h4 className="text-[10px] font-bold tracking-tight uppercase leading-none mb-1 text-white/60">{proc.name}</h4>
                        <div className="flex items-center gap-2">
                          <span className="text-[7px] font-code text-muted-foreground/40">ID:{proc.pid}</span>
                          <span className={cn(
                            "text-[7px] font-bold uppercase",
                            proc.status === 'running' ? "text-primary/40" : "text-destructive/40"
                          )}>
                            {proc.status === 'running' ? 'READY' : proc.status}
                          </span>
                        </div>
                      </div>
                    </div>
                    <button
                      className="opacity-0 group-hover:opacity-40 p-1 text-muted-foreground hover:text-destructive hover:opacity-100 transition-all"
                      onClick={(e) => {
                        e.stopPropagation();
                        kill(proc.pid);
                      }}
                    >
                      <XCircle className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
            {Object.keys(state.processes).length === 0 && (
              <div className="p-8 text-center opacity-10">
                <Power className="w-8 h-8 mx-auto mb-3" />
                <p className="text-[8px] uppercase font-bold tracking-[0.3em]">Awaiting Boot</p>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
};
