"use client"

import React from 'react';
import { useEngine } from '@/store/engine-store';
import { UnitManager } from './UnitManager';
import { NetworkTopology } from './NetworkTopology';
import { TelemetryMatrix } from './TelemetryMatrix';
import { DiagnosticCore } from './DiagnosticCore';
import { Database, LayoutTemplate, Shield, Terminal as TerminalIcon, BrainCircuit, Cpu, Zap, Maximize2, Monitor } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * MAIN WORKSPACE - EXECUTION REALITY
 * Restoring operational agency through transparent execution.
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
                      <span className="text-tactical">Environment Preview Pipeline</span>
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
                     <span className="text-tactical">Kernel Registry & Execution Stack</span>
                  </div>
                  <span className="text-[7px] font-code opacity-10 uppercase tracking-widest">
                    Build: {state.registry.kernelVersion}
                  </span>
               </div>
               <div className="flex-1 p-6 space-y-4 overflow-auto terminal-scroll relative">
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
                        <span className="text-[7px] uppercase font-bold text-primary/40 block mb-2">Thermal Signals</span>
                        <div className="font-code text-[10px] text-white/60 space-y-1">
                           <p>CORE: {state.registry.coreTemp.toFixed(1)}°C</p>
                           <p>HEALTH: {state.registry.coreHealth}%</p>
                           <p>BUS_LOCK: {state.registry.signalLock ? 'TRUE' : 'FALSE'}</p>
                        </div>
                     </div>
                  </div>

                  <div className="space-y-3">
                    <span className="text-tactical opacity-20 block border-b border-white/[0.02] pb-2 mb-4">Process Table</span>
                    <div className="bg-black/40 border border-white/5 rounded-sm overflow-hidden">
                      <table className="w-full font-code text-[9px] text-left">
                        <thead className="bg-white/[0.02] text-white/20 uppercase">
                          <tr>
                            <th className="p-2 font-normal">PID</th>
                            <th className="p-2 font-normal">UNIT</th>
                            <th className="p-2 font-normal">TYPE</th>
                            <th className="p-2 font-normal">CPU</th>
                            <th className="p-2 font-normal">MEM</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.02] text-white/40">
                          {Object.values(state.processes).map(p => (
                            <tr key={p.pid} className="hover:bg-white/[0.01]">
                              <td className="p-2">{p.pid}</td>
                              <td className="p-2 font-bold">{p.name}</td>
                              <td className="p-2 uppercase opacity-40">{p.type}</td>
                              <td className="p-2">{p.cpuUsage.toFixed(1)}%</td>
                              <td className="p-2">{p.memoryUsage.toFixed(0)} MB</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
               </div>
            </div>
          </div>
        );
      case 'surface':
        const activeProc = state.activeProcessId ? state.processes[state.activeProcessId] : null;
        return (
          <div className="h-full flex p-4 gap-4 overflow-hidden animate-in fade-in duration-500">
            <div className="flex-1 vanta-panel flex flex-col overflow-hidden relative">
               <div className="vanta-panel-header">
                  <div className="flex items-center gap-2">
                     <Monitor className="w-3 h-3 text-primary/40" />
                     <span className="text-tactical">Execution Surface :: {activeProc?.name || 'IDLE'}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1 text-[7px] text-primary/20 uppercase font-bold">
                       <Maximize2 className="w-2 h-2" />
                       <span>Direct Buffer</span>
                    </div>
                  </div>
               </div>
               <div className="flex-1 bg-black relative flex items-center justify-center overflow-hidden">
                 {/* Visual Proof of Execution */}
                 {activeProc?.type === 'doom' ? (
                   <div className="w-full h-full flex flex-col items-center justify-center relative">
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(26,128,255,0.05),transparent_80%)] animate-pulse" />
                      <div className="relative group cursor-crosshair">
                        <div className="w-[400px] h-[300px] bg-primary/5 border border-primary/20 flex flex-col items-center justify-center gap-6 group-hover:border-primary/40 transition-all duration-500 shadow-[0_0_50px_rgba(26,128,255,0.1)]">
                           <div className="text-[40px] font-black tracking-tighter text-primary/40 group-hover:text-primary transition-all">DOOM</div>
                           <div className="flex flex-col items-center gap-2 opacity-40">
                              <span className="text-[10px] font-code uppercase tracking-[0.3em]">Operational Milestone Reached</span>
                              <div className="flex items-center gap-4 mt-4">
                                <div className="text-center">
                                  <div className="text-[8px] font-bold text-primary/40">FPS</div>
                                  <div className="text-[14px] font-code">60.2</div>
                                </div>
                                <div className="text-center">
                                  <div className="text-[8px] font-bold text-primary/40">VRAM</div>
                                  <div className="text-[14px] font-code">32MB</div>
                                </div>
                              </div>
                           </div>
                        </div>
                      </div>
                   </div>
                 ) : activeProc?.type === 'graphics' ? (
                    <div className="text-center opacity-20">
                       <Zap className="w-12 h-12 mx-auto mb-4 animate-pulse" />
                       <p className="text-tactical tracking-[0.4em]">High-Intensity Buffer Active</p>
                    </div>
                 ) : (
                   <div className="flex flex-col items-center opacity-5">
                      <LayoutTemplate className="w-20 h-20 mb-8" />
                      <p className="text-tactical tracking-[1em]">Execution Context Idle</p>
                   </div>
                 )}
               </div>
            </div>
            <div className="w-[300px]">
               <UnitManager />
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
                   <h2 className="text-tactical">Signal Hub</h2>
                </div>
              </div>
              <div className="flex-1 overflow-auto p-4 font-code text-[8px] text-muted-foreground/10 space-y-3 terminal-scroll">
                {state.events.slice(0, 30).map((e, i) => (
                  <div key={i} className="flex flex-col border-b border-white/[0.01] pb-1.5 group">
                    <div className="flex justify-between mb-0.5">
                       <span className="text-[7px] text-primary/30 uppercase">[{e.source}]</span>
                       <span className={cn(
                        "text-[6px] font-bold uppercase",
                        e.severity === 'error' ? 'text-destructive' : 'text-primary'
                      )}>
                        {e.severity}
                      </span>
                    </div>
                    <span className="truncate opacity-40">{e.type.split(':').pop()?.toUpperCase()}</span>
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
