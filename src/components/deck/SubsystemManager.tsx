"use client"

import React from 'react';
import { useEngine } from '@/store/engine-store';
import { Button } from '@/components/ui/button';
import { SubsystemType } from '@/lib/engine/types';
import { Server, Activity, Share2, Database, Layout, XCircle, Power } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';

const SUBSYSTEM_CONFIG: Record<SubsystemType, { icon: any; color: string; label: string; desc: string }> = {
  service: { icon: Server, color: 'text-green-500', label: 'Service Layer', desc: 'Core business logic' },
  automation: { icon: Activity, color: 'text-blue-400', label: 'Automation', desc: 'Background workers' },
  network: { icon: Share2, color: 'text-cyan-400', label: 'Network Core', desc: 'Routing & protocols' },
  execution: { icon: Database, color: 'text-orange-500', label: 'Storage Core', desc: 'Data persistence' },
  surface: { icon: Layout, color: 'text-sky-400', label: 'UI Surface', desc: 'Presentation layer' },
};

export const SubsystemManager = () => {
  const { state, spawn, kill, setActive } = useEngine();

  const handleSpawn = (type: SubsystemType) => {
    const names = ['ALPHA', 'SIGMA', 'OMEGA', 'KAPPA', 'DELTA'];
    spawn(type, `${names[Math.floor(Math.random() * names.length)]}_CORE`);
  };

  return (
    <div className="w-[340px] flex flex-col gap-2">
      {/* Subsystem Deployment Grid */}
      <div className="p-4 bg-black/40 border border-white/5 rounded-lg">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
            <Power className="w-3 h-3 text-primary" /> Subsystem Deployment
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-1.5">
          {(Object.keys(SUBSYSTEM_CONFIG) as SubsystemType[]).map(type => {
            const Config = SUBSYSTEM_CONFIG[type];
            return (
              <Button
                key={type}
                variant="ghost"
                onClick={() => handleSpawn(type)}
                className="justify-start gap-4 h-12 bg-white/5 hover:bg-primary/10 border border-white/5 hover:border-primary/30 transition-all group px-4 rounded-md"
              >
                <div className={cn("p-2 rounded bg-black/60", Config.color)}>
                  <Config.icon className="w-4 h-4" />
                </div>
                <div className="flex flex-col items-start text-left">
                  <span className="text-[10px] uppercase font-bold tracking-widest">{Config.label}</span>
                  <span className="text-[8px] text-muted-foreground uppercase">{Config.desc}</span>
                </div>
              </Button>
            );
          })}
        </div>
      </div>

      {/* Active Subsystem Stack */}
      <div className="flex-1 bg-black/40 border border-white/5 rounded-lg flex flex-col overflow-hidden">
        <div className="p-3 border-b border-white/5 bg-black/20 flex items-center justify-between">
          <h2 className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Active Runtimes</h2>
          <span className="text-[9px] font-code text-primary">{Object.keys(state.processes).length} NODE_STREAMS</span>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-2 space-y-1.5">
            {Object.values(state.processes).map((proc) => {
              const Config = SUBSYSTEM_CONFIG[proc.type];
              const isActive = state.activeProcessId === proc.pid;

              return (
                <div
                  key={proc.pid}
                  onClick={() => setActive(proc.pid)}
                  className={cn(
                    "relative p-3 rounded-md cursor-pointer transition-all border group",
                    isActive 
                      ? "bg-primary/5 border-primary/40 shadow-[0_0_15px_rgba(26,128,255,0.05)]" 
                      : "bg-black/20 border-white/5 hover:border-white/20"
                  )}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "p-1.5 rounded-sm bg-black/40",
                        isActive ? Config.color : "text-muted-foreground opacity-50"
                      )}>
                        <Config.icon className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <h4 className="text-[11px] font-bold tracking-tight uppercase">{proc.name}</h4>
                        <div className="flex items-center gap-2">
                          <span className="text-[8px] font-code text-muted-foreground">PID:{proc.pid}</span>
                          <span className="w-1 h-1 rounded-full bg-white/10" />
                          <span className={cn(
                            "text-[8px] font-bold uppercase",
                            proc.status === 'running' ? "text-green-500" : "text-yellow-500"
                          )}>{proc.status}</span>
                        </div>
                      </div>
                    </div>
                    <button
                      className="opacity-0 group-hover:opacity-100 p-1 text-muted-foreground hover:text-destructive transition-all"
                      onClick={(e) => {
                        e.stopPropagation();
                        kill(proc.pid);
                      }}
                    >
                      <XCircle className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  
                  {isActive && (
                    <div className="mt-2 grid grid-cols-2 gap-2 border-t border-primary/10 pt-2">
                      <div className="flex flex-col">
                        <span className="text-[7px] text-muted-foreground uppercase font-bold">Memory</span>
                        <span className="text-[9px] font-code">{proc.memoryUsage?.toFixed(1)}MB</span>
                      </div>
                      <div className="flex flex-col text-right">
                        <span className="text-[7px] text-muted-foreground uppercase font-bold">CPU</span>
                        <span className="text-[9px] font-code text-primary">{proc.cpuUsage?.toFixed(1)}%</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            {Object.keys(state.processes).length === 0 && (
              <div className="p-8 text-center opacity-30">
                <Power className="w-8 h-8 mx-auto mb-3 text-muted-foreground" />
                <p className="text-[9px] uppercase font-bold tracking-widest text-muted-foreground">Awaiting Ignition</p>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
};
