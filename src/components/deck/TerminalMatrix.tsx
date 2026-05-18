"use client"

import React, { useEffect, useRef } from 'react';
import { useEngine } from '@/store/engine-store';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Terminal as TerminalIcon, ShieldAlert, Cpu, Share2, Maximize2, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export const TerminalMatrix = ({ className }: { className?: string }) => {
  const { state, kill } = useEngine();
  const activeProc = state.activeProcessId ? state.processes[state.activeProcessId] : null;
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (viewportRef.current) {
      viewportRef.current.scrollTop = viewportRef.current.scrollHeight;
    }
  }, [activeProc?.stdout, activeProc?.stderr]);

  if (!activeProc) {
    return (
      <div className={cn("flex-1 bg-black/40 rounded-lg border border-dashed border-white/10 flex flex-col items-center justify-center text-muted-foreground m-0 group hover:border-primary/30 transition-all", className)}>
        <TerminalIcon className="w-12 h-12 mb-4 opacity-5 group-hover:opacity-20 group-hover:text-primary transition-all" />
        <p className="font-headline tracking-[0.3em] text-[10px] uppercase font-bold opacity-30 text-center">
          Awaiting Subsystem Mount<br/>
          <span className="text-[8px] opacity-60">Spawn a runtime to initialize terminal bus</span>
        </p>
      </div>
    );
  }

  return (
    <div className={cn("flex-1 flex flex-col bg-[#050505] border border-white/10 rounded-lg overflow-hidden relative group", className)}>
      {/* HUD Scanline Overlay */}
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.03),rgba(0,255,0,0.01),rgba(0,0,255,0.03))] bg-[length:100%_2px,3px_100%] opacity-20 z-10" />
      
      {/* Terminal Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-black/80 border-b border-white/5 z-20">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Cpu className="w-3 h-3 text-primary" />
            <span className="text-[10px] uppercase tracking-widest font-bold text-primary">CORE_SHELL::{activeProc.name}</span>
          </div>
          <div className="h-3 w-px bg-white/10" />
          <div className="flex items-center gap-2">
            <Share2 className="w-3 h-3 text-accent" />
            <span className="text-[10px] uppercase font-bold text-accent">PORT:{activeProc.port || 'VIRTUAL'}</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <div className={cn("w-1.5 h-1.5 rounded-full shadow-[0_0_8px]", activeProc.status === 'running' ? "bg-green-500 shadow-green-500/50 animate-pulse" : "bg-red-500 shadow-red-500/50")} />
            <span className="text-[9px] uppercase font-bold text-muted-foreground">{activeProc.status}</span>
          </div>
          <button onClick={() => kill(activeProc.pid)} className="p-1 hover:text-destructive transition-colors opacity-40 hover:opacity-100">
            <XCircle className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <ScrollArea className="flex-1 p-4 bg-black/20" viewportRef={viewportRef}>
        <div className="font-code text-[11px] leading-relaxed selection:bg-primary selection:text-primary-foreground">
          {activeProc.stdout.map((line, i) => (
            <div key={`out-${i}`} className="flex gap-4 group/line">
              <span className="text-[9px] text-muted-foreground/20 select-none w-10 text-right font-code tracking-tighter">{(i + 1).toString().padStart(4, '0')}</span>
              <span className="text-white/80 whitespace-pre-wrap">{line}</span>
            </div>
          ))}
          {activeProc.stderr.map((line, i) => (
            <div key={`err-${i}`} className="flex gap-4 group/line text-destructive bg-destructive/5 px-2 -mx-2">
              <span className="text-[9px] text-destructive/30 select-none w-10 text-right font-code tracking-tighter">{(i + 1).toString().padStart(4, '0')}</span>
              <span className="whitespace-pre-wrap flex items-center gap-2">
                <ShieldAlert className="w-3 h-3" />
                {line}
              </span>
            </div>
          ))}
          {activeProc.status === 'running' && (
            <div className="flex gap-4 mt-2">
              <span className="text-[9px] text-primary/30 select-none w-10 text-right font-code">{'>'}</span>
              <span className="w-2 h-4 bg-primary/40 animate-pulse" />
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Footer Metrics Overlay */}
      <div className="h-6 bg-black/60 border-t border-white/5 flex items-center justify-between px-4 z-20">
        <div className="flex gap-4 items-center">
          <span className="text-[8px] font-bold text-muted-foreground uppercase">Buffer: {activeProc.stdout.length} Lines</span>
          <span className="text-[8px] font-bold text-muted-foreground uppercase">Encoding: UTF-8</span>
        </div>
        <span className="text-[8px] font-code text-primary/60 uppercase">Uptime: {((Date.now() - activeProc.startTime) / 1000).toFixed(0)}s</span>
      </div>
    </div>
  );
};
