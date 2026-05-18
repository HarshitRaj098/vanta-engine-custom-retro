"use client"

import React from 'react';
import { useEngine } from '@/store/engine-store';
import { UnitManager } from './UnitManager';
import { NetworkTopology } from './NetworkTopology';
import { TelemetryMatrix } from './TelemetryMatrix';
import { DiagnosticCore } from './DiagnosticCore';
import { Monitor, Shield, Database, Radio } from 'lucide-react';
import { cn } from '@/lib/utils';

export const MainWorkspace = () => {
  const { state } = useEngine();

  const renderContent = () => {
    switch (state.currentMode) {
      case 'build':
        return (
          <div className="h-full flex p-4 gap-4 overflow-hidden animate-in fade-in duration-500">
             <div className="flex-1 vanta-panel flex flex-col overflow-hidden">
                <div className="vanta-panel-header">
                   <div className="flex items-center gap-2">
                      <div className="w-1 h-1 rounded-full bg-primary/40" />
                      <span className="text-tactical text-primary/60">Operational Preview</span>
                   </div>
                </div>
                <div className="flex-1 flex flex-col items-center justify-center bg-black/10">
                   <Monitor className="w-8 h-8 text-white/[0.02] mb-4" />
                   <div className="text-center opacity-10">
                     <p className="text-tactical tracking-widest">Stream Ready</p>
                   </div>
                </div>
             </div>
             <div className="w-[300px]">
                <UnitManager />
             </div>
          </div>
        );
      case 'system':
        return (
          <div className="h-full flex p-4 gap-4 overflow-hidden animate-in fade-in duration-500">
            <div className="w-[300px] flex flex-col gap-4">
               <TelemetryMatrix />
               <UnitManager />
            </div>
            <div className="flex-1 flex flex-col gap-4 overflow-hidden">
              <div className="flex-1 vanta-panel p-6 flex flex-col overflow-hidden">
                 <div className="flex items-center justify-between mb-8 border-b border-white/[0.02] pb-4">
                    <div className="flex items-center gap-2">
                       <Database className="w-3 h-3 text-muted-foreground/40" />
                       <span className="text-tactical">Machine Registry</span>
                    </div>
                    <span className="text-[7px] font-code opacity-10 uppercase">Snapshots: {state.registry?.snapshots?.length || 0}</span>
                 </div>
                 <div className="space-y-3 flex-1 overflow-auto terminal-scroll pr-2">
                    {(state.registry?.snapshots || []).map(s => (
                       <div key={s.id} className="p-3 bg-white/[0.01] border border-white/[0.02] rounded-sm hover:border-primary/20 transition-all group">
                          <div className="flex justify-between items-start mb-2">
                             <span className="text-[10px] font-bold text-white/40">{s.name}</span>
                             <span className="text-[7px] font-code opacity-10">{s.id}</span>
                          </div>
                          <div className="flex gap-2">
                             {(s.processes || []).slice(0, 4).map((p, i) => (
                                <span key={i} className="text-[6px] bg-white/[0.02] px-1.5 py-0.5 rounded-sm text-muted-foreground/30 uppercase font-bold tracking-tighter">{p.name}</span>
                             ))}
                          </div>
                       </div>
                    ))}
                    {(!state.registry?.snapshots || state.registry.snapshots.length === 0) && (
                      <div className="h-full flex flex-col items-center justify-center opacity-[0.02]">
                         <Shield className="w-6 h-6 mb-4" />
                         <span className="text-tactical">No Registry Entries</span>
                      </div>
                    )}
                 </div>
              </div>
            </div>
          </div>
        );
      case 'network':
        return (
          <div className="h-full flex p-4 gap-4 overflow-hidden animate-in fade-in duration-500">
            <NetworkTopology className="flex-1" />
            <div className="w-[300px] vanta-panel flex flex-col overflow-hidden">
              <div className="vanta-panel-header">
                <div className="flex items-center gap-2">
                   <Radio className="w-3 h-3 text-muted-foreground/40" />
                   <h2 className="text-tactical">Network Bus</h2>
                </div>
              </div>
              <div className="flex-1 overflow-auto p-4 font-code text-[8px] text-muted-foreground/20 space-y-2 terminal-scroll">
                {state.events.filter(e => e.source.includes('network') || e.source.includes('unit')).slice(0, 20).map((e, i) => (
                  <div key={i} className="flex justify-between border-b border-white/[0.01] pb-1">
                    <span className="truncate opacity-40">{e.type}</span>
                    <span className={cn(
                      "opacity-20",
                      e.severity === 'error' ? 'text-destructive' : 'text-primary'
                    )}>
                      {e.severity.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      case 'diagnostics':
        return (
          <div className="h-full flex p-4 gap-4 overflow-hidden animate-in fade-in duration-500">
            <div className="flex-1 vanta-panel flex flex-col items-center justify-center bg-black/10 relative">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(26,128,255,0.02),transparent_70%)]" />
              <Shield className="w-10 h-10 mb-6 text-white/[0.01]" />
              <p className="text-tactical text-primary/20">Machine Analysis Buffer</p>
            </div>
            <DiagnosticCore />
          </div>
        );
      case 'terminal':
        return (
          <div className="h-full flex flex-col items-center justify-center opacity-[0.01] animate-pulse">
            <Shield className="w-16 h-16 mb-8 text-primary" />
            <h2 className="text-sm font-bold uppercase tracking-[1em] text-primary">Terminal Attached</h2>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <main className="flex-1 bg-black/5 relative overflow-hidden flex flex-col">
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-[0.01]">
        <div className="grid grid-cols-6 h-full border-x border-white/[0.05]" />
      </div>
      <div className="flex-1 relative z-10">
        {renderContent()}
      </div>
    </main>
  );
};
