"use client"

import React, { useEffect, useRef } from 'react';
import { useEngine } from '@/store/engine-store';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Terminal as TerminalIcon, ShieldAlert, Cpu, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * TERMINAL MATRIX - STILLNESS PHASE
 * High-density data stream with absolute visual silence.
 */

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
      <div className={cn("flex-1 bg-black flex flex-col items-center justify-center text-white/[0.02] m-0", className)}>
        <TerminalIcon className="w-8 h-8 mb-6 opacity-[0.02]" />
        <p className="tracking-[0.6em] text-[7px] uppercase font-bold text-center leading-relaxed">
          Awaiting Operational Signal
        </p>
      </div>
    );
  }

  return (
    <div className={cn("flex-1 flex flex-col bg-black overflow-hidden relative group", className)}>
      {/* Terminal Header */}
      <div className="flex items-center justify-between px-4 h-7 bg-white/[0.005] border-b border-white/[0.005] z-20">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Cpu className="w-2 h-2 text-primary/10" />
            <span className="text-[7px] uppercase tracking-[0.3em] font-bold text-primary/40">{activeProc.name}</span>
          </div>
          <div className="h-1.5 w-px bg-white/[0.01]" />
          <div className="flex items-center gap-2">
            <span className="text-[7px] uppercase font-bold text-white/5">ID:{activeProc.pid}</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <div className={cn("w-1 h-1 rounded-full", activeProc.status === 'running' ? "bg-green-500/10" : "bg-red-500/10")} />
            <span className="text-[6px] uppercase font-bold text-white/10 tracking-widest">
              {activeProc.status === 'running' ? 'Active' : 'Offline'}
            </span>
          </div>
          <button onClick={() => kill(activeProc.pid)} className="p-0.5 hover:text-destructive transition-colors opacity-5 hover:opacity-40">
            <XCircle className="w-2.5 h-2.5" />
          </button>
        </div>
      </div>

      <ScrollArea className="flex-1 p-6" viewportRef={viewportRef}>
        <div className="font-code text-[9px] leading-relaxed selection:bg-primary/10 selection:text-white">
          {activeProc.stdout.map((line, i) => (
            <div key={`out-${i}`} className="flex gap-6 mb-0.5">
              <span className="text-[7px] text-white/[0.02] select-none w-8 text-right font-code tracking-tighter">{(i + 1).toString().padStart(4, '0')}</span>
              <span className={cn(
                "whitespace-pre-wrap transition-colors",
                line.startsWith('[READY]') || line.startsWith('[SYSTEM]') ? "text-primary/30" : "text-white/30"
              )}>
                {line}
              </span>
            </div>
          ))}
          {activeProc.stderr.map((line, i) => (
            <div key={`err-${i}`} className="flex gap-6 text-destructive/40 bg-destructive/[0.01] px-2 -mx-2 mb-0.5">
              <span className="text-[7px] text-destructive/[0.1] select-none w-8 text-right font-code tracking-tighter">{(i + 1).toString().padStart(4, '0')}</span>
              <span className="whitespace-pre-wrap flex items-center gap-2">
                <ShieldAlert className="w-2 h-2" />
                {line}
              </span>
            </div>
          ))}
          {activeProc.status === 'running' && (
            <div className="flex gap-6 mt-4">
              <span className="text-[7px] text-primary/[0.05] select-none w-8 text-right font-code">{'>'}</span>
              <span className="w-1 h-3 bg-primary/[0.05] animate-pulse" />
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
};
