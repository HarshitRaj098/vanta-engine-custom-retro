
"use client"

import React, { useState } from 'react';
import { useEngine } from '@/store/engine-store';
import { Zap, ShieldCheck, Search, Activity, RefreshCw, Binary, BrainCircuit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { aiDiagnosticFix } from '@/ai/flows/ai-diagnostic-fix';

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
            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Aux Core</h2>
          </div>
          <div className="px-1.5 py-0.5 rounded-sm border border-primary/20 bg-primary/5 text-[7px] text-primary font-bold tracking-widest uppercase">
            Coprocessor: Active
          </div>
        </div>

        <Tabs defaultValue="report" className="flex-1 flex flex-col overflow-hidden">
          <TabsList className="bg-black/40 border border-white/5 p-0 h-7 rounded-md mb-4 overflow-hidden shrink-0">
            <TabsTrigger value="report" className="flex-1 text-[8px] uppercase font-bold h-full data-[state=active]:bg-primary/20 data-[state=active]:text-primary rounded-none">Analysis</TabsTrigger>
            <TabsTrigger value="logs" className="flex-1 text-[8px] uppercase font-bold h-full data-[state=active]:bg-primary/20 data-[state=active]:text-primary rounded-none">Event Bus</TabsTrigger>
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
              Run Diagnostic Scan
            </Button>

            <div className="flex-1 bg-black/60 rounded-md border border-white/5 p-4 overflow-auto terminal-scroll relative">
              <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                <Binary className="w-32 h-32" />
              </div>
              
              {report ? (
                <div className="space-y-4 relative z-10">
                  <div className="flex items-center gap-2 text-primary/60 border-b border-white/5 pb-2">
                    <Activity className="w-2.5 h-2.5" />
                    <span className="font-bold uppercase tracking-[0.2em] text-[8px]">Machine Insights</span>
                  </div>
                  <div className="font-code text-[10px] leading-relaxed text-white/70 whitespace-pre-wrap">
                    {report}
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center opacity-10">
                  <Search className="w-8 h-8 mb-4" />
                  <p className="text-[8px] font-bold uppercase tracking-widest leading-relaxed">
                    Attach subsystem<br/>to begin inspection
                  </p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 shrink-0">
              <div className="p-2 bg-black/40 border border-white/5 rounded flex flex-col">
                <span className="text-[7px] text-muted-foreground/60 uppercase font-bold mb-0.5">Core State</span>
                <span className="text-[9px] font-bold text-green-500/80 uppercase">Standby</span>
              </div>
              <div className="p-2 bg-black/40 border border-white/5 rounded flex flex-col">
                <span className="text-[7px] text-muted-foreground/60 uppercase font-bold mb-0.5">Integrity</span>
                <span className="text-[9px] font-bold text-primary/80 uppercase">99.8%</span>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="logs" className="flex-1 bg-black/60 rounded-md border border-white/5 p-4 mt-0 font-code text-[9px] space-y-2 opacity-30 overflow-auto terminal-scroll">
            <div className="flex justify-between border-b border-white/5 pb-1">
              <span>INIT_COPROCESSOR</span>
              <span className="text-primary">OK</span>
            </div>
            <div className="flex justify-between border-b border-white/5 pb-1">
              <span>MOUNT_V_KERNEL</span>
              <span className="text-primary">OK</span>
            </div>
            <div className="flex justify-between border-b border-white/5 pb-1">
              <span>SYNC_AI_SIGNAL</span>
              <span className="text-primary">OK</span>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};
