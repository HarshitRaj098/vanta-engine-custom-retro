"use client"

import React, { useState } from 'react';
import { useEngine } from '@/store/engine-store';
import { Zap, ShieldCheck, Search, Activity, RefreshCw, AlertTriangle, Binary } from 'lucide-react';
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
    <div className="w-[400px] flex flex-col gap-2">
      <div className="p-4 bg-black/40 border border-white/5 rounded-lg flex flex-col h-full">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded bg-primary/10">
              <ShieldCheck className="w-4 h-4 text-primary" />
            </div>
            <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Diagnostic Coprocessor</h2>
          </div>
          <div className="px-1.5 py-0.5 rounded border border-primary/20 bg-primary/5 text-[8px] text-primary font-bold tracking-widest uppercase">
            AI_AUX_CORE
          </div>
        </div>

        <Tabs defaultValue="report" className="flex-1 flex flex-col">
          <TabsList className="bg-black/40 border border-white/5 p-0 h-8 rounded-md mb-4 overflow-hidden">
            <TabsTrigger value="report" className="flex-1 text-[9px] uppercase font-bold h-full data-[state=active]:bg-primary/20 data-[state=active]:text-primary rounded-none">Machine Analysis</TabsTrigger>
            <TabsTrigger value="logs" className="flex-1 text-[9px] uppercase font-bold h-full data-[state=active]:bg-primary/20 data-[state=active]:text-primary rounded-none">Signal Log</TabsTrigger>
          </TabsList>

          <TabsContent value="report" className="flex-1 flex flex-col gap-4 mt-0 overflow-hidden">
            <Button 
              onClick={runAnalysis} 
              disabled={analyzing || !activeProc}
              className="w-full h-10 bg-primary/10 border border-primary/30 hover:bg-primary/20 text-primary font-bold uppercase tracking-[0.1em] text-[10px] group"
            >
              {analyzing ? (
                <RefreshCw className="w-3.5 h-3.5 mr-2 animate-spin" />
              ) : (
                <Zap className="w-3.5 h-3.5 mr-2 group-hover:scale-125 transition-transform" />
              )}
              Initialize Deep Scan
            </Button>

            <div className="flex-1 bg-black/60 rounded-md border border-white/5 p-4 overflow-auto terminal-scroll relative">
              <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                <Binary className="w-32 h-32" />
              </div>
              
              {report ? (
                <div className="space-y-4 relative z-10">
                  <div className="flex items-center gap-2 text-primary border-b border-primary/20 pb-2">
                    <Activity className="w-3 h-3" />
                    <span className="font-bold uppercase tracking-widest text-[9px]">Coprocessor Report</span>
                  </div>
                  <div className="font-code text-[11px] leading-relaxed text-white/90 whitespace-pre-wrap">
                    {report}
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center opacity-20">
                  <Search className="w-10 h-10 mb-4" />
                  <p className="text-[10px] font-bold uppercase tracking-widest leading-relaxed">
                    Awaiting trigger signal.<br/>Connect to subsystem and launch scan.
                  </p>
                </div>
              )}
            </div>

            {/* Tactical Status Cards */}
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2.5 bg-black/40 border border-white/5 rounded flex flex-col">
                <span className="text-[7px] text-muted-foreground uppercase font-bold mb-1">Coprocessor State</span>
                <span className="text-[10px] font-bold text-green-500 uppercase">Standby</span>
              </div>
              <div className="p-2.5 bg-black/40 border border-white/5 rounded flex flex-col">
                <span className="text-[7px] text-muted-foreground uppercase font-bold mb-1">Core Integrity</span>
                <span className="text-[10px] font-bold text-primary uppercase">99.8%</span>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="logs" className="flex-1 bg-black/60 rounded-md border border-white/5 p-4 mt-0 font-code text-[10px] space-y-2 opacity-50">
            <div className="flex justify-between border-b border-white/5 pb-1">
              <span>INIT_DIAGNOSTIC</span>
              <span className="text-primary">OK</span>
            </div>
            <div className="flex justify-between border-b border-white/5 pb-1">
              <span>MOUNT_VIRTUAL_CORE</span>
              <span className="text-primary">OK</span>
            </div>
            <div className="flex justify-between border-b border-white/5 pb-1">
              <span>SYNC_AI_COPROCESSOR</span>
              <span className="text-primary">OK</span>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};
