"use client"

import React, { useEffect, useRef } from 'react';
import { useEngine } from '@/store/engine-store';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Terminal as TerminalIcon, ShieldAlert } from 'lucide-react';
import { cn } from '@/lib/utils';

export const TerminalBus = () => {
  const { state } = useEngine();
  const activeProc = state.activeProcessId ? state.processes[state.activeProcessId] : null;
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (viewportRef.current) {
      viewportRef.current.scrollTop = viewportRef.current.scrollHeight;
    }
  }, [activeProc?.stdout, activeProc?.stderr]);

  if (!activeProc) {
    return (
      <div className="flex-1 bg-black/40 flex flex-col items-center justify-center text-muted-foreground border border-dashed border-muted m-4 rounded-lg">
        <TerminalIcon className="w-12 h-12 mb-4 opacity-20" />
        <p className="font-headline tracking-widest text-xs uppercase">No Active Process Bus</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-[#050505] relative overflow-hidden group">
      {/* Scanline Effect */}
      <div className="absolute inset-0 pointer-events-none glitch-overlay opacity-30 z-10" />
      
      <div className="flex items-center justify-between px-4 py-2 bg-black/60 border-b border-white/5 z-20">
        <div className="flex items-center gap-2">
          <TerminalIcon className="w-3 h-3 text-accent" />
          <span className="text-[10px] uppercase tracking-widest font-bold text-accent">Terminal Output :: {activeProc.name}</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <div className={cn("w-1.5 h-1.5 rounded-full", activeProc.status === 'running' ? "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)] animate-pulse" : "bg-red-500")} />
            <span className="text-[9px] uppercase font-bold text-muted-foreground">{activeProc.status}</span>
          </div>
          <span className="text-[9px] font-code text-muted-foreground">PID: {activeProc.pid}</span>
        </div>
      </div>

      <ScrollArea className="flex-1 p-4" viewportRef={viewportRef}>
        <div className="font-code text-xs leading-relaxed">
          {activeProc.stdout.map((line, i) => (
            <div key={`out-${i}`} className="flex gap-4 group/line">
              <span className="text-[10px] text-muted-foreground/30 select-none w-8 text-right font-code">{(i + 1).toString().padStart(3, '0')}</span>
              <span className="text-white/80 whitespace-pre-wrap">{line}</span>
            </div>
          ))}
          {activeProc.stderr.map((line, i) => (
            <div key={`err-${i}`} className="flex gap-4 group/line text-destructive">
              <span className="text-[10px] text-destructive/30 select-none w-8 text-right font-code">{(i + 1).toString().padStart(3, '0')}</span>
              <span className="whitespace-pre-wrap flex items-center gap-2">
                <ShieldAlert className="w-3 h-3" />
                {line}
              </span>
            </div>
          ))}
          {activeProc.status === 'running' && (
            <div className="flex gap-4 animate-pulse mt-2">
              <span className="text-[10px] text-accent/30 select-none w-8 text-right font-code">{'>'}</span>
              <span className="w-2 h-4 bg-accent/40" />
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
};
