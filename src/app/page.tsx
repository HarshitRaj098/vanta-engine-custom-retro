"use client"

import React, { useEffect, useState } from 'react';
import { EngineProvider, useEngine } from '@/store/engine-store';
import { LeftDock } from '@/components/deck/LeftDock';
import { TopBar } from '@/components/deck/TopBar';
import { BottomTerminal } from '@/components/deck/BottomTerminal';
import { MainWorkspace } from '@/components/deck/MainWorkspace';
import { Cpu, Binary, Shield, Zap } from 'lucide-react';

const CyberdeckInternal = () => {
  const { state, boot } = useEngine();
  const [booting, setBooting] = useState(true);
  const [bootLogs, setBootLogs] = useState<string[]>([]);

  useEffect(() => {
    if (!state.isBooted) {
      const logs = [
        "VANTA_CORE: INITIALIZING",
        "PTY_BUS: SCANNING_PORTS",
        "SUPERVISOR: MOUNTING_UNITS",
        "TELEMETRY: CALIBRATING_SENSORS",
        "REGISTRY: RESTORING_MACHINE_STATE",
        "VANTA_OS: SYSTEM_READY"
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
          }, 800);
        }
      }, 350);
      
      return () => clearInterval(interval);
    } else {
      setBooting(false);
    }
  }, [state.isBooted, boot]);

  if (booting) {
    return (
      <div className="h-screen w-screen bg-[#020202] flex flex-col items-center justify-center relative overflow-hidden font-code">
        <div className="crt-overlay" />
        <div className="scanline" />
        
        <div className="z-10 flex flex-col items-center gap-12 w-full max-w-sm">
          <div className="relative group">
            <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full scale-150 animate-pulse" />
            <div className="relative w-16 h-16 border-2 border-primary/40 flex items-center justify-center bg-black/40 rotate-45 group-hover:rotate-180 transition-transform duration-1000">
               <Cpu className="w-8 h-8 text-primary -rotate-45" />
            </div>
          </div>

          <div className="w-full bg-black/80 border border-white/5 p-6 rounded-sm space-y-2 text-[10px] h-60 overflow-hidden relative hud-border">
            <div className="text-primary font-bold mb-4 tracking-[0.3em] uppercase border-b border-primary/20 pb-2 flex items-center justify-between">
              <span>Boot Sequence Alpha</span>
              <Shield className="w-3 h-3 animate-pulse" />
            </div>
            
            <div className="space-y-1.5 terminal-scroll overflow-auto h-40">
              {bootLogs.map((log, i) => (
                <div key={i} className="animate-in fade-in slide-in-from-left-2 duration-300 flex items-center gap-3">
                  <span className="text-white/20">{(i + 1).toString().padStart(2, '0')}</span>
                  <span className="text-muted-foreground">{log}</span>
                </div>
              ))}
              {bootLogs.length > 0 && bootLogs.length < 6 && (
                <div className="flex items-center gap-2 text-primary animate-pulse">
                   <Binary className="w-3 h-3" />
                   <span>PROCESSING...</span>
                </div>
              )}
            </div>
            
            <div className="absolute bottom-4 left-6 right-6 h-1 bg-white/5 rounded-full overflow-hidden">
               <div className="h-full bg-primary transition-all duration-300" style={{ width: `${(bootLogs.length / 6) * 100}%` }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#050505] text-foreground font-body relative animate-in fade-in duration-1000">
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