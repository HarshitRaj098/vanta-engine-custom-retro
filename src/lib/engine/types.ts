export type RuntimeType = 'node' | 'python' | 'go' | 'java' | 'react';

export interface VantaProcess {
  pid: string;
  name: string;
  type: RuntimeType;
  status: 'initializing' | 'running' | 'stopping' | 'stopped' | 'error';
  stdout: string[];
  stderr: string[];
  port?: number;
  memoryUsage?: number;
  cpuUsage?: number;
  startTime: number;
}

export type VantaEvent = 
  | { type: 'runtime:spawn'; payload: { pid: string; type: RuntimeType } }
  | { type: 'runtime:exit'; payload: { pid: string; code: number } }
  | { type: 'terminal:data'; payload: { pid: string; data: string } }
  | { type: 'fs:change'; payload: { path: string; event: 'add' | 'unlink' | 'change' } }
  | { type: 'preview:register'; payload: { type: string; port: number } }
  | { type: 'ai:suggestion'; payload: { pid: string; fix: string } };

export interface WorkspaceFile {
  name: string;
  path: string;
  type: 'file' | 'directory';
  children?: WorkspaceFile[];
}
