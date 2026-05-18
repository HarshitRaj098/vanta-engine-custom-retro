"use client"

import React, { useEffect, useState } from 'react';
import { useEngine } from '@/store/engine-store';
import { Card } from '@/components/ui/card';
import { Activity, Cpu, Database, Network } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

export const HealthMatrix = () => {
  const { state } = useEngine();
  const processes = Object.values(state.processes);
  const [stats, setStats] = useState({ cpu: 0, memory: 0, disk: 12 });

  useEffect(() => {
    const interval = setInterval(() => {
      setStats({
        cpu: Math.floor(Math.random() * 15) + (processes.length * 5),
        memory: Math.floor(Math.random() * 10) + (processes.length * 8),
        disk: stats.disk,
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [processes.length, stats.disk]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-black/40 border-t border-white/5">
      <Card className="bg-transparent border-white/5 p-4 flex items-center gap-4 group transition-colors hover:border-accent/30">
        <div className="p-2 rounded bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all">
          <Activity className="w-4 h-4" />
        </div>
        <div className="flex-1">
          <p className="text-[9px] uppercase font-bold text-muted-foreground tracking-tighter">Active Tasks</p>
          <p className="text-xl font-headline font-bold">{processes.length}</p>
        </div>
      </Card>

      <Card className="bg-transparent border-white/5 p-4 flex items-center gap-4 group transition-colors hover:border-accent/30">
        <div className="p-2 rounded bg-accent/10 text-accent group-hover:bg-accent group-hover:text-accent-foreground transition-all">
          <Cpu className="w-4 h-4" />
        </div>
        <div className="flex-1">
          <div className="flex justify-between items-center mb-1">
            <p className="text-[9px] uppercase font-bold text-muted-foreground tracking-tighter">CPU Load</p>
            <span className="text-[10px] font-code text-accent">{stats.cpu}%</span>
          </div>
          <Progress value={stats.cpu} className="h-1 bg-white/5" />
        </div>
      </Card>

      <Card className="bg-transparent border-white/5 p-4 flex items-center gap-4 group transition-colors hover:border-accent/30">
        <div className="p-2 rounded bg-purple-500/10 text-purple-500 group-hover:bg-purple-500 group-hover:text-white transition-all">
          <Database className="w-4 h-4" />
        </div>
        <div className="flex-1">
          <div className="flex justify-between items-center mb-1">
            <p className="text-[9px] uppercase font-bold text-muted-foreground tracking-tighter">Memory Registry</p>
            <span className="text-[10px] font-code text-purple-500">{stats.memory}%</span>
          </div>
          <Progress value={stats.memory} className="h-1 bg-white/5" />
        </div>
      </Card>

      <Card className="bg-transparent border-white/5 p-4 flex items-center gap-4 group transition-colors hover:border-accent/30">
        <div className="p-2 rounded bg-green-500/10 text-green-500 group-hover:bg-green-500 group-hover:text-white transition-all">
          <Network className="w-4 h-4" />
        </div>
        <div className="flex-1">
          <p className="text-[9px] uppercase font-bold text-muted-foreground tracking-tighter">Network Ports</p>
          <div className="flex gap-1 mt-1 overflow-x-auto terminal-scroll pb-1">
            {processes.map(p => p.port && (
              <span key={p.pid} className="px-1.5 py-0.5 bg-green-500/20 text-green-400 text-[8px] font-code border border-green-500/30 rounded">
                :{p.port}
              </span>
            ))}
            {processes.every(p => !p.port) && <span className="text-[9px] text-muted-foreground italic">None active</span>}
          </div>
        </div>
      </Card>
    </div>
  );
};
