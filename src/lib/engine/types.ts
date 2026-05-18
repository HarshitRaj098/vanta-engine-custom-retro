export type SubsystemType = 'service' | 'automation' | 'network' | 'execution' | 'surface';

export type OperationalMode = 'build' | 'system' | 'network' | 'terminal' | 'diagnostics';

export interface VantaProcess {
  pid: string;
  name: string;
  type: SubsystemType;
  status: 'initializing' | 'running' | 'stopping' | 'stopped' | 'error';
  stdout: string[];
  stderr: string[];
  port?: number;
  memoryUsage: number;
  cpuUsage: number;
  startTime: number;
  crashCount: number;
  lastRestart?: number;
}

export type VantaEventType = 
  | 'subsystem:spawn' 
  | 'subsystem:exit' 
  | 'subsystem:error'
  | 'subsystem:crash'
  | 'terminal:signal' 
  | 'core:telemetry' 
  | 'ai:diagnostic' 
  | 'system:mode_change'
  | 'system:snapshot_save'
  | 'system:snapshot_load'
  | 'network:port_open'
  | 'core:governance_alert';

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
    type: SubsystemType;
  }>;
}

/**
 * MachineRegistry tracks the single source of truth for the environment.
 */
export interface MachineRegistry {
  machineId: string;
  os: string;
  kernelVersion: string;
  uptime: number;
  coreTemp: number;
  coreHealth: number; // 0-100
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
