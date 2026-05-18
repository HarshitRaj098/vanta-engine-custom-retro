"use client"

import React, { createContext, useContext, useReducer, useCallback, ReactNode, useEffect } from 'react';
import { VantaProcess, UnitType, VantaEvent, OperationalMode, MachineState, MachineRegistry, MachineSnapshot } from '@/lib/engine/types';

/**
 * VANTA ENGINE PROTOCOL - EXECUTION REALITY
 * Restoring human ownership over computation.
 * This is a living computational habitat.
 */

type Action =
  | { type: 'BOOT_SYSTEM'; restoredState?: Partial<MachineState> }
  | { type: 'TICK_SYSTEM' }
  | { type: 'SET_MODE'; mode: OperationalMode }
  | { type: 'ADD_PROCESS'; process: VantaProcess }
  | { type: 'UPDATE_PROCESS'; pid: string; updates: Partial<VantaProcess> }
  | { type: 'REMOVE_PROCESS'; pid: string }
  | { type: 'SET_ACTIVE'; pid: string }
  | { type: 'ADD_EVENT'; event: Omit<VantaEvent, 'id' | 'timestamp' | 'workspace'> }
  | { type: 'ADD_LOG'; pid: string; log: string; stream: 'stdout' | 'stderr' }
  | { type: 'SAVE_SNAPSHOT'; name: string }
  | { type: 'SET_PRESET'; preset: string };

const initialRegistry: MachineRegistry = {
  machineId: 'VANTA-DECK-PRO',
  os: 'VantaOS v3.0 (Kernel Reality)',
  kernelVersion: '6.5.0-vanta-execution',
  uptime: 0,
  coreTemp: 32,
  coreHealth: 100,
  signalLock: true,
  activePreset: 'EXECUTION_READY',
  snapshots: []
};

const initialState: MachineState = {
  isBooted: false,
  currentMode: 'system',
  registry: initialRegistry,
  processes: {},
  activeProcessId: null,
  events: [],
};

const MAX_UNITS = 24;
const MAX_EVENT_LOGS = 200;

function engineReducer(state: MachineState, action: Action): MachineState {
  let newState = { ...state };

  switch (action.type) {
    case 'BOOT_SYSTEM':
      const restored = action.restoredState || {};
      const restoredRegistry = (restored.registry || {}) as Partial<MachineRegistry>;
      
      newState = { 
        ...state, 
        isBooted: true,
        currentMode: (restored.currentMode || 'system') as OperationalMode,
        activeProcessId: restored.activeProcessId || null,
        registry: {
          ...initialRegistry,
          ...restoredRegistry,
          snapshots: Array.isArray(restoredRegistry.snapshots) ? restoredRegistry.snapshots : []
        }
      };
      break;
    case 'TICK_SYSTEM':
      const tempDelta = (Math.random() - 0.45) * 0.1;
      newState = { 
        ...state, 
        registry: {
          ...state.registry,
          uptime: state.registry.uptime + 1,
          coreTemp: Math.min(85, Math.max(28, state.registry.coreTemp + tempDelta)),
        }
      };
      break;
    case 'SET_MODE':
      newState = { ...state, currentMode: action.mode };
      break;
    case 'ADD_PROCESS':
      if (Object.keys(state.processes).length >= MAX_UNITS) {
         const govEvent: VantaEvent = {
           id: Math.random().toString(36).substr(2, 9),
           source: 'core.governance',
           workspace: state.registry.machineId,
           timestamp: Date.now(),
           type: 'core:governance_alert',
           payload: { message: 'PROCESS_LIMIT_EXCEEDED' },
           severity: 'warning'
         };
         return { ...state, events: [govEvent, ...state.events].slice(0, MAX_EVENT_LOGS) };
      }
      newState = {
        ...state,
        processes: { ...state.processes, [action.process.pid]: action.process },
        activeProcessId: action.process.pid,
      };
      break;
    case 'UPDATE_PROCESS':
      if (!state.processes[action.pid]) return state;
      newState = {
        ...state,
        processes: {
          ...state.processes,
          [action.pid]: { ...state.processes[action.pid], ...action.updates },
        },
      };
      break;
    case 'REMOVE_PROCESS':
      const { [action.pid]: _, ...remaining } = state.processes;
      newState = {
        ...state,
        processes: remaining,
        activeProcessId: state.activeProcessId === action.pid ? Object.keys(remaining)[0] || null : state.activeProcessId,
      };
      break;
    case 'SET_ACTIVE':
      newState = { ...state, activeProcessId: action.pid };
      break;
    case 'ADD_EVENT':
      const newEvent: VantaEvent = {
        ...action.event,
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
        workspace: state.registry.machineId,
      };
      newState = { ...state, events: [newEvent, ...state.events].slice(0, MAX_EVENT_LOGS) };
      break;
    case 'ADD_LOG':
      const proc = state.processes[action.pid];
      if (!proc) return state;
      newState = {
        ...state,
        processes: {
          ...state.processes,
          [action.pid]: {
            ...proc,
            [action.stream]: [...proc[action.stream], action.log].slice(-1000),
          },
        },
      };
      break;
    case 'SAVE_SNAPSHOT':
      const newSnapshot: MachineSnapshot = {
        id: Math.random().toString(36).substr(2, 4).toUpperCase(),
        name: action.name,
        timestamp: Date.now(),
        mode: state.currentMode,
        processes: Object.values(state.processes).map(p => ({ name: p.name, type: p.type, pid: p.pid }))
      };
      newState = {
        ...state,
        registry: {
          ...state.registry,
          snapshots: [...(state.registry.snapshots || []), newSnapshot].slice(-20)
        }
      };
      break;
    case 'SET_PRESET':
      newState = { 
        ...state, 
        registry: { ...state.registry, activePreset: action.preset } 
      };
      break;
    default:
      return state;
  }

  if (typeof window !== 'undefined' && action.type !== 'TICK_SYSTEM') {
    try {
      localStorage.setItem('VANTA_MACHINE_STATE', JSON.stringify({
        currentMode: newState.currentMode,
        activeProcessId: newState.activeProcessId,
        registry: {
          ...newState.registry,
          snapshots: newState.registry.snapshots || []
        }
      }));
    } catch (e) {
      console.warn('VANTA_STORAGE_SYNC_FAILURE', e);
    }
  }

  return newState;
}

