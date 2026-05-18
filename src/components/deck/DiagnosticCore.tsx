"use client"

import React, { useState } from 'react';
import { useEngine } from '@/store/engine-store';
import { Zap, Activity, RefreshCw, Binary, BrainCircuit, ShieldCheck, AlertTriangle, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { aiDiagnosticFix } from '@/ai/flows/ai-diagnostic-fix';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

export const DiagnosticCore = () => {
  const { state } = useEngine();
  const activeProc = state.activeProcessId ? state.processes[state.activeProcessId] : null;
  const [analyzing, setAnalyzing] = useState(false);
  const [report, setReport] = useState<string | null>(null);

  const runAnalysis = async () => {
    if (!activeProc) return;
    setAnalyzing(true);
    try {
      const result = await aiDiagnosticFix({
        runtimeLogs: activeProc.stdout.join('\n'),
        terminalState: activeProc.stderr.join('\n'),
        codeContext: `Subsystem: ${activeProc.name}\nType: ${activeProc.type}\nPID: ${activeProc.pid}`
      });
      setReport(result.suggestedFix);
    } catch (e) {
      console.error(e);
      setReport("ANALYSIS_FAILURE::SIGNAL_LOST");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="w-[380px] flex flex-col h-full">
      <div className="flex-1 p-4 bg-black/40 border border-white/5 rounded-lg flex flex-col overflow-hidden">
        <div className="flex items-center justify-between mb-4 shrink-0">
          <div className="flex items-center gap-2">
            <BrainCircuit className="w-3.5 h-3.5 text-primary" />
            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Diagnostic Core</h2>
          </div>
          <div className={cn(
            "px-1.5 py-0.5 rounded-sm border text-[7px] font-bold tracking-widest uppercase",
            state.registry.signalLock ? "border-primary/20 bg-primary/5 text-primary" : "border-destructive/20 bg-destructive/5 text-destructive"
          )}>
            Signal: {state.registry.signalLock ? 'Locked' : 'Lost'}
          </div>
        </div>

        <Tabs defaultValue="report" className="flex-1 flex flex-col overflow-hidden">
          <TabsList className="bg-black/40 border border-white/5 p-0 h-7 rounded-md mb-4 overflow-hidden shrink-0">
            <TabsTrigger value="report" className="flex-1 text-[8px] uppercase font-bold h-full data-[state=active]:bg-primary/20 data-[state=active]:text-primary rounded-none">Analysis</TabsTrigger>
            <TabsTrigger value="health" className="flex-1 text-[8px] uppercase font-bold h-full data-[state=active]:bg-primary/20 data-[state=active]:text-primary rounded-none">Machine Health</TabsTrigger>
            <TabsTrigger value="logs" className="flex-1 text-[8px] uppercase font-bold h-full data-[state=active]:bg-primary/20 data-[state=active]:text-primary rounded-none">Machine Timeline</TabsTrigger>
          </TabsList>

          <TabsContent value="report" className="flex-1 flex flex-col gap-4 mt-0 overflow-hidden">
            <Button 
              onClick={runAnalysis} 
              disabled={analyzing || !activeProc}
              className="w-full h-9 bg-primary/5 border border-primary/20 hover:bg-primary/10 text-primary font-bold uppercase tracking-[0.1em] text-[9px] shrink-0"
            >
              {analyzing ? (
                <RefreshCw className="w-3 h-3 mr-2 animate-spin" />
              ) : (
                <Zap className="w-3 h-3 mr-2" />
              )}
              Run AI Diagnostic
            </Button>

            <div className="flex-1 bg-black/60 rounded-md border border-white/5 p-4 overflow-auto terminal-scroll relative">
              <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                <Binary className="w-32 h-32" />
              </div>
              
              {report ? (
                <div className="space-y-4 relative z-10">
                  <div className="flex items-center gap-2 text-primary/60 border-b border-white/5 pb-2">
                    <Activity className="w-2.5 h-2.5" />
                    <span className="font-bold uppercase tracking-[0.2em] text-[8px]">Maintenance Insight</span>
                  </div>
                  <div className="font-code text-[10px] leading-relaxed text-white/70 whitespace-pre-wrap">
                    {report}
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center opacity-10">
                  <Activity className="w-8 h-8 mb-4" />
                  <p className="text-[8px] font-bold uppercase tracking-widest leading-relaxed">
                    Awaiting Signal<br/>Select Subsystem
                  </p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 shrink-0">
              <div className="p-2 bg-black/40 border border-white/5 rounded flex flex-col">
                <span className="text-[7px] text-muted-foreground/60 uppercase font-bold mb-0.5">Core Health</span>
                <span className={cn(
                  "text-[9px] font-bold uppercase",
                  state.registry.coreHealth > 80 ? "text-green-500" : "text-yellow-500"
                )}>{(state.registry.coreHealth || 100).toFixed(1)}%</span>
              </div>
              <div className="p-2 bg-black/40 border border-white/5 rounded flex flex-col">
                <span className="text-[7px] text-muted-foreground/60 uppercase font-bold mb-0.5">Integrity</span>
                <span className="text-[9px] font-bold text-primary/80 uppercase">Standard_Ops</span>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="health" className="flex-1 flex flex-col gap-3 mt-0 overflow-auto terminal-scroll">
             <div className="space-y-4 p-1">
                <div className="space-y-1.5">
                   <div className="flex justify-between items-center text-[8px] uppercase font-bold">
                      <span className="text-muted-foreground/60">Registry Sync</span>
                      <span className="text-green-500/80">Active</span>
                   </div>
                   <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-green-500/40 w-full animate-pulse" />
                   </div>
                </div>
                <div className="space-y-1.5">
                   <div className="flex justify-between items-center text-[8px] uppercase font-bold">
                      <span className="text-muted-foreground/60">Bus Congestion</span>
                      <span className="text-primary/80">Minimal</span>
                   </div>
                   <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-primary/40 w-[12%]" />
                   </div>
                </div>
                <div className="p-3 bg-white/[0.02] border border-white/5 rounded flex items-start gap-3">
                   <ShieldCheck className="w-4 h-4 text-primary/60 mt-0.5" />
                   <div className="space-y-1">
                      <p className="text-[9px] font-bold uppercase text-white/80 leading-none">Resource Governance</p>
                      <p className="text-[7px] text-muted-foreground/60 leading-tight">Process limits and event rate control active.</p>
                   </div>
                </div>
             </div>
          </TabsContent>

          <TabsContent value="logs" className="flex-1 bg-black/60 rounded-md border border-white/5 p-4 mt-0 font-code text-[9px] space-y-3 overflow-auto terminal-scroll">
            {state.events.slice(0, 30).map((e, i) => (
              <div key={i} className="border-b border-white/[0.03] pb-2 group">
                <div className="flex justify-between mb-1">
                   <div className="flex items-center gap-2">
                      <span className="text-primary/60 text-[7px] font-bold uppercase tracking-tighter">[{e.source}]</span>
                      <span className="text-white/40 truncate max-w-[140px]">{e.type}</span>
                   </div>
                   <span className={cn(
                      "text-[7px] font-bold uppercase",
                      e.severity === 'info' ? 'text-primary/60' : e.severity === 'warning' ? 'text-yellow-500/60' : 'text-destructive/60'
                   )}>{e.severity}</span>
                </div>
                <div className="flex items-center justify-between text-[7px] opacity-20 group-hover:opacity-40 transition-opacity">
                   <div className="flex items-center gap-1">
                      <Clock className="w-2 h-2" />
                      <span>{format(e.timestamp, 'HH:mm:ss.SSS')}</span>
                   </div>
                   <span>WS:{e.workspace}</span>
                </div>
              </div>
            ))}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};
