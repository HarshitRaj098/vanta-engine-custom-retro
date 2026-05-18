"use client"

import React from 'react';
import { useEngine } from '@/store/engine-store';
import { SubsystemManager } from './SubsystemManager';
import { NetworkTopology } from './NetworkTopology';
import { TelemetryMatrix } from './TelemetryMatrix';
import { DiagnosticCore } from './DiagnosticCore';
import { Monitor, Layout, Search, Box, Terminal, Activity, Layers } from 'lucide-react';
import { cn } from '@/lib/utils';

export const MainWorkspace = () => {
  const { state } = useEngine();

  const renderContent = () => {
    switch (state.currentMode) {
      case 'build':
        return (
          <div className="h-full flex flex-col items-center justify-center p-12 text-center animate-in fade-in zoom-in-95 duration-500">
            <div className="relative mb-12">
              <div className="absolute inset-0 bg-primary/5 blur-3xl rounded-full scale-[3]" />
              <Monitor className="w-20 h-20 text-primary/5 animate-pulse" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Layers className="w-8 h-8 text-primary/20" />
              </div>
            </div>
            <h3 className="text-tactical mb-4 text-primary opacity-80">Execution Environment Pipeline</h3>
            <div className="space-y-1.5 text-code-tactical text-muted-foreground/40 uppercase">
              <p>Host: {state.registry.machineId}</p>
              <p>Kernel: {state.registry.os}</p>
              <p>Status: Awaiting Stream</p>
            </div>
          </div>
        );
      case 'system':
        return (
          <div className="h-full flex gap-4 p-4 animate-in slide-in-from-right-4 duration-500">
            <SubsystemManager />
            <div className="flex-1 flex flex-col gap-4 overflow-hidden">
              <TelemetryMatrix />
              <div className="flex-1 vanta-panel p-6 flex flex-col items-center justify-center opacity-20 group hover:opacity-30">
                <Activity className="w-12 h-12 mb-4 text-primary group-hover:scale-110 transition-transform" />
                <span className="text-tactical opacity-60">Real-time Telemetry Synchronization</span>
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
                {[...Array(15)].map((_, i) => (
                  <div key={i} className="flex justify-between border-b border-white/[0.03] pb-1.5 group hover:bg-white/[0.02] cursor-default">
                    <span>{Math.random() > 0.5 ? 'GET' : 'POST'} /api/core/node_{i.toString().padStart(2, '0')}</span>
                    <span className="text-accent opacity-60">200_OK</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      case 'diagnostic':
        return (
          <div className="h-full flex gap-4 p-4 animate-in slide-in-from-right-4 duration-500">
            <div className="flex-1 vanta-panel p-12 flex flex-col items-center justify-center text-center opacity-10">
              <Search className="w-16 h-16 mb-8 text-primary" />
              <p className="text-tactical tracking-[0.4em]">Machine Diagnostic Interface</p>
              <p className="mt-4 text-[8px] font-code text-muted-foreground/40">ATTACH SUBSYSTEM TO BEGIN HEURISTIC ANALYSIS</p>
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
      {/* HUD Accents */}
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