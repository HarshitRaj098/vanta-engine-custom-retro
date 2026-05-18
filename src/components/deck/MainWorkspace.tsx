
"use client"

import React from 'react';
import { useEngine } from '@/store/engine-store';
import { SubsystemManager } from './SubsystemManager';
import { NetworkTopology } from './NetworkTopology';
import { TelemetryMatrix } from './TelemetryMatrix';
import { DiagnosticCore } from './DiagnosticCore';
import { Monitor, Layout, Search, Box, Terminal, Activity, Layers, Database, Shield } from 'lucide-react';
import { cn } from '@/lib/utils';

export const MainWorkspace = () => {
  const { state } = useEngine();

  const renderContent = () => {
    switch (state.currentMode) {
      case 'build':
        return (
          <div className="h-full flex flex-col p-4 animate-in fade-in zoom-in-95 duration-500 overflow-hidden">
             <div className="flex gap-4 h-full">
                <div className="flex-1 vanta-panel flex flex-col overflow-hidden">
                   <div className="vanta-panel-header">
                      <span className="text-tactical text-primary">Preview_Stream</span>
                      <span className="text-[8px] font-code text-white/20">LIVE_REST_SYNC</span>
                   </div>
                   <div className="flex-1 flex flex-col items-center justify-center relative group">
                      <div className="absolute inset-0 bg-primary/[0.02] pointer-events-none" />
                      <Monitor className="w-16 h-16 text-primary/10 group-hover:scale-110 transition-transform duration-700" />
                      <div className="mt-4 text-tactical opacity-20 text-center">
                        <p>Environment pipeline connected</p>
                        <p className="text-[7px] mt-1">Awaiting signal from primary runtime</p>
                      </div>
                   </div>
                </div>
                <div className="w-[320px] flex flex-col gap-4">
                   <SubsystemManager />
                </div>
             </div>
          </div>
        );
      case 'system':
        return (
          <div className="h-full flex gap-4 p-4 animate-in slide-in-from-right-4 duration-500">
            <SubsystemManager />
            <div className="flex-1 flex flex-col gap-4 overflow-hidden">
              <TelemetryMatrix />
              <div className="flex-1 vanta-panel p-6 flex flex-col overflow-hidden">
                 <div className="flex items-center gap-2 mb-6 border-b border-white/5 pb-2">
                    <Database className="w-3.5 h-3.5 text-accent" />
                    <span className="text-tactical text-accent">Storage Registry</span>
                 </div>
                 <div className="space-y-3 flex-1 overflow-auto terminal-scroll pr-2">
                    {(state.registry.snapshots || []).map(s => (
                       <div key={s.id} className="p-3 bg-white/[0.02] border border-white/5 rounded-sm hover:border-accent/40 transition-all group">
                          <div className="flex justify-between items-start mb-2">
                             <span className="text-[10px] font-bold text-white/80">{s.name}</span>
                             <span className="text-[8px] font-code opacity-30">{s.id}</span>
                          </div>
                          <div className="flex gap-2">
                             {s.processes.slice(0, 3).map((p, i) => (
                                <span key={i} className="text-[7px] bg-white/5 px-1 rounded-sm text-muted-foreground">{p.name}</span>
                             ))}
                             {s.processes.length > 3 && <span className="text-[7px] opacity-20">+{s.processes.length - 3}</span>}
                          </div>
                       </div>
                    ))}
                    {(!state.registry.snapshots || state.registry.snapshots.length === 0) && (
                      <div className="h-full flex flex-col items-center justify-center opacity-10">
                         <Shield className="w-8 h-8 mb-2" />
                         <span className="text-[8px] font-bold tracking-[0.2em]">NO_SNAPSHOTS_RECORDED</span>
                      </div>
                    )}
                 </div>
              </div>
            </div>
          </div>
        );
      case 'network':
        return (
          <div className="h-full flex gap-4 p-4 animate-in slide-in-from-right-4 duration-500">
            <NetworkTopology className="flex-1" />
            <div className="w-[320px] vanta-panel flex flex-col overflow-hidden">
              <div className="vanta-panel-header">
                <h2 className="text-tactical text-primary/60">Node Traffic Engine</h2>
                <span className="text-[8px] font-code opacity-40">Live Bus</span>
              </div>
              <div className="flex-1 overflow-auto p-4 font-code text-[9px] text-muted-foreground/40 space-y-2 terminal-scroll">
                {state.events.filter(e => e.type.startsWith('network') || e.type.startsWith('subsystem')).slice(0, 15).map((e, i) => (
                  <div key={i} className="flex justify-between border-b border-white/[0.03] pb-1.5 group hover:bg-white/[0.02] cursor-default">
                    <span className="truncate">{e.type}: {e.payload?.name || e.payload?.pid}</span>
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
          <div className="h-full flex gap-4 p-4 animate-in slide-in-from-right-4 duration-500">
            <div className="flex-1 vanta-panel p-12 flex flex-col items-center justify-center text-center relative overflow-hidden">
              <div className="absolute inset-0 opacity-5 pointer-events-none">
                 <div className="grid grid-cols-8 h-full gap-4 rotate-12">
                    {Array.from({ length: 32 }).map((_, i) => <Shield key={i} className="w-full h-auto" />)}
                 </div>
              </div>
              <Search className="w-16 h-16 mb-8 text-primary animate-pulse" />
              <p className="text-tactical tracking-[0.4em] relative z-10">Diagnostic Infrastructure</p>
              <p className="mt-4 text-[8px] font-code text-muted-foreground/40 relative z-10">
                ACTIVE_SCAN_ID: {Math.random().toString(36).substr(2, 6).toUpperCase()}
              </p>
            </div>
            <DiagnosticCore />
          </div>
        );
      case 'terminal':
        return (
          <div className="h-full flex flex-col items-center justify-center opacity-5 animate-pulse">
            <Box className="w-32 h-32 mb-12" />
            <h2 className="text-2xl font-bold uppercase tracking-[1.5em] text-primary">V_SHELL_CORE</h2>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <main className="flex-1 bg-black/20 relative overflow-hidden flex flex-col">
      <div className="absolute top-2 left-2 w-4 h-4 border-t border-l border-white/[0.05] pointer-events-none" />
      <div className="absolute top-2 right-2 w-4 h-4 border-t border-r border-white/[0.05] pointer-events-none" />
      <div className="absolute bottom-2 left-2 w-4 h-4 border-b border-l border-white/[0.05] pointer-events-none" />
      <div className="absolute bottom-2 right-2 w-4 h-4 border-b border-r border-white/[0.05] pointer-events-none" />
      
      <div className="flex-1 relative z-10 overflow-hidden">
        {renderContent()}
      </div>
    </main>
  );
};
