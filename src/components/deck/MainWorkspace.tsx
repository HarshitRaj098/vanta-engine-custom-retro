"use client"

import React from 'react';
import { useEngine } from '@/store/engine-store';
import { SubsystemManager } from './SubsystemManager';
import { NetworkTopology } from './NetworkTopology';
import { TelemetryMatrix } from './TelemetryMatrix';
import { DiagnosticCore } from './DiagnosticCore';
import { Monitor, Binary, Layout, Search, Server, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';

export const MainWorkspace = () => {
  const { state } = useEngine();

  const renderContent = () => {
    switch (state.currentMode) {
      case 'build':
        return (
          <div className="h-full flex flex-col items-center justify-center p-12 text-center">
            <div className="relative mb-8">
              <Monitor className="w-20 h-20 text-primary/20 animate-pulse" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Layout className="w-8 h-8 text-primary" />
              </div>
            </div>
            <h3 className="text-[14px] font-bold uppercase tracking-[0.5em] mb-4 text-primary">Preview Pipeline</h3>
            <div className="space-y-2 font-code text-[10px] text-muted-foreground tracking-widest">
              <p>WORKSPACE: VANTA_DEFAULT</p>
              <p>PREVIEW_PORT: 3000</p>
              <p>HOT_RELOAD: ACTIVE</p>
            </div>
          </div>
        );
      case 'system':
        return (
          <div className="h-full flex gap-4 p-4">
            <SubsystemManager />
            <div className="flex-1 flex flex-col gap-4">
              <TelemetryMatrix />
              <div className="flex-1 border border-white/5 rounded-lg bg-black/40 p-6 flex flex-col items-center justify-center opacity-30">
                <Activity className="w-12 h-12 mb-4" />
                <span className="text-[10px] uppercase tracking-widest font-bold">Real-time Load Balancing Active</span>
              </div>
            </div>
          </div>
        );
      case 'network':
        return (
          <div className="h-full flex gap-4 p-4">
            <NetworkTopology className="flex-1" />
            <div className="w-[300px] border border-white/5 rounded-lg bg-black/40 p-6 flex flex-col gap-4">
              <h2 className="text-[10px] font-bold uppercase tracking-widest text-primary">Traffic Stream</h2>
              <div className="flex-1 overflow-auto font-code text-[9px] text-muted-foreground space-y-2">
                {[...Array(10)].map((_, i) => (
                  <div key={i} className="flex justify-between border-b border-white/5 pb-1">
                    <span>GET /api/node_{i}</span>
                    <span className="text-green-500">200 OK</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      case 'diagnostic':
        return (
          <div className="h-full flex gap-4 p-4">
            <div className="flex-1 border border-white/5 rounded-lg bg-black/40 p-8 flex flex-col items-center justify-center text-center opacity-20">
              <Search className="w-16 h-16 mb-6" />
              <p className="text-[12px] font-bold uppercase tracking-[0.3em]">Machine Scan Environment</p>
            </div>
            <DiagnosticCore />
          </div>
        );
      case 'terminal':
        return (
          <div className="h-full flex flex-col items-center justify-center opacity-10">
            <Server className="w-32 h-32 mb-8" />
            <h2 className="text-2xl font-bold uppercase tracking-[0.8em]">Operational Matrix</h2>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <main className="flex-1 bg-black/20 relative overflow-hidden">
      {/* HUD Accents */}
      <div className="absolute top-4 left-4 w-4 h-4 border-t border-l border-white/10 pointer-events-none" />
      <div className="absolute top-4 right-4 w-4 h-4 border-t border-r border-white/10 pointer-events-none" />
      <div className="absolute bottom-4 left-4 w-4 h-4 border-b border-l border-white/10 pointer-events-none" />
      <div className="absolute bottom-4 right-4 w-4 h-4 border-b border-r border-white/10 pointer-events-none" />
      
      <div className="h-full relative z-10">
        {renderContent()}
      </div>
    </main>
  );
};
