"use client"

import React from 'react';
import { useEngine } from '@/store/engine-store';
import { SubsystemManager } from './SubsystemManager';
import { NetworkTopology } from './NetworkTopology';
import { TelemetryMatrix } from './TelemetryMatrix';
import { DiagnosticCore } from './DiagnosticCore';
import { Monitor, Box, Layout, Radio, Shield, Database } from 'lucide-react';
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
                      <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                      <span className="text-tactical text-primary/60">Live_Preview_Pipeline</span>
                   </div>
                   <span className="text-[8px] font-code opacity-20">127.0.0.1:ATTACHED</span>
                </div>
                <div className="flex-1 flex flex-col items-center justify-center bg-black/40">
                   <Monitor className="w-12 h-12 text-primary/5 mb-6" />
                   <div className="text-center opacity-20">
                     <p className="text-tactical tracking-[0.4em]">Environmental Bridge Established</p>
                     <p className="text-[7px] font-code mt-2">Awaiting stream from operational runtime</p>
                   </div>
                </div>
             </div>
             <div className="w-[320px]">
                <SubsystemManager />
             </div>
          </div>
        );
      case 'system':
        return (
          <div className="h-full flex p-4 gap-4 overflow-hidden animate-in fade-in duration-500">
            <div className="w-[320px] flex flex-col gap-4">
               <TelemetryMatrix />
               <SubsystemManager />
            </div>
            <div className="flex-1 flex flex-col gap-4 overflow-hidden">
              <div className="flex-1 vanta-panel p-6 flex flex-col overflow-hidden">
                 <div className="flex items-center justify-between mb-8 border-b border-white/5 pb-4">
                    <div className="flex items-center gap-2">
                       <Database className="w-3.5 h-3.5 text-accent/60" />
                       <span className="text-tactical text-accent/60">System Registry</span>
                    </div>
                    <span className="text-[8px] font-code opacity-20">SNAPSHOTS: {(state.registry.snapshots || []).length}</span>
                 </div>
                 <div className="space-y-3 flex-1 overflow-auto terminal-scroll pr-2">
                    {(state.registry.snapshots || []).map(s => (
                       <div key={s.id} className="p-3 bg-white/[0.02] border border-white/5 rounded-sm hover:border-accent/40 transition-all group">
                          <div className="flex justify-between items-start mb-2">
                             <span className="text-[10px] font-bold text-white/80">{s.name}</span>
                             <span className="text-[8px] font-code opacity-20">{s.id}</span>
                          </div>
                          <div className="flex gap-2">
                             {s.processes.slice(0, 4).map((p, i) => (
                                <span key={i} className="text-[7px] bg-white/5 px-1.5 py-0.5 rounded-sm text-muted-foreground uppercase font-bold tracking-tighter">{p.name}</span>
                             ))}
                          </div>
                       </div>
                    ))}
                    {(!state.registry.snapshots || state.registry.snapshots.length === 0) && (
                      <div className="h-full flex flex-col items-center justify-center opacity-5">
                         <Shield className="w-8 h-8 mb-4" />
                         <span className="text-tactical tracking-[0.3em]">No Recorded States</span>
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
            <div className="w-[320px] vanta-panel flex flex-col overflow-hidden">
              <div className="vanta-panel-header">
                <div className="flex items-center gap-2">
                   <Radio className="w-3 h-3 text-primary/60" />
                   <h2 className="text-tactical text-primary/60">Traffic Bus</h2>
                </div>
              </div>
              <div className="flex-1 overflow-auto p-4 font-code text-[9px] text-muted-foreground/30 space-y-2 terminal-scroll">
                {state.events.filter(e => e.source.includes('network') || e.source.includes('subsystem')).slice(0, 30).map((e, i) => (
                  <div key={i} className="flex justify-between border-b border-white/[0.02] pb-1.5">
                    <span className="truncate">{e.type}</span>
                    <span className={cn(
                      "opacity-60",
                      e.severity === 'error' ? 'text-destructive' : 'text-accent'
                    )}>
                      {e.severity.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      case 'diagnostic':
        return (
          <div className="h-full flex p-4 gap-4 overflow-hidden animate-in fade-in duration-500">
            <div className="flex-1 vanta-panel flex flex-col items-center justify-center bg-black/40 relative">
              <div className="absolute inset-0 opacity-[0.01] pointer-events-none">
                 <div className="grid grid-cols-12 h-full gap-4">
                    {Array.from({ length: 48 }).map((_, i) => <Shield key={i} className="w-full h-auto" />)}
                 </div>
              </div>
              <Box className="w-12 h-12 mb-8 text-primary/10" />
              <p className="text-tactical tracking-[0.4em] text-primary/30">Infrastructure Core Active</p>
              <p className="mt-4 text-[7px] font-code opacity-10">ANALYSIS_ID: {Math.random().toString(36).substr(2, 6).toUpperCase()}</p>
            </div>
            <DiagnosticCore />
          </div>
        );
      case 'terminal':
        return (
          <div className="h-full flex flex-col items-center justify-center opacity-5 animate-pulse">
            <Layout className="w-24 h-24 mb-12 text-primary" />
            <h2 className="text-xl font-bold uppercase tracking-[1.5em] text-primary">V_SHELL_LINK</h2>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <main className="flex-1 bg-black/20 relative overflow-hidden flex flex-col">
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-[0.02]">
        <div className="grid grid-cols-6 h-full border-x border-white/5" />
      </div>
      <div className="flex-1 relative z-10">
        {renderContent()}
      </div>
    </main>
  );
};
