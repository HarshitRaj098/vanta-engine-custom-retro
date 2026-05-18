"use client"

import React, { useEffect, useState } from 'react';
import { EngineProvider, useEngine } from '@/store/engine-store';
import { SubsystemManager } from '@/components/deck/SubsystemManager';
import { TerminalMatrix } from '@/components/deck/TerminalMatrix';
import { TelemetryMatrix } from '@/components/deck/TelemetryMatrix';
import { DiagnosticCore } from '@/components/deck/DiagnosticCore';
import { NetworkTopology } from '@/components/deck/NetworkTopology';
import { CommandBar } from '@/components/deck/CommandBar';
import { Crosshair, Shield, Activity, Radio, Cpu, Settings, Terminal, Box, Zap, Layers } from 'lucide-react';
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
            <div className="w-[400px] border border-white/5 bg-black/40 rounded-lg p-6 flex flex-col items-center justify-center text-center">
              <Box className="w-12 h-12 text-primary opacity-20 mb-4 animate-pulse" />
              <h3 className="text-[11px] font-bold uppercase tracking-[0.3em] mb-2 text-primary">Preview Pipeline Active</h3>
              <p className="text-[9px] font-medium tracking-widest text-muted-foreground leading-relaxed">
                ROUTING_TO_VIRTUAL_DOM<br/>
                SYNC_DELAY: 14ms
              </p>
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
      <div className="h-[30%] flex gap-2">
        {state.currentMode !== 'network' && <NetworkTopology />}
        <TelemetryMatrix />
      </div>
    );
  }

  return (
    <main className="flex-1 flex flex-col overflow-hidden p-2 gap-2 relative">
      {/* Background HUD Grid */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none z-0">
        <div className="grid grid-cols-12 h-full gap-px bg-white/50" />
      </div>
      
      <div className="flex-1 flex flex-col gap-2 relative z-10">
        {renderPrimary()}
        {renderSecondary()}
      </div>
    </main>
  );
}

const CyberdeckInternal = () => {
  const { state, boot } = useEngine();
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    if (!state.isBooted) {
      const timer = setTimeout(() => {
        boot();
        setBooting(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [state.isBooted, boot]);

  if (booting) {
    return (
      <div className="h-screen w-screen bg-black flex flex-col items-center justify-center gap-6">
        <div className="relative">
          <Layers className="w-10 h-10 text-primary animate-[spin_3s_linear_infinite]" />
          <div className="absolute inset-0 bg-primary/20 blur-xl animate-pulse" />
        </div>
        <div className="flex flex-col items-center gap-2">
          <div className="font-code text-[10px] text-primary tracking-[0.8em] uppercase animate-pulse">
            VantaEngine_Core_Initializing
          </div>
          <div className="w-48 h-[1px] bg-white/10 overflow-hidden">
            <div className="h-full bg-primary animate-[scanline_2s_linear_infinite]" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#020202] text-foreground font-body selection:bg-primary selection:text-primary-foreground">
      <header className="h-14 border-b border-white/5 flex items-center justify-between px-6 bg-black/80 backdrop-blur-md relative z-50">
        <div className="flex items-center gap-10">
          <div className="flex items-center gap-3 group cursor-crosshair">
            <div className="relative">
              <Crosshair className="w-5 h-5 text-primary transition-transform group-hover:rotate-90 duration-500" />
              <div className="absolute inset-0 bg-primary/30 blur-md opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="flex flex-col">
              <h1 className="text-sm font-bold tracking-[0.4em] uppercase font-headline leading-none">
                Vanta<span className="text-primary">Engine</span>
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[7px] text-muted-foreground tracking-[0.4em] uppercase font-bold">Cyberdeck_OS v4.5.0</span>
                <span className="w-1 h-1 rounded-full bg-green-500 shadow-[0_0_5px_rgba(34,197,94,0.5)]" />
              </div>
            </div>
          </div>
          <ModeSwitcher />
        </div>

        <div className="flex items-center gap-8">
          <div className="flex items-center gap-6 text-[9px] font-code uppercase tracking-widest">
            <div className="flex flex-col items-end opacity-60">
              <span className="text-muted-foreground">LATENCY</span>
              <span className="text-white font-bold">4ms</span>
            </div>
            <div className="flex flex-col items-end opacity-60">
              <span className="text-muted-foreground">SESSION_ID</span>
              <span className="text-primary font-bold">VT-{state.uptime.toString().padStart(4, '0')}</span>
            </div>
            <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/20 px-2 py-1 rounded">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              <span className="text-green-500 font-bold">STABLE</span>
            </div>
          </div>
          <button className="p-2 text-muted-foreground hover:text-primary transition-colors hover:bg-white/5 rounded-full">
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
