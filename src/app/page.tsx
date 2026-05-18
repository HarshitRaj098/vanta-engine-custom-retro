"use client"

import React, { useEffect, useState } from 'react';
import { EngineProvider, useEngine } from '@/store/engine-store';
import { SubsystemManager } from '@/components/deck/SubsystemManager';
import { TerminalMatrix } from '@/components/deck/TerminalMatrix';
import { TelemetryMatrix } from '@/components/deck/TelemetryMatrix';
import { DiagnosticCore } from '@/components/deck/DiagnosticCore';
import { NetworkTopology } from '@/components/deck/NetworkTopology';
import { CommandBar } from '@/components/deck/CommandBar';
import { Crosshair, Shield, Activity, Radio, Cpu, Settings, Terminal, Box, Zap, Layers, Monitor, Binary } from 'lucide-react';
import { cn } from '@/lib/utils';

const ModeSwitcher = () => {
  const { state, setMode } = useEngine();
  const modes = [
    { id: 'build', label: 'Build', icon: Box },
    { id: 'system', label: 'System', icon: Cpu },
    { id: 'network', label: 'Network', icon: Radio },
    { id: 'terminal', label: 'Terminal', icon: Terminal },
    { id: 'diagnostic', label: 'Diagnostic', icon: Zap },
  ] as const;

  return (
    <nav className="flex items-center gap-px bg-white/5 p-px rounded-sm">
      {modes.map((mode) => (
        <button 
          key={mode.id}
          onClick={() => setMode(mode.id)}
          className={cn(
            "px-4 py-1.5 text-[9px] uppercase font-bold tracking-widest transition-all flex items-center gap-2 group",
            state.currentMode === mode.id 
              ? "text-primary bg-primary/10" 
              : "text-muted-foreground hover:text-white hover:bg-white/5"
          )}
        >
          <mode.icon className={cn(
            "w-3 h-3",
            state.currentMode === mode.id ? "text-primary" : "opacity-40"
          )} />
          {mode.label}
        </button>
      ))}
    </nav>
  );
}

const OperationalSurface = () => {
  const { state } = useEngine();

  const renderPrimary = () => {
    switch(state.currentMode) {
      case 'terminal':
        return <TerminalMatrix className="flex-1" />;
      case 'network':
        return <NetworkTopology className="flex-1" />;
      case 'system':
        return (
          <div className="flex-1 flex gap-2 overflow-hidden">
            <SubsystemManager />
            <TerminalMatrix className="flex-1" />
          </div>
        );
      case 'build':
        return (
          <div className="flex-1 flex gap-2 overflow-hidden">
            <TerminalMatrix className="flex-1" />
            <div className="w-[450px] border border-white/5 bg-black/40 rounded flex flex-col items-center justify-center text-center p-12">
              <div className="relative mb-6">
                <Monitor className="w-16 h-16 text-primary/20 animate-pulse" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Binary className="w-6 h-6 text-primary" />
                </div>
              </div>
              <h3 className="text-[12px] font-bold uppercase tracking-[0.4em] mb-4 text-primary">Preview Pipeline Active</h3>
              <div className="space-y-1 font-code text-[9px] text-muted-foreground tracking-widest">
                <p>SYNC_STATE: OK</p>
                <p>LATENCY: 12MS</p>
                <p>REFRESH_RATE: 60HZ</p>
              </div>
            </div>
          </div>
        );
      case 'diagnostic':
        return (
          <div className="flex-1 flex gap-2 overflow-hidden">
            <TerminalMatrix className="flex-1" />
            <DiagnosticCore />
          </div>
        );
      default:
        return <TerminalMatrix className="flex-1" />;
    }
  }

  return (
    <main className="flex-1 flex flex-col overflow-hidden p-2 gap-2 relative bg-black/20">
      {/* Hud Geometry */}
      <div className="absolute top-2 left-2 w-4 h-4 border-t border-l border-white/10 pointer-events-none" />
      <div className="absolute top-2 right-2 w-4 h-4 border-t border-r border-white/10 pointer-events-none" />
      <div className="absolute bottom-2 left-2 w-4 h-4 border-b border-l border-white/10 pointer-events-none" />
      <div className="absolute bottom-2 right-2 w-4 h-4 border-b border-r border-white/10 pointer-events-none" />
      
      <div className="flex-1 flex flex-col gap-2 relative z-10">
        {renderPrimary()}
        {state.currentMode !== 'terminal' && state.currentMode !== 'diagnostic' && (
          <div className="h-[32%] flex gap-2">
            <NetworkTopology className="w-[40%]" />
            <TelemetryMatrix />
          </div>
        )}
      </div>
    </main>
  );
}

