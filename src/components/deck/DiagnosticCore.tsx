"use client"

import React, { useState } from 'react';
import { useEngine } from '@/store/engine-store';
import { Zap, Activity, RefreshCw, BrainCircuit, Clock, ShieldCheck, Link } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { aiDiagnosticFix } from '@/ai/flows/ai-diagnostic-fix';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

export const DiagnosticCore = () => {
  const { state, dispatch } = useEngine();
  const activeProc = state.activeProcessId ? state.processes[state.activeProcessId] : null;
  const [analyzing, setAnalyzing] = useState(false);
  const [report, setReport] = useState<string | null>(null);

  const runAnalysis = async () => {
    if (!activeProc) return;
    setAnalyzing(true);
    
    // Log coprocessor link event
    dispatch({ 
      type: 'ADD_EVENT', 
      event: { 
        source: 'coproc.alpha', 
        type: 'ai:coprocessor_signal', 
        payload: { status: 'LINK_ESTABLISHED', unit: activeProc.pid },
        severity: 'info' 
      } 
    });

    try {
      const result = await aiDiagnosticFix({
        runtimeLogs: activeProc.stdout.join('\n'),
        terminalState: activeProc.stderr.join('\n'),
        codeContext: `Unit: ${activeProc.name}\nType: ${activeProc.type}\nPID: ${activeProc.pid}\nCoprocessor: Alpha-v2`
      });
      setReport(result.suggestedFix);
    } catch (e) {
      setReport("ANALYSIS_FAILURE::COPROCESSOR_DESYNC");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="w-[380px] flex flex-col h-full bg-black/40 border border-white/5 rounded-sm overflow-hidden animate-in fade-in slide-in-from-right-4 duration-500">
      <div className="p-4 border-b border-white/5 flex items-center justify-between bg-white/[0.005]">
        <div className="flex items-center gap-3">
          <BrainCircuit className="w-3.5 h-3.5 text-primary/40" />
          <h2 className="text-tactical">Diagnostic Coprocessor</h2>
        </div>
        <div className="flex items-center gap-2">
           <div className={cn("w-1 h-1 rounded-full", analyzing ? "bg-primary animate-pulse" : "bg-white/10")} />
           <span className="text-[7px] font-code opacity-10 uppercase tracking-widest">Link Active</span>
        </div>
      </div>

      <Tabs defaultValue="report" className="flex-1 flex flex-col overflow-hidden">
        <TabsList className="bg-black/20 border-b border-white/5 p-0 h-8 rounded-none shrink-0">
          <TabsTrigger value="report" className="flex-1 text-[8px] uppercase font-bold h-full data-[state=active]:bg-primary/10 data-[state=active]:text-primary rounded-none">Analysis</TabsTrigger>
          <TabsTrigger value="logs" className="flex-1 text-[8px] uppercase font-bold h-full data-[state=active]:bg-primary/10 data-[state=active]:text-primary rounded-none">Event Bus</TabsTrigger>
        </TabsList>

        <TabsContent value="report" className="flex-1 flex flex-col p-4 gap-4 mt-0 overflow-hidden">
          <Button 
            onClick={runAnalysis} 
            disabled={analyzing || !activeProc}
            className="w-full h-9 bg-primary/5 border border-primary/20 hover:bg-primary/10 text-primary font-bold uppercase tracking-[0.2em] text-[9px] rounded-sm"
          >
            {analyzing ? <RefreshCw className="w-3 h-3 mr-2 animate-spin" /> : <Link className="w-3 h-3 mr-2" />}
            Initiate Coprocessor Link
          </Button>

          <div className="flex-1 bg-black/60 rounded-sm border border-white/5 p-4 overflow-auto terminal-scroll relative">
            {report ? (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-primary/40 border-b border-white/5 pb-2">
                  <ShieldCheck className="w-2.5 h-2.5" />
                  <span className="font-bold uppercase tracking-[0.2em] text-[8px]">Analysis Output</span>
                </div>
                <div className="font-code text-[10px] leading-relaxed text-white/50 whitespace-pre-wrap selection:bg-primary/10">
                  {report}
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center opacity-10">
                <Activity className="w-8 h-8 mb-4" />
                <p className="text-[8px] font-bold uppercase tracking-[0.4em] leading-relaxed">
                  Awaiting Manual Engagement<br/>Select Target Unit
                </p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="logs" className="flex-1 bg-black/40 p-4 mt-0 font-code text-[9px] space-y-3 overflow-auto terminal-scroll">
          {state.events.slice(0, 30).map((e, i) => (
            <div key={i} className="border-b border-white/[0.01] pb-2 group">
              <div className="flex justify-between mb-1">
                <span className="text-primary/20 text-[7px] font-bold uppercase">[{e.source}]</span>
                <span className={cn(
                  "text-[7px] font-bold uppercase opacity-20",
                  e.severity === 'info' ? 'text-primary' : e.severity === 'warning' ? 'text-yellow-500' : 'text-destructive'
                )}>{e.severity}</span>
              </div>
              <div className="text-white/20 truncate text-[8px]">{e.type}: {JSON.stringify(e.payload)}</div>
              <div className="flex items-center gap-1 text-[7px] opacity-5 mt-1">
                <Clock className="w-2 h-2" />
                <span>{format(e.timestamp, 'HH:mm:ss')}</span>
              </div>
            </div>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
};
