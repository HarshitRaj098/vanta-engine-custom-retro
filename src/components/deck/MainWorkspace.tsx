
"use client"

import React from 'react';
import { useEngine } from '@/store/engine-store';
import { UnitManager } from './UnitManager';
import { NetworkTopology } from './NetworkTopology';
import { TelemetryMatrix } from './TelemetryMatrix';
import { DiagnosticCore } from './DiagnosticCore';
import { Database, LayoutTemplate, Shield, Terminal as TerminalIcon, BrainCircuit, Cpu } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * MAIN WORKSPACE - AGENCY PHASE
 * Restoring operational agency through transparent inspection.
 * Everything is visible, modifiable, and inhabited.
 */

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
                      <div className="w-1 h-1 rounded-full bg-primary/20" />
                      <span className="text-tactical">Environment Preview</span>
                   </div>
                </div>
                <div className="flex-1 flex flex-col items-center justify-center bg-black/5">
                   <LayoutTemplate className="w-10 h-10 text-white/[0.01] mb-6" />
                   <div className="text-center opacity-10">
                     <p className="text-tactical tracking-[0.5em]">Awaiting Operational Link</p>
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
            <div className="flex-1 vanta-panel flex flex-col overflow-hidden">
               <div className="vanta-panel-header">
                  <div className="flex items-center gap-2">
                     <Database className="w-3 h-3 text-muted-foreground/20" />
                     <span className="text-tactical">Machine Registry & Core State</span>
                  </div>
                  <span className="text-[7px] font-code opacity-10 uppercase tracking-widest">
                    Kernel: {state.registry.kernelVersion}
                  </span>
               </div>
               <div className="flex-1 p-6 space-y-4 overflow-auto terminal-scroll relative">
                  {/* Registry Details - Restoring transparency */}
                  <div className="grid grid-cols-2 gap-4 mb-8">
                     <div className="p-4 bg-white/[0.005] border border-white/[0.02] rounded-sm">
                        <span className="text-[7px] uppercase font-bold text-primary/40 block mb-2">Machine Identity</span>
                        <div className="font-code text-[10px] text-white/60 space-y-1">
                           <p>ID: {state.registry.machineId}</p>
                           <p>OS: {state.registry.os}</p>
                           <p>UPTIME: {state.registry.uptime}s</p>
                        </div>
                     </div>
                     <div className="p-4 bg-white/[0.005] border border-white/[0.02] rounded-sm">
                        <span className="text-[7px] uppercase font-bold text-primary/40 block mb-2">Internal Signals</span>
                        <div className="font-code text-[10px] text-white/60 space-y-1">
                           <p>TEMP: {state.registry.coreTemp.toFixed(1)}°C</p>
                           <p>HEALTH: {state.registry.coreHealth}%</p>
                           <p>SIGNAL_LOCK: {state.registry.signalLock ? 'TRUE' : 'FALSE'}</p>
                        </div>
                     </div>
                  </div>

                  <div className="space-y-3">
                    <span className="text-tactical opacity-20 block border-b border-white/[0.02] pb-2 mb-4">Registry Snapshots</span>
                    {(state.registry?.snapshots || []).map(s => (
                       <div key={s.id} className="p-3 bg-white/[0.005] border border-white/[0.02] rounded-sm hover:border-primary/10 transition-all group">
                          <div className="flex justify-between items-start mb-2">
                             <span className="text-[10px] font-bold text-white/40">{s.name}</span>
                             <span className="text-[7px] font-code opacity-10 uppercase">{s.id}</span>
                          </div>
                          <div className="flex gap-2">
                             {(s.processes || []).slice(0, 4).map((p, i) => (
                                <span key={i} className="text-[6px] border border-white/[0.02] px-1.5 py-0.5 rounded-sm text-muted-foreground/20 uppercase font-bold tracking-widest">
                                  {p.name}
                                </span>
                             ))}
                          </div>
                       </div>
                    ))}
                    {(!state.registry?.snapshots || state.registry.snapshots.length === 0) && (
                      <div className="h-40 flex flex-col items-center justify-center opacity-[0.02]">
                         <Shield className="w-8 h-8 mb-4" />
                         <span className="text-tactical tracking-[0.4em]">Ready for Manual Snapshot</span>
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
                   <Shield className="w-3 h-3 text-muted-foreground/20" />
                   <h2 className="text-tactical">Signal Events</h2>
                </div>
              </div>
              <div className="flex-1 overflow-auto p-4 font-code text-[8px] text-muted-foreground/10 space-y-3 terminal-scroll">
                {state.events.slice(0, 20).map((e, i) => (
                  <div key={i} className="flex justify-between border-b border-white/[0.01] pb-1.5">
                    <span className="truncate opacity-40">{e.type.split(':').pop()?.toUpperCase()}</span>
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
            <div className="flex-1 vanta-panel flex flex-col items-center justify-center bg-black/5 relative">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(26,128,255,0.01),transparent_80%)]" />
              <Cpu className="w-12 h-12 mb-6 text-white/[0.005]" />
              <p className="text-tactical tracking-[0.6em]">Diagnostic Coprocessor Interface</p>
            </div>
            <DiagnosticCore />
          </div>
        );
      case 'terminal':
        return (
          <div className="h-full flex flex-col items-center justify-center opacity-[0.01] animate-pulse">
            <TerminalIcon className="w-20 h-20 mb-10 text-primary" />
            <h2 className="text-tactical tracking-[1.5em] text-primary">Terminal Operational Exclusive</h2>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <main className="flex-1 bg-black/5 relative overflow-hidden flex flex-col">
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-[0.01]">
        <div className="grid grid-cols-12 h-full border-x border-white/[0.03]" />
      </div>
      <div className="flex-1 relative z-10">
        {renderContent()}
      </div>
    </main>
  );
};
