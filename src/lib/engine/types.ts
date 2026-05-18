export type UnitType = 'service' | 'automation' | 'network' | 'execution' | 'surface' | 'pi-node' | 'doom' | 'graphics';

export type OperationalMode = 'build' | 'system' | 'network' | 'terminal' | 'diagnostics' | 'surface';

export interface VantaProcess {
  pid: string;
  ppid?: string;
  name: string;
  type: UnitType;
  status: 'initializing' | 'running' | 'stopping' | 'stopped' | 'error';
  stdout: string[];
  stderr: string[];
  port?: number;
  memoryUsage: number;
  cpuUsage: number;
  startTime: number;
  crashCount: number;
  lastRestart?: number;
  command?: string;
}

export type VantaEventType = 
  | 'unit:spawn' 
  | 'unit:exit' 
  | 'unit:error'
  | 'unit:crash'
  | 'terminal:signal' 
  | 'core:telemetry' 
  | 'ai:coprocessor_signal' 
  | 'system:mode_change'
  | 'system:snapshot_save'
  | 'system:snapshot_load'
  | 'network:port_open'
  | 'core:governance_alert'
  | 'execution:surface_init';

export interface VantaEvent {
  id: string;
  source: string;
  type: VantaEventType;
  timestamp: number;
  workspace: string;
  payload: any;
  severity: 'info' | 'warning' | 'error' | 'critical';
}

export interface MachineSnapshot {
  id: string;
  name: string;
  timestamp: number;
  mode: OperationalMode;
  processes: Array<{
    name: string;
    type: UnitType;
    pid: string;
  }>;
}

export interface MachineRegistry {
  machineId: string;
  os: string;
  kernelVersion: string;
  uptime: number;
  coreTemp: number;
  coreHealth: number;
  signalLock: boolean;
  activePreset: string | null;
  snapshots: MachineSnapshot[];
}

export interface MachineState {
  isBooted: boolean;
  currentMode: OperationalMode;
  registry: MachineRegistry;
  processes: Record<string, VantaProcess>;
  activeProcessId: string | null;
  events: VantaEvent[];
}
