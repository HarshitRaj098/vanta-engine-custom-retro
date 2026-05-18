"use client"

import React, { useState } from 'react';
import { useEngine } from '@/store/engine-store';
import { Maximize2, RefreshCw, ExternalLink, Globe, Layout, Search, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { aiDiagnosticFix } from '@/ai/flows/ai-diagnostic-fix';

export const PreviewSystem = () => {
  const { state } = useEngine();
  const activeProc = state.activeProcessId ? state.processes[state.activeProcessId] : null;
  const [analyzing, setAnalyzing] = useState(false);
  const [aiFix, setAiFix] = useState<string | null>(null);

  const runDiagnostic = async () => {
    if (!activeProc) return;
    setAnalyzing(true);
    try {
      const result = await aiDiagnosticFix({
        runtimeLogs: activeProc.stdout.join('\n'),
        terminalState: activeProc.stderr.join('\n'),
        codeContext: `Process: ${activeProc.name}\nType: ${activeProc.type}\nPort: ${activeProc.port}`
      });
      if (result.hasError) {
        setAiFix(result.suggestedFix);
      } else {
        setAiFix("System metrics within normal parameters. No optimization required.");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAnalyzing(false);
    }
  };

  if (!activeProc) {
    return (
      <div className="w-[450px] bg-card border-l border-white/5 flex flex-col items-center justify-center p-8 text-center text-muted-foreground">
        <Layout className="w-12 h-12 mb-4 opacity-10" />
        <p className="text-[10px] uppercase tracking-widest font-bold">Waiting for Pipeline</p>
      </div>
    );
  }

  return (
    <div className="w-[450px] bg-card border-l border-white/5 flex flex-col">
      <div className="p-4 border-b border-white/5 bg-black/20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Globe className="w-3.5 h-3.5 text-accent" />
          <h2 className="text-[10px] font-bold uppercase tracking-widest text-accent">Preview Pipeline</h2>
        </div>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" className="h-7 w-7"><RefreshCw className="w-3 h-3" /></Button>
          <Button variant="ghost" size="icon" className="h-7 w-7"><Maximize2 className="w-3 h-3" /></Button>
        </div>
      </div>

      <Tabs defaultValue="visual" className="flex-1 flex flex-col">
        <TabsList className="bg-black/40 border-b border-white/5 rounded-none h-9 px-4 gap-4 justify-start">
          <TabsTrigger value="visual" className="text-[10px] uppercase font-bold h-full data-[state=active]:bg-primary/20 rounded-none border-b-2 border-transparent data-[state=active]:border-primary transition-all px-4">Output Preview</TabsTrigger>
          <TabsTrigger value="ai" className="text-[10px] uppercase font-bold h-full data-[state=active]:bg-primary/20 rounded-none border-b-2 border-transparent data-[state=active]:border-primary transition-all px-4">AI Inspector</TabsTrigger>
        </TabsList>

        <TabsContent value="visual" className="flex-1 p-4 mt-0">
          <div className="h-full rounded bg-black/40 border border-white/5 flex flex-col relative overflow-hidden">
            <div className="p-2 bg-black/60 border-b border-white/5 flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
              <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50" />
              <div className="w-2.5 h-2.5 rounded-full bg-green-500/50" />
              <div className="flex-1 px-3 py-1 bg-black/40 rounded text-[9px] font-code text-muted-foreground flex items-center justify-between">
                <span>http://localhost:{activeProc.port || 80}</span>
                <ExternalLink className="w-2.5 h-2.5" />
              </div>
            </div>
            
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              {activeProc.type === 'react' || activeProc.type === 'node' ? (
                <div className="animate-pulse flex flex-col items-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                    <Zap className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-sm font-bold mb-2">Streaming Environment</h3>
                  <p className="text-[10px] text-muted-foreground max-w-[200px]">Hot-reloading enabled. Pipeline connected to process PID:{activeProc.pid}.</p>
                </div>
              ) : (
                <div className="flex flex-col items-center opacity-40">
                  <Search className="w-12 h-12 mb-4" />
                  <h3 className="text-sm font-bold mb-2">Non-Visual Stream</h3>
                  <p className="text-[10px] text-muted-foreground max-w-[200px]">CLI processes utilize Terminal Bus for primary data output.</p>
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="ai" className="flex-1 p-4 mt-0 flex flex-col gap-4 overflow-hidden">
          <Button 
            onClick={runDiagnostic} 
            disabled={analyzing}
            className="w-full bg-primary/20 border border-primary/40 hover:bg-primary/30 text-primary font-bold uppercase tracking-tighter text-[11px]"
          >
            {analyzing ? (
              <RefreshCw className="w-3.5 h-3.5 mr-2 animate-spin" />
            ) : (
              <Zap className="w-3.5 h-3.5 mr-2" />
            )}
            Run AI Diagnostic
          </Button>

          <div className="flex-1 bg-black/40 rounded border border-white/5 p-4 overflow-auto terminal-scroll font-code text-[11px] leading-relaxed relative">
             <div className="absolute top-0 right-0 p-2 opacity-5">
              <Zap className="w-24 h-24" />
             </div>
             {aiFix ? (
               <div className="space-y-4 relative z-10">
                 <div className="flex items-center gap-2 text-accent border-b border-accent/20 pb-2 mb-2">
                   <Zap className="w-3 h-3" />
                   <span className="font-bold uppercase tracking-widest text-[9px]">GenAI Analysis Complete</span>
                 </div>
                 <div className="whitespace-pre-wrap text-white/90">
                   {aiFix}
                 </div>
               </div>
             ) : (
               <div className="h-full flex flex-col items-center justify-center text-muted-foreground text-center italic opacity-30">
                 <Search className="w-8 h-8 mb-4" />
                 Launch diagnostic to scan stdout/stderr logs for machine errors.
               </div>
             )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};
