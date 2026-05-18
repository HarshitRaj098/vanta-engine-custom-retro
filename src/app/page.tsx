"use client"

import React from 'react';
import { EngineProvider } from '@/store/engine-store';
import { RuntimeManager } from '@/components/engine/RuntimeManager';
import { TerminalBus } from '@/components/engine/TerminalBus';
import { PreviewSystem } from '@/components/engine/PreviewSystem';
import { HealthMatrix } from '@/components/engine/HealthMatrix';
import { Zap, Shield, Cpu, Binary, LayoutDashboard, Settings, Bell } from 'lucide-react';

export default function VantaEnginePage() {
  return (
    <EngineProvider>
      <div className="flex flex-col h-screen overflow-hidden bg-background text-foreground font-body">
        
        {/* Top Navigation Bar */}
        <header className="h-14 border-b border-white/5 flex items-center justify-between px-6 bg-black/40 relative z-50">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2.5 group cursor-pointer">
              <div className="relative">
                <Zap className="w-6 h-6 text-primary fill-primary/20 group-hover:scale-110 transition-transform" />
                <div className="absolute inset-0 bg-primary/20 blur-xl animate-pulse" />
              </div>
              <h1 className="text-lg font-bold tracking-tighter uppercase font-headline">
                Vanta<span className="text-primary">Engine</span>
                <span className="ml-2 px-1.5 py-0.5 bg-accent/20 text-accent text-[8px] tracking-[0.2em] align-top rounded border border-accent/30">CORE.OS</span>
              </h1>
            </div>

            <nav className="hidden md:flex items-center gap-1">
              {[
                { label: 'Workspaces', icon: LayoutDashboard },
                { label: 'Runtimes', icon: Cpu },
                { label: 'Security', icon: Shield },
                { label: 'Protocols', icon: Binary },
              ].map((item, idx) => (
                <button 
                  key={idx} 
                  className="px-4 py-2 text-[10px] uppercase font-bold tracking-widest text-muted-foreground hover:text-white hover:bg-white/5 rounded transition-all flex items-center gap-2"
                >
                  <item.icon className="w-3.5 h-3.5 opacity-50" />
                  {item.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 pr-4 border-r border-white/10 text-[9px] uppercase font-bold text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                System Nominal
              </span>
              <span>v.2.0.4-beta</span>
            </div>
            <button className="p-2 text-muted-foreground hover:text-white transition-colors">
              <Bell className="w-4 h-4" />
            </button>
            <button className="p-2 text-muted-foreground hover:text-white transition-colors">
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 flex overflow-hidden">
          <RuntimeManager />
          
          <div className="flex-1 flex flex-col min-w-0">
            <TerminalBus />
            <HealthMatrix />
          </div>

          <PreviewSystem />
        </main>

        {/* Status Bar / Machine Event Bus Log */}
        <footer className="h-8 border-t border-white/5 bg-black/60 flex items-center justify-between px-4 text-[9px] font-code uppercase tracking-widest text-muted-foreground">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="text-primary font-bold">EVENT_BUS</span>
              <span className="w-1 h-3 bg-white/10" />
              <span className="animate-pulse">Awaiting incoming signals...</span>
            </div>
            <div className="flex items-center gap-4">
              <span>LATENCY: 12MS</span>
              <span>UPLINK: 4.2GB/S</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-accent font-bold">
              <div className="w-1.5 h-1.5 rounded-full bg-accent" />
              AI_SYNC_ACTIVE
            </div>
            <span>NODE_VERSION: v22.1.0</span>
          </div>
        </footer>
      </div>
    </EngineProvider>
  );
}
