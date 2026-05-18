export type SubsystemType = 'service' | 'automation' | 'network' | 'execution' | 'surface';

export type OperationalMode = 'build' | 'system' | 'network' | 'terminal' | 'diagnostic';

export interface VantaProcess {
  pid: string;
  name: string;
  type: SubsystemType;
  status: 'initializing' | 'running' | 'stopping' | 'stopped' | 'error';
  stdout: string[];
  stderr: string[];
  port?: number;
  memoryUsage?: number;
  cpuUsage?: number;
  startTime: number;
}

export type VantaEvent = 
  | { type: 'subsystem:spawn'; payload: { pid: string; type: SubsystemType } }
  | { type: 'subsystem:exit'; payload: { pid: string; code: number } }
  | { type: 'terminal:signal'; payload: { pid: string; data: string } }
  | { type: 'core:telemetry'; payload: { pid: string; metrics: any } }
  | { type: 'ai:diagnostic'; payload: { pid: string; report: string } }
  | { type: 'system:mode_change'; payload: { mode: OperationalMode } };

export interface MachineState {
  uptime: number;
  loadAverage: number[];
  activeSubsystems: number;
  networkThroughput: string;
}
