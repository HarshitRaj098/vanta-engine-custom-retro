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

export type VantaEvent = {
  id: string;
  timestamp: number;
  type: 
    | 'subsystem:spawn' 
    | 'subsystem:exit' 
    | 'subsystem:error'
    | 'terminal:signal' 
    | 'core:telemetry' 
    | 'ai:diagnostic' 
    | 'system:mode_change'
    | 'system:preset_load'
    | 'network:port_open';
  payload: any;
  severity: 'info' | 'warning' | 'error' | 'critical';
};

export interface MachineState {
  isBooted: boolean;
  currentMode: OperationalMode;
  processes: Record<string, VantaProcess>;
  activeProcessId: string | null;
  events: VantaEvent[];
  activePreset: string | null;
  coreTemp: number;
  uptime: number;
}
