"use client"

import React, { useEffect } from 'react';
import { EngineProvider, useEngine } from '@/store/engine-store';
import { SubsystemManager } from '@/components/deck/SubsystemManager';
import { TerminalMatrix } from '@/components/deck/TerminalMatrix';
import { TelemetryMatrix } from '@/components/deck/TelemetryMatrix';
import { DiagnosticCore } from '@/components/deck/DiagnosticCore';
import { NetworkTopology } from '@/components/deck/NetworkTopology';
import { CommandBar } from '@/components/deck/CommandBar';
import { Crosshair, Shield, Activity, Radio, Cpu, Settings, Terminal, Box, Zap } from 'lucide-react';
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
    <nav className="flex items-center gap-0.5">
      {modes.map((mode) => (
        <button 
          key={mode.id}
          onClick={() => setMode(mode.id)}
          className={cn(
            "px-4 py-1 text-[9px] uppercase font-bold tracking-widest transition-all flex items-center gap-2 group border border-transparent",
            state.currentMode === mode.id 
              ? "text-primary bg-primary/10 border-primary/20" 
              : "text-muted-foreground hover:text-white hover:bg-white/5"
          )}
        >
          <mode.icon className={cn(
            "w-3 h-3 transition-all",
            state.currentMode === mode.id ? "opacity-100 text-primary" : "opacity-40 group-hover:opacity-100"
          )} />
          {mode.label}
        </button>
      ))}
    </nav>
  );
}

const OperationalSurface = () => {
  const { state } = useEngine();

  // Mode-based rendering logic
  const renderPrimary = () => {
    switch(state.currentMode) {
      case 'terminal':
        return <TerminalMatrix className="flex-1" />;
      case 'network':
        return <NetworkTopology className="flex-1" />;
      case 'system':
        return (
          <div className="flex-1 flex gap-2">
            <SubsystemManager />
            <TerminalMatrix className="flex-1" />
          </div>
        );
      case 'build':
        return (
          <div className="flex-1 flex gap-2">
            <TerminalMatrix className="flex-1" />
            <div className="w-[400px] border border-white/5 bg-black/40 rounded-lg p-4 flex flex-col items-center justify-center">
              <Box className="w-12 h-12 text-primary opacity-20 mb-4" />
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Preview Subsystem Offline</p>
            </div>
          </div>
        );
      case 'diagnostic':
        return (
          <div className="flex-1 flex gap-2">
            <TerminalMatrix className="flex-1" />
            <DiagnosticCore />
          </div>
        );
      default:
        return <TerminalMatrix className="flex-1" />;
    }
  }

  const renderSecondary = () => {
    if (state.currentMode === 'terminal' || state.currentMode === 'diagnostic') return null;
    return (
      <div className="h-1/3 flex gap-2">
        {state.currentMode !== 'network' && <NetworkTopology />}
        <TelemetryMatrix />
      </div>
    );
  }

  return (
    <main className="flex-1 flex flex-col overflow-hidden p-2 gap-2">
      {renderPrimary()}
      {renderSecondary()}
    </main>
  );
}

const CyberdeckInternal = () => {
  const { state, boot } = useEngine();

  useEffect(() => {
    if (!state.isBooted) {
      setTimeout(boot, 1000);
    }
  }, [state.isBooted, boot]);

  if (!state.isBooted) {
    return (
      <div className="h-screen w-screen bg-black flex flex-col items-center justify-center gap-4">
        <Zap className="w-8 h-8 text-primary animate-pulse" />
        <div className="font-code text-[10px] text-primary tracking-[0.5em] uppercase animate-pulse">
          Initializing VantaEngine...
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#020202] text-foreground font-body selection:bg-primary selection:text-primary-foreground">
      <header className="h-12 border-b border-white/5 flex items-center justify-between px-6 bg-black/80 backdrop-blur-md relative z-50">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Crosshair className="w-5 h-5 text-primary animate-[spin_4s_linear_infinite]" />
              <div className="absolute inset-0 bg-primary/20 blur-lg animate-pulse" />
            </div>
            <div className="flex flex-col">
              <h1 className="text-sm font-bold tracking-[0.3em] uppercase font-headline leading-none">
                Vanta<span className="text-primary">Engine</span>
              </h1>
              <span className="text-[7px] text-muted-foreground tracking-[0.4em] uppercase font-bold">Cyberdeck OS v4.2.0</span>
            </div>
          </div>
          <ModeSwitcher />
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-4 text-[9px] font-code uppercase tracking-widest text-muted-foreground">
            <span className="flex items-center gap-1.5 text-green-500 font-bold">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
              LINK_STABLE
            </span>
            <span className="opacity-50">NODE_LATENCY: 4ms</span>
          </div>
          <button className="p-2 text-muted-foreground hover:text-primary transition-colors">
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
