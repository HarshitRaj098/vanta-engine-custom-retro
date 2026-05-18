"use client"

import React from 'react';
import { EngineProvider } from '@/store/engine-store';
import { SubsystemManager } from '@/components/deck/SubsystemManager';
import { TerminalMatrix } from '@/components/deck/TerminalMatrix';
import { TelemetryMatrix } from '@/components/deck/TelemetryMatrix';
import { DiagnosticCore } from '@/components/deck/DiagnosticCore';
import { NetworkTopology } from '@/components/deck/NetworkTopology';
import { CommandBar } from '@/components/deck/CommandBar';
import { Crosshair, Shield, Activity, Radio, Cpu, Settings } from 'lucide-react';

export default function VantaCyberdeck() {
  return (
    <EngineProvider>
      <div className="flex flex-col h-screen overflow-hidden bg-[#020202] text-foreground font-body selection:bg-primary selection:text-primary-foreground">
        
        {/* Tactical Header */}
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

            <nav className="flex items-center gap-0.5">
              {[
                { label: 'Subsystems', icon: Cpu },
                { label: 'Network', icon: Radio },
                { label: 'Security', icon: Shield },
                { label: 'Telemetry', icon: Activity },
              ].map((item, idx) => (
                <button 
                  key={idx} 
                  className="px-4 py-1 text-[9px] uppercase font-bold tracking-widest text-muted-foreground hover:text-white hover:bg-white/5 rounded-sm transition-all flex items-center gap-2 group border border-transparent hover:border-white/10"
                >
                  <item.icon className="w-3 h-3 opacity-40 group-hover:opacity-100 group-hover:text-primary transition-all" />
                  {item.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-4 text-[9px] font-code uppercase tracking-widest text-muted-foreground">
              <span className="flex items-center gap-1.5 text-green-500 font-bold">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
                LINK_STABLE
              </span>
              <span className="opacity-50">LATENCY: 8ms</span>
            </div>
            <button className="p-2 text-muted-foreground hover:text-primary transition-colors">
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Operational Grid */}
        <main className="flex-1 flex overflow-hidden p-2 gap-2">
          {/* Left Wing: Subsystem Control */}
          <SubsystemManager />
          
          {/* Center Core: Operational Surface */}
          <div className="flex-1 flex flex-col min-w-0 gap-2">
            <TerminalMatrix />
            <div className="h-1/3 flex gap-2">
              <NetworkTopology />
              <TelemetryMatrix />
            </div>
          </div>

          {/* Right Wing: Diagnostic Coprocessor */}
          <DiagnosticCore />
        </main>

        <CommandBar />
      </div>
    </EngineProvider>
  );
}
