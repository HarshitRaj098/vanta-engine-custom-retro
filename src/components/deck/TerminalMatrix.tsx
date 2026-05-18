"use client"

import React, { useEffect, useRef } from 'react';
import { useEngine } from '@/store/engine-store';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Terminal as TerminalIcon, ShieldAlert, Cpu, XCircle } from 'lucide-react';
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
      <div className={cn("flex-1 bg-black flex flex-col items-center justify-center text-muted-foreground/20 m-0", className)}>
        <TerminalIcon className="w-10 h-10 mb-4 opacity-5" />
        <p className="tracking-[0.5em] text-[8px] uppercase font-bold opacity-30 text-center leading-relaxed">
          Select Unit to Attach<br/>
          <span className="text-[7px] opacity-20 font-code font-normal">Awaiting operational session</span>
        </p>
      </div>
    );
  }

  return (
    <div className={cn("flex-1 flex flex-col bg-black overflow-hidden relative group", className)}>
      {/* Terminal Header */}
      <div className="flex items-center justify-between px-4 py-1.5 bg-white/[0.02] border-b border-white/5 z-20">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Cpu className="w-2.5 h-2.5 text-primary/40" />
            <span className="text-[8px] uppercase tracking-widest font-bold text-primary/60">{activeProc.name}</span>
          </div>
          <div className="h-2 w-px bg-white/5" />
          <div className="flex items-center gap-2">
            <span className="text-[8px] uppercase font-bold text-muted-foreground/20">ID:{activeProc.pid}</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <div className={cn("w-1 h-1 rounded-full", activeProc.status === 'running' ? "bg-green-500/40 animate-pulse" : "bg-red-500/40")} />
            <span className="text-[7px] uppercase font-bold text-muted-foreground/40">
              {activeProc.status === 'running' ? 'Active' : 'Offline'}
            </span>
          </div>
          <button onClick={() => kill(activeProc.pid)} className="p-0.5 hover:text-destructive transition-colors opacity-10 hover:opacity-100">
            <XCircle className="w-3 h-3" />
          </button>
        </div>
      </div>

      <ScrollArea className="flex-1 p-4" viewportRef={viewportRef}>
        <div className="font-code text-[10px] leading-6 selection:bg-primary/20 selection:text-white">
          {activeProc.stdout.map((line, i) => (
            <div key={`out-${i}`} className="flex gap-4 group/line">
              <span className="text-[8px] text-muted-foreground/10 select-none w-8 text-right font-code tracking-tighter">{(i + 1).toString().padStart(4, '0')}</span>
              <span className={cn(
                "whitespace-pre-wrap transition-colors",
                line.startsWith('[READY]') || line.startsWith('[SYSTEM]') ? "text-primary/40" : "text-white/40 group-hover/line:text-white/90"
              )}>
                {line}
              </span>
            </div>
          ))}
          {activeProc.stderr.map((line, i) => (
            <div key={`err-${i}`} className="flex gap-4 text-destructive/60 bg-destructive/5 px-2 -mx-2">
              <span className="text-[8px] text-destructive/20 select-none w-8 text-right font-code tracking-tighter">{(i + 1).toString().padStart(4, '0')}</span>
              <span className="whitespace-pre-wrap flex items-center gap-2">
                <ShieldAlert className="w-2.5 h-2.5" />
                {line}
              </span>
            </div>
          ))}
          {activeProc.status === 'running' && (
            <div className="flex gap-4 mt-2">
              <span className="text-[8px] text-primary/10 select-none w-8 text-right font-code">{'>'}</span>
              <span className="w-1.5 h-3 bg-primary/10 animate-pulse" />
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
};