"use client"

import React from 'react';
import { useEngine } from '@/store/engine-store';
import { Button } from '@/components/ui/button';
import { RuntimeType } from '@/lib/engine/types';
import { Play, Square, RefreshCcw, Boxes, Terminal, Cpu, FileCode } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';

const RUNTIME_CONFIG: Record<RuntimeType, { icon: any; color: string; label: string }> = {
  node: { icon: Cpu, color: 'text-green-500', label: 'Node.js' },
  python: { icon: Terminal, color: 'text-blue-400', label: 'Python' },
  go: { icon: Boxes, color: 'text-cyan-400', label: 'Go' },
  java: { icon: Boxes, color: 'text-orange-500', label: 'Java' },
  react: { icon: FileCode, color: 'text-sky-400', label: 'React' },
};

export const RuntimeManager = () => {
  const { state, spawn, kill, setActive } = useEngine();

  const handleSpawn = (type: RuntimeType) => {
    const names = ['AuthServer', 'DataPipeline', 'FrontendPreview', 'WorkerPool', 'LogAggregator'];
    spawn(type, `${names[Math.floor(Math.random() * names.length)]}-${type}`);
  };

  return (
    <div className="w-[320px] bg-card border-r border-white/5 flex flex-col">
      <div className="p-4 border-b border-white/5 bg-black/20">
        <h2 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-4">Core Runtimes</h2>
        <div className="grid grid-cols-2 gap-2">
          {(['node', 'python', 'go', 'react'] as RuntimeType[]).map(type => {
            const Config = RUNTIME_CONFIG[type];
            return (
              <Button
                key={type}
                variant="outline"
                size="sm"
                onClick={() => handleSpawn(type)}
                className="justify-start gap-2 h-9 border-white/5 hover:bg-white/5 bg-black/40 group overflow-hidden relative"
              >
                <div className="absolute inset-0 bg-primary/5 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                <Config.icon className={cn("w-3.5 h-3.5 relative z-10", Config.color)} />
                <span className="text-[10px] uppercase font-bold relative z-10">{Config.label}</span>
              </Button>
            );
          })}
        </div>
      </div>

      <div className="p-3 border-b border-white/5 bg-black/10">
        <h2 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Execution Graph</h2>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {Object.values(state.processes).map((proc) => {
            const Config = RUNTIME_CONFIG[proc.type];
            const isActive = state.activeProcessId === proc.pid;

            return (
              <div
                key={proc.pid}
                onClick={() => setActive(proc.pid)}
                className={cn(
                  "group relative p-3 rounded cursor-pointer transition-all border border-transparent",
                  isActive ? "bg-primary/10 border-primary/30" : "hover:bg-white/5"
                )}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "p-2 rounded-sm bg-black/40 transition-colors",
                      isActive ? "text-primary shadow-[0_0_15px_rgba(26,128,255,0.2)]" : "text-muted-foreground group-hover:text-foreground"
                    )}>
                      <Config.icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold leading-none mb-1">{proc.name}</h4>
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] uppercase font-bold text-muted-foreground">{proc.type}</span>
                        <span className="w-1 h-1 rounded-full bg-white/20" />
                        <span className="text-[9px] font-code text-muted-foreground">PID: {proc.pid}</span>
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 text-muted-foreground hover:text-destructive"
                    onClick={(e) => {
                      e.stopPropagation();
                      kill(proc.pid);
                    }}
                  >
                    <Square className="w-3 h-3 fill-current" />
                  </Button>
                </div>
                
                {isActive && (
                  <div className="mt-3 flex gap-1">
                    <div className="flex-1 h-1 bg-black/40 rounded-full overflow-hidden">
                      <div className="h-full bg-primary w-2/3 animate-[pulse_2s_infinite]" />
                    </div>
                    <div className="flex-1 h-1 bg-black/40 rounded-full overflow-hidden">
                      <div className="h-full bg-accent w-1/3" />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          {Object.keys(state.processes).length === 0 && (
            <div className="p-8 text-center">
              <Boxes className="w-8 h-8 mx-auto mb-3 text-muted-foreground opacity-20" />
              <p className="text-[10px] uppercase font-bold text-muted-foreground">No Active Runtimes</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
};
