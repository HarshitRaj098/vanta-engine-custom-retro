"use client"

import React from 'react';
import { useEngine } from '@/store/engine-store';
import { UnitType } from '@/lib/engine/types';
import { Server, Activity, Share2, Database, Layout, XCircle, Power, Zap, Cpu } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';

/**
 * UNIT MANAGER - ECOSYSTEM PHASE
 * Organized around Local Runtimes vs Edge Nodes.
 */

const UNIT_CONFIG: Record<UnitType, { icon: any; label: string }> = {
  service: { icon: Server, label: 'Service' },
  automation: { icon: Activity, label: 'Worker' },
  network: { icon: Share2, label: 'Network' },
  execution: { icon: Database, label: 'Storage' },
  surface: { icon: Layout, label: 'Surface' },
  'pi-node': { icon: Cpu, label: 'Pi Node' },
};

export const UnitManager = () => {
  const { state, spawn, kill, setActive } = useEngine();
  const processes = Object.values(state.processes || {});
  
  const localUnits = processes.filter(p => p.type !== 'pi-node');
  const edgeUnits = processes.filter(p => p.type === 'pi-node');

  const handleSpawn = (type: UnitType) => {
    const names = ['ALPHA', 'SIGMA', 'OMEGA', 'KAPPA', 'DELTA', 'ZETA', 'PI_NODE'];
    spawn(type, `${names[Math.floor(Math.random() * names.length)]}_NODE`);
  };

  return (
    <div className="w-[300px] flex flex-col gap-3 h-full">
      <div className="p-4 bg-black/40 border border-white/[0.02] rounded-sm shrink-0">
        <h2 className="text-tactical mb-4 flex items-center gap-2">
          <Zap className="w-3 h-3 text-primary/20" /> Spawn Unit
        </h2>
        <div className="grid grid-cols-2 gap-1.5">
          {(Object.keys(UNIT_CONFIG) as UnitType[]).map(type => {
            const Config = UNIT_CONFIG[type];
            return (
              <button
                key={type}
                onClick={() => handleSpawn(type)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 bg-white/[0.005] border rounded-sm hover:bg-primary/[0.02] hover:border-primary/10 transition-all group",
                  type === 'pi-node' ? "border-primary/10 bg-primary/[0.002]" : "border-white/[0.02]"
                )}
              >
                <Config.icon className={cn("w-3 h-3 transition-colors", type === 'pi-node' ? "text-primary/30" : "text-muted-foreground/10 group-hover:text-primary/40")} />
                <span className="text-[7px] uppercase font-bold tracking-[0.1em] text-muted-foreground/30 group-hover:text-white/40">{Config.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 bg-black/40 border border-white/[0.02] rounded-sm flex flex-col overflow-hidden">
        <div className="p-3 border-b border-white/[0.01] bg-black/20 flex items-center justify-between shrink-0">
          <h2 className="text-tactical">Node Ecosystem</h2>
          <span className="text-[7px] font-code text-primary/20 uppercase tracking-widest">
            {processes.length} ACTV
          </span>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-2 space-y-4">
            {/* Local Units Group */}
            {localUnits.length > 0 && (
              <div className="space-y-1">
                <div className="px-2 mb-2">
                  <span className="text-[6px] font-bold uppercase tracking-[0.4em] text-white/5">Local Runtimes</span>
                </div>
                {localUnits.map((proc) => <UnitCard key={proc.pid} proc={proc} />)}
              </div>
            )}

            {/* Edge Units Group */}
            {edgeUnits.length > 0 && (
              <div className="space-y-1">
                <div className="px-2 mb-2">
                  <span className="text-[6px] font-bold uppercase tracking-[0.4em] text-primary/10">Edge Pi-Nodes</span>
                </div>
                {edgeUnits.map((proc) => <UnitCard key={proc.pid} proc={proc} />)}
              </div>
            )}

            {processes.length === 0 && (
              <div className="p-10 text-center opacity-[0.02]">
                <Power className="w-10 h-10 mx-auto mb-4" />
                <p className="text-tactical tracking-[0.4em]">Cold Boot Ready</p>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
};

const UnitCard = ({ proc }: { proc: any }) => {
  const { state, kill, setActive } = useEngine();
  const Config = UNIT_CONFIG[proc.type as UnitType];
  const isActive = state.activeProcessId === proc.pid;

  return (
    <div
      onClick={() => setActive(proc.pid)}
      className={cn(
        "relative p-3 rounded-sm cursor-pointer transition-all border group",
        isActive 
          ? "bg-primary/[0.02] border-primary/10" 
          : "bg-black/20 border-white/[0.005] hover:border-white/[0.02]"
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Config.icon className={cn("w-3 h-3", isActive ? "text-primary/40" : "text-muted-foreground/10")} />
          <div>
            <h4 className="text-[9px] font-bold tracking-[0.1em] uppercase leading-none mb-1.5 text-white/30">{proc.name}</h4>
            <div className="flex items-center gap-2">
              <span className="text-[7px] font-code text-muted-foreground/10">ID:{proc.pid}</span>
              {proc.port && <span className="text-[7px] font-code text-primary/30">:{proc.port}</span>}
              <span className={cn(
                "text-[7px] font-bold uppercase tracking-widest",
                proc.status === 'running' ? "text-primary/20" : "text-destructive/20"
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
          <XCircle className="w-2.5 h-2.5" />
        </button>
      </div>
    </div>
  );
};