const CyberdeckInternal = () => {
  const { state, boot } = useEngine();
  const [booting, setBooting] = useState(true);
  const [bootLogs, setBootLogs] = useState<string[]>([]);

  useEffect(() => {
    if (!state.isBooted) {
      const logs = [
        "Initializing VantaCore v4.5.0...",
        "Verifying terminal bus interface...",
        "Mounting subsystem execution layer...",
        "Restoring last known session state...",
        "Syncing machine telemetry...",
        "Machine sequence complete."
      ];
      
      let i = 0;
      const interval = setInterval(() => {
        if (i < logs.length) {
          setBootLogs(prev => [...prev, `[OK] ${logs[i]}`]);
          i++;
        } else {
          clearInterval(interval);
          setTimeout(() => {
            boot();
            setBooting(false);
          }, 500);
        }
      }, 300);
      
      return () => clearInterval(interval);
    }
  }, [state.isBooted, boot]);

  if (booting) {
    return (
      <div className="h-screen w-screen bg-[#020202] flex flex-col items-center justify-center relative overflow-hidden">
        <div className="crt-overlay" />
        <div className="scanline" />
        
        <div className="z-10 flex flex-col items-center gap-8 w-full max-w-md">
          <div className="relative">
            <Layers className="w-12 h-12 text-primary animate-[spin_4s_linear_infinite]" />
            <div className="absolute inset-0 bg-primary/20 blur-2xl animate-pulse" />
          </div>
          
          <div className="w-full bg-black/60 border border-white/5 p-6 rounded font-code text-[10px] space-y-1 text-muted-foreground h-48 overflow-hidden">
            <div className="text-primary font-bold mb-4 tracking-[0.2em] uppercase">Boot Sequence Alpha</div>
            {bootLogs.map((log, i) => (
              <div key={i} className="animate-in fade-in slide-in-from-left-2 duration-300">
                {log}
              </div>
            ))}
          </div>
          
          <div className="font-code text-[8px] text-muted-foreground/40 tracking-[0.8em] uppercase">
            System_Activation_Required
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#020202] text-foreground font-body relative">
      <div className="crt-overlay" />
      <div className="scanline" />
      
      <header className="h-14 border-b border-white/10 flex items-center justify-between px-6 bg-black/60 backdrop-blur-sm relative z-50">
        <div className="flex items-center gap-12">
          <div className="flex items-center gap-4 group cursor-crosshair">
            <div className="relative">
              <Crosshair className="w-5 h-5 text-primary group-hover:rotate-90 transition-transform duration-700" />
              <div className="absolute inset-0 bg-primary/20 blur-lg opacity-50 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="flex flex-col">
              <h1 className="text-[13px] font-bold tracking-[0.5em] uppercase leading-none">
                Vanta<span className="text-primary">Engine</span>
              </h1>
              <span className="text-[7px] text-muted-foreground tracking-[0.6em] uppercase mt-1 font-bold">Machine_ID: VT-450-X</span>
            </div>
          </div>
          <ModeSwitcher />
        </div>

        <div className="flex items-center gap-10">
          <div className="flex items-center gap-8 text-[9px] font-code uppercase tracking-widest text-muted-foreground">
            <div className="flex flex-col items-end">
              <span className="text-[7px] opacity-40">Uptime</span>
              <span className="text-white font-bold">{Math.floor(state.uptime / 60).toString().padStart(2, '0')}:{(state.uptime % 60).toString().padStart(2, '0')}</span>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[7px] opacity-40">Session</span>
              <span className="text-primary font-bold">ALPHA_SEC_1</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-green-500/5 border border-green-500/20 rounded-sm">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]" />
              <span className="text-green-500 font-bold">READY</span>
            </div>
          </div>
          <button className="p-2 text-muted-foreground hover:text-white transition-colors hover:bg-white/5 rounded-sm">
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      <OperationalSurface />
      <CommandBar />
    </div>
  );
}

export default function VantaCyberdeck() {
  return (
    <EngineProvider>
      <CyberdeckInternal />
    </EngineProvider>
  );
}
