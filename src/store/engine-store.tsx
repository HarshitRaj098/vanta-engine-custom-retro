
"use client"

import React, { createContext, useContext, useReducer, useCallback, ReactNode, useEffect } from 'react';
import { VantaProcess, UnitType, VantaEvent, OperationalMode, MachineState, MachineRegistry, MachineSnapshot } from '@/lib/engine/types';

/**
 * VANTA ENGINE PROTOCOL - STABLE RELEASE
 * Core machine orchestrator managing state persistence, event-first logic, and unit governance.
 * Locked for operational stability.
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
  machineId: 'VANTA-DECK-01',
  os: 'VantaOS v2.5',
  kernelVersion: '6.2.0-vanta-stable',
  uptime: 0,
  coreTemp: 38,
  coreHealth: 100,
  signalLock: true,
  activePreset: 'QUIET_OPS',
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

const MAX_UNITS = 8;
const MAX_EVENT_LOGS = 100;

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
      const tempDelta = Math.random() > 0.5 ? 0.01 : -0.01;
      newState = { 
        ...state, 
        registry: {
          ...state.registry,
          uptime: state.registry.uptime + 1,
          coreTemp: Math.min(85, Math.max(30, state.registry.coreTemp + tempDelta)),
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
           payload: { message: 'UNIT_LIMIT_REACHED' },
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
            [action.stream]: [...proc[action.stream], action.log].slice(-500),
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
        processes: Object.values(state.processes).map(p => ({ name: p.name, type: p.type }))
      };
      newState = {
        ...state,
        registry: {
          ...state.registry,
          snapshots: [...(state.registry.snapshots || []), newSnapshot]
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

  // STABLE PERSISTENCE
  if (typeof window !== 'undefined' && action.type !== 'TICK_SYSTEM') {
    localStorage.setItem('VANTA_MACHINE_STATE', JSON.stringify({
      currentMode: newState.currentMode,
      activeProcessId: newState.activeProcessId,
      registry: {
        ...newState.registry,
        snapshots: newState.registry.snapshots || []
      }
    }));
  }

  return newState;
}

const EngineContext = createContext<{
  state: MachineState;
  spawn: (type: UnitType, name: string) => void;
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

  // CORE OPERATIONAL TICK
  useEffect(() => {
    if (state.isBooted) {
      const interval = setInterval(() => {
        dispatch({ type: 'TICK_SYSTEM' });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [state.isBooted]);

  const spawn = useCallback((type: UnitType, name: string) => {
    const pid = Math.random().toString(36).substr(2, 4).toUpperCase();
    const newProc: VantaProcess = {
      pid,
      name,
      type,
      status: 'initializing',
      stdout: [],
      stderr: [],
      startTime: Date.now(),
      port: type === 'service' || type === 'surface' ? 3000 + Math.floor(Math.random() * 100) : undefined,
      memoryUsage: 0,
      cpuUsage: 0,
      crashCount: 0
    };
    
    dispatch({ type: 'ADD_PROCESS', process: newProc });
    dispatch({ type: 'ADD_EVENT', event: { 
      source: 'unit.supervisor',
      type: 'unit:spawn', 
      payload: { pid, type, name },
      severity: 'info'
    }});

    setTimeout(() => {
      dispatch({ type: 'UPDATE_PROCESS', pid, updates: { 
        status: 'running',
        memoryUsage: 15 + Math.random() * 10,
        cpuUsage: 1 + Math.random() * 3
      } });
      dispatch({ type: 'ADD_LOG', pid, log: `[SYSTEM] Unit established: ${name} (ID:${pid})`, stream: 'stdout' });
    }, 400);
  }, []);

  const kill = useCallback((pid: string) => {
    const proc = state.processes[pid];
    if (!proc) return;
    dispatch({ type: 'UPDATE_PROCESS', pid, updates: { status: 'stopping' } });
    dispatch({ type: 'ADD_EVENT', event: { 
      source: 'unit.supervisor',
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
    
    dispatch({ type: 'ADD_EVENT', event: { 
      source: 'core.init',
      type: 'system:snapshot_load', 
      payload: { message: restored ? 'MACHINE_READY_REHOS' : 'MACHINE_READY_COLD' },
      severity: 'info'
    }});
  }, []);

  const executeCommand = useCallback((cmd: string) => {
    const parts = cmd.toLowerCase().trim().split(/\s+/);
    const action = parts[0];
    const args = parts.slice(1);
    
    switch(action) {
      case 'spawn':
        const type = args[0] as UnitType;
        if (['service', 'automation', 'network', 'execution', 'surface'].includes(type)) {
          spawn(type, (args[1] || `${type.toUpperCase()}_UNIT`).toUpperCase());
        }
        break;
      case 'mode':
        const mode = args[0] as OperationalMode;
        if (['build', 'system', 'network', 'terminal', 'diagnostics'].includes(mode)) {
          setMode(mode);
        }
        break;
      case 'kill':
        if (args[0]) kill(args[0].toUpperCase());
        break;
      case 'snapshot':
        if (args[0] === 'save' && args[1]) {
          saveSnapshot(args[1].toUpperCase());
        }
        break;
      case 'preset':
        const preset = args[0]?.toUpperCase();
        if (preset === 'WEB') {
           spawn('surface', 'INTERFACE_01');
           spawn('service', 'API_CORE');
           spawn('execution', 'DATA_STORE');
           setMode('build');
        } else if (preset === 'SECURE') {
           spawn('network', 'GATEWAY');
           spawn('automation', 'SCANNER');
           setMode('network');
        }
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
          payload: { message: `PROTOCOL_ERROR: UNKNOWN_COMMAND [${action}]` },
          severity: 'error'
        }});
    }
  }, [spawn, kill, setMode, saveSnapshot, state.activeProcessId]);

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
