
"use client"

import React, { useEffect, useState } from 'react';
import { EngineProvider, useEngine } from '@/store/engine-store';
import { LeftDock } from '@/components/deck/LeftDock';
import { TopBar } from '@/components/deck/TopBar';
import { BottomTerminal } from '@/components/deck/BottomTerminal';
import { MainWorkspace } from '@/components/deck/MainWorkspace';
import { Layers } from 'lucide-react';

const CyberdeckInternal = () => {
  const { state, boot } = useEngine();
  const [booting, setBooting] = useState(true);
  const [bootLogs, setBootLogs] = useState<string[]>([]);

  useEffect(() => {
    if (!state.isBooted) {
      const logs = [
        "Initializing VantaCore Subsystem...",
        "Verifying terminal bus interface...",
        "Mounting execution layer...",
        "Restoring machine state...",
        "Syncing telemetry matrix...",
        "Machine sequence READY."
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
      }, 250);
      
      return () => clearInterval(interval);
    }
  }, [state.isBooted, boot]);

  if (booting) {
    return (
      <div className="h-screen w-screen bg-[#020202] flex flex-col items-center justify-center relative overflow-hidden">
        <div className="crt-overlay" />
        <div className="scanline" />
        <div className="z-10 flex flex-col items-center gap-8 w-full max-w-md">
          <Layers className="w-12 h-12 text-primary animate-[spin_4s_linear_infinite]" />
          <div className="w-full bg-black/60 border border-white/5 p-6 rounded font-code text-[10px] space-y-1 text-muted-foreground h-48">
            <div className="text-primary font-bold mb-4 tracking-[0.2em] uppercase">Boot Sequence Alpha</div>
            {bootLogs.map((log, i) => (
              <div key={i} className="animate-in fade-in slide-in-from-left-2 duration-300">
                {log}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#050505] text-foreground font-body relative">
      <div className="crt-overlay" />
      <div className="scanline" />
      
      <TopBar />

      <div className="flex-1 flex overflow-hidden">
        <LeftDock />
        <MainWorkspace />
      </div>

      <BottomTerminal />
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
