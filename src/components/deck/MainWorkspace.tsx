"use client"

import React from 'react';
import { useEngine } from '@/store/engine-store';
import { SubsystemManager } from './SubsystemManager';
import { NetworkTopology } from './NetworkTopology';
import { TelemetryMatrix } from './TelemetryMatrix';
import { DiagnosticCore } from './DiagnosticCore';
import { Monitor, Layout, Search, Server, Activity, Box } from 'lucide-react';
import { cn } from '@/lib/utils';

export const MainWorkspace = () => {
  const { state } = useEngine();

  const renderContent = () => {
    switch (state.currentMode) {
      case 'build':
        return (
          <div className="h-full flex flex-col items-center justify-center p-12 text-center">
            <div className="relative mb-8">
              <Monitor className="w-16 h-16 text-primary/10 animate-pulse" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Layout className="w-6 h-6 text-primary/40" />
              </div>
            </div>
            <h3 className="text-[12px] font-bold uppercase tracking-[0.4em] mb-4 text-primary">Preview Pipeline</h3>
            <div className="space-y-1 font-code text-[9px] text-muted-foreground/40 tracking-widest uppercase">
              <p>ID: VANTA_DEFAULT</p>
              <p>PORT: 3000</p>
              <p>STATE: READY</p>
            </div>
          </div>
        );
      case 'system':
        return (
          <div className="h-full flex gap-4 p-4">
            <SubsystemManager />
            <div className="flex-1 flex flex-col gap-4">
              <TelemetryMatrix />
              <div className="flex-1 border border-white/5 rounded-lg bg-black/40 p-6 flex flex-col items-center justify-center opacity-10 grayscale">
                <Activity className="w-10 h-10 mb-4" />
                <span className="text-[9px] uppercase tracking-[0.3em] font-bold">Dynamic Balance Active</span>
              </div>
            </div>
          </div>
        );
      case 'network':
        return (
          <div className="h-full flex gap-4 p-4">
            <NetworkTopology className="flex-1" />
            <div className="w-[300px] border border-white/5 rounded-lg bg-black/40 p-4 flex flex-col gap-4">
              <h2 className="text-[9px] font-bold uppercase tracking-widest text-primary/60">Traffic Engine</h2>
              <div className="flex-1 overflow-auto font-code text-[8px] text-muted-foreground/40 space-y-1.5">
                {[...Array(12)].map((_, i) => (
                  <div key={i} className="flex justify-between border-b border-white/5 pb-1">
                    <span>REQ /api/node_{i.toString().padStart(2, '0')}</span>
                    <span className="text-green-500/40">200_OK</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      case 'diagnostic':
        return (
          <div className="h-full flex gap-4 p-4">
            <div className="flex-1 border border-white/5 rounded-lg bg-black/40 p-8 flex flex-col items-center justify-center text-center opacity-10">
              <Search className="w-12 h-12 mb-6" />
              <p className="text-[10px] font-bold uppercase tracking-[0.5em]">Diagnostic Matrix</p>
            </div>
            <DiagnosticCore />
          </div>
        );
      case 'terminal':
        return (
          <div className="h-full flex flex-col items-center justify-center opacity-5">
            <Box className="w-24 h-24 mb-8" />
            <h2 className="text-xl font-bold uppercase tracking-[1em]">Operational Shell</h2>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <main className="flex-1 bg-black/20 relative overflow-hidden flex flex-col">
      {/* HUD Accents */}
      <div className="absolute top-2 left-2 w-2 h-2 border-t border-l border-white/5 pointer-events-none" />
      <div className="absolute top-2 right-2 w-2 h-2 border-t border-r border-white/5 pointer-events-none" />
      <div className="absolute bottom-2 left-2 w-2 h-2 border-b border-l border-white/5 pointer-events-none" />
      <div className="absolute bottom-2 right-2 w-2 h-2 border-b border-r border-white/5 pointer-events-none" />
      
      <div className="flex-1 relative z-10 overflow-hidden">
        {renderContent()}
      </div>
    </main>
  );
};
