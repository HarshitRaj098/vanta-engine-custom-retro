"use client"

import React, { createContext, useContext, useReducer, useCallback, ReactNode, useEffect } from 'react';
import { VantaProcess, UnitType, VantaEvent, OperationalMode, MachineState, MachineRegistry, MachineSnapshot } from '@/lib/engine/types';

/**
 * VANTA ENGINE PROTOCOL - STILLNESS PHASE
 * Stable machine orchestrator compressed around real operational loops.
 * Operational directness is prioritized over conceptual symmetry.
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
  activePreset: 'STABLE_OPS',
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

const MAX_UNITS = 12;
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
          snapshots: [...(state.registry.snapshots || []), newSnapshot].slice(-10)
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

  // PERSISTENCE PROTOCOL - DEFENSIVE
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
    const isPi = type === 'pi-node';
    
    const newProc: VantaProcess = {
      pid,
      name,
      type,
      status: 'initializing',
      stdout: [],
      stderr: [],
      startTime: Date.now(),
      port: isPi ? 2221 + (Object.keys(state.processes).length) : (type === 'service' || type === 'surface' ? 3000 + Math.floor(Math.random() * 100) : undefined),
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

    if (isPi) {
      dispatch({ type: 'ADD_LOG', pid, log: `[SYSTEM] INITIATING VIRTUAL PI-NODE BOOT...`, stream: 'stdout' });
      dispatch({ type: 'ADD_LOG', pid, log: `[KERNEL] Broadcom BCM2837 core recognized.`, stream: 'stdout' });
      dispatch({ type: 'ADD_LOG', pid, log: `[SYSTEM] Mounting /root (ext4) on /dev/vda1...`, stream: 'stdout' });
      dispatch({ type: 'ADD_LOG', pid, log: `[NETWORK] Enabling wlan0 interface...`, stream: 'stdout' });
    }

    setTimeout(() => {
      dispatch({ type: 'UPDATE_PROCESS', pid, updates: { 
        status: 'running',
        memoryUsage: isPi ? 128 : 10 + Math.random() * 15,
        cpuUsage: isPi ? 8 : 1 + Math.random() * 2
      } });
      
      if (isPi) {
        dispatch({ type: 'ADD_LOG', pid, log: `[READY] SSH Server active on port ${newProc.port}.`, stream: 'stdout' });
        dispatch({ type: 'ADD_LOG', pid, log: `[READY] Pi Node operational. Terminal attached.`, stream: 'stdout' });
      } else {
        dispatch({ type: 'ADD_LOG', pid, log: `[READY] Unit online: ${name} (${pid})`, stream: 'stdout' });
      }
    }, isPi ? 1500 : 400);
  }, [state.processes]);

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
  }, []);

  const executeCommand = useCallback((cmd: string) => {
    const parts = cmd.toLowerCase().trim().split(/\s+/);
    const action = parts[0];
    const args = parts.slice(1);
    
    // Command Mapping
    if (cmd.includes('create pi node') || cmd.includes('spawn pi')) {
       spawn('pi-node', `PI-NODE-0${Object.values(state.processes).filter(p => p.type === 'pi-node').length + 1}`);
       return;
    }

    switch(action) {
      case 'spawn':
        const type = args[0] as UnitType;
        const name = (args[1] || `${type.toUpperCase()}_UNIT`).toUpperCase();
        if (['service', 'automation', 'network', 'execution', 'surface', 'pi-node'].includes(type)) {
          spawn(type, name);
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
           spawn('surface', 'UI_NODE');
           spawn('service', 'API_GATEWAY');
           setMode('build');
        } else if (preset === 'MONITOR') {
           spawn('automation', 'METRIC_DAEMON');
           setMode('system');
        } else if (preset === 'PI' || preset === 'NODES') {
           spawn('pi-node', 'PI-01');
           spawn('pi-node', 'PI-02');
           setMode('network');
        }
        break;
      case 'analyze':
      case 'link':
        if (state.currentMode !== 'diagnostics') setMode('diagnostics');
        dispatch({ 
          type: 'ADD_EVENT', 
          event: { 
            source: 'coproc.alpha', 
            type: 'ai:coprocessor_signal', 
            payload: { message: 'MANUAL_LINK_REQUESTED' },
            severity: 'info' 
          } 
        });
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
          payload: { message: `PROTOCOL_ERROR: INVALID_CMD [${action}]` },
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