const EngineContext = createContext<{
  state: MachineState;
  spawn: (type: UnitType, name: string, command?: string) => void;
  kill: (pid: string) => void;
  setActive: (pid: string) => void;
  setMode: (mode: OperationalMode) => void;
  boot: () => void;
  executeCommand: (cmd: string) => void;
  saveSnapshot: (name: string) => void;
  dispatch: React.Dispatch<Action>;
} | null>(null);

export const EngineProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(engineReducer, initialState);

  useEffect(() => {
    if (state.isBooted) {
      const interval = setInterval(() => {
        dispatch({ type: 'TICK_SYSTEM' });
        
        // Dynamic process telemetry simulation
        Object.values(state.processes).forEach(p => {
          if (p.status === 'running') {
            const cpuMod = (Math.random() - 0.5) * 2;
            const memMod = (Math.random() - 0.5) * 5;
            dispatch({ type: 'UPDATE_PROCESS', pid: p.pid, updates: {
              cpuUsage: Math.max(0.1, Math.min(100, p.cpuUsage + cpuMod)),
              memoryUsage: Math.max(1, p.memoryUsage + memMod)
            }});
          }
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [state.isBooted, state.processes]);

  const spawn = useCallback((type: UnitType, name: string, command?: string) => {
    const pid = Math.floor(Math.random() * 90000 + 10000).toString();
    const isPi = type === 'pi-node';
    const isDoom = type === 'doom';
    
    const newProc: VantaProcess = {
      pid,
      ppid: '1',
      name,
      type,
      status: 'initializing',
      stdout: [],
      stderr: [],
      startTime: Date.now(),
      command: command || `${type} ${name.toLowerCase()}`,
      port: (type === 'service' || type === 'surface' || isPi) ? (isPi ? 2221 : 3000) + Math.floor(Math.random() * 1000) : undefined,
      memoryUsage: 0,
      cpuUsage: 0,
      crashCount: 0
    };
    
    dispatch({ type: 'ADD_PROCESS', process: newProc });
    dispatch({ type: 'ADD_EVENT', event: { 
      source: 'kernel.supervisor',
      type: 'unit:spawn', 
      payload: { pid, type, name },
      severity: 'info'
    }});

    if (isDoom) {
      dispatch({ type: 'ADD_LOG', pid, log: `[SYSTEM] DOOM_EXEC: INITIATING ENGINE V1.1`, stream: 'stdout' });
      dispatch({ type: 'ADD_LOG', pid, log: `[SYSTEM] MAPPING WAD: DOOM.WAD`, stream: 'stdout' });
      dispatch({ type: 'ADD_LOG', pid, log: `[SYSTEM] SOUND_INIT: INITIALIZING OPL3 EMULATION`, stream: 'stdout' });
    }

    setTimeout(() => {
      dispatch({ type: 'UPDATE_PROCESS', pid, updates: { 
        status: 'running',
        memoryUsage: isDoom ? 512 : (isPi ? 128 : 24 + Math.random() * 40),
        cpuUsage: isDoom ? 85 : (isPi ? 8 : 2 + Math.random() * 10)
      } });
      
      const readyMsg = isDoom ? `[READY] DOOM OPERATIONAL. PIPELINE ATTACHED.` : `[READY] Unit online: ${name} (PID:${pid})`;
      dispatch({ type: 'ADD_LOG', pid, log: readyMsg, stream: 'stdout' });
      
      if (isDoom) {
        setMode('surface');
      }
    }, isDoom ? 2000 : 400);
  }, [state.processes]);

  const kill = useCallback((pid: string) => {
    const proc = state.processes[pid];
    if (!proc) return;
    dispatch({ type: 'UPDATE_PROCESS', pid, updates: { status: 'stopping' } });
    dispatch({ type: 'ADD_EVENT', event: { 
      source: 'kernel.supervisor',
      type: 'unit:exit', 
      payload: { pid, name: proc.name },
      severity: 'warning'
    }});
    setTimeout(() => {
      dispatch({ type: 'REMOVE_PROCESS', pid });
    }, 200);
  }, [state.processes]);

  const setActive = useCallback((pid: string) => {
    dispatch({ type: 'SET_ACTIVE', pid });
  }, []);

  const setMode = useCallback((mode: OperationalMode) => {
    dispatch({ type: 'SET_MODE', mode });
    dispatch({ type: 'ADD_EVENT', event: { 
      source: 'core.router',
      type: 'system:mode_change', 
      payload: { mode },
      severity: 'info'
    }});
  }, []);

  const saveSnapshot = useCallback((name: string) => {
    dispatch({ type: 'SAVE_SNAPSHOT', name });
    dispatch({ type: 'ADD_EVENT', event: { 
      source: 'core.registry',
      type: 'system:snapshot_save', 
      payload: { name },
      severity: 'info'
    }});
  }, []);

  const boot = useCallback(() => {
    const saved = localStorage.getItem('VANTA_MACHINE_STATE');
    let restored;
    try {
      restored = saved ? JSON.parse(saved) : undefined;
    } catch (e) {
      restored = undefined;
    }
    dispatch({ type: 'BOOT_SYSTEM', restoredState: restored });
  }, []);

  const executeCommand = useCallback((cmd: string) => {
    const parts = cmd.trim().split(/\s+/);
    const action = parts[0].toLowerCase();
    const args = parts.slice(1);
    
    if (action === 'doom' || cmd.toLowerCase() === 'run doom') {
      spawn('doom', 'DOOM_EXEC');
      return;
    }

    switch(action) {
      case 'spawn':
        const type = args[0] as UnitType;
        const name = (args[1] || `${type.toUpperCase()}_UNIT`).toUpperCase();
        spawn(type, name);
        break;
      case 'ps':
        if (state.activeProcessId) {
          dispatch({ type: 'ADD_LOG', pid: state.activeProcessId, log: `PID  PPID  TYPE      STATUS   NAME`, stream: 'stdout' });
          Object.values(state.processes).forEach(p => {
             dispatch({ type: 'ADD_LOG', pid: state.activeProcessId, log: `${p.pid.padEnd(5)} ${ (p.ppid || '1').padEnd(5) } ${ p.type.padEnd(9) } ${ p.status.padEnd(8) } ${ p.name }`, stream: 'stdout' });
          });
        }
        break;
      case 'top':
        setMode('system');
        break;
      case 'mode':
        const mode = args[0] as OperationalMode;
        if (['build', 'system', 'network', 'terminal', 'diagnostics', 'surface'].includes(mode)) {
          setMode(mode);
        }
        break;
      case 'kill':
        if (args[0]) kill(args[0]);
        break;
      case 'clear':
        if (state.activeProcessId) {
           dispatch({ type: 'UPDATE_PROCESS', pid: state.activeProcessId, updates: { stdout: [], stderr: [] } });
        }
        break;
      default:
        dispatch({ type: 'ADD_EVENT', event: { 
          source: 'core.router',
          type: 'unit:error', 
          payload: { message: `EXEC_ERROR: INVALID_CMD [${action}]` },
          severity: 'error'
        }});
    }
  }, [spawn, kill, setMode, saveSnapshot, state.activeProcessId, state.processes, state.currentMode]);

  return (
    <EngineContext.Provider value={{ state, spawn, kill, setActive, setMode, boot, executeCommand, saveSnapshot, dispatch }}>
      {children}
    </EngineContext.Provider>
  );
};

export const useEngine = () => {
  const context = useContext(EngineContext);
  if (!context) throw new Error('useEngine must be used within EngineProvider');
  return context;
};
