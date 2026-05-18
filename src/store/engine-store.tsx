"use client"

import React, { createContext, useContext, useReducer, useCallback, ReactNode, useEffect } from 'react';
import { VantaProcess, SubsystemType, VantaEvent, OperationalMode, MachineState } from '@/lib/engine/types';

type Action =
  | { type: 'BOOT_SYSTEM' }
  | { type: 'TICK_SYSTEM' }
  | { type: 'SET_MODE'; mode: OperationalMode }
  | { type: 'ADD_PROCESS'; process: VantaProcess }
  | { type: 'UPDATE_PROCESS'; pid: string; updates: Partial<VantaProcess> }
  | { type: 'REMOVE_PROCESS'; pid: string }
  | { type: 'SET_ACTIVE'; pid: string }
  | { type: 'ADD_EVENT'; event: Omit<VantaEvent, 'id' | 'timestamp'> }
  | { type: 'ADD_LOG'; pid: string; log: string; stream: 'stdout' | 'stderr' }
  | { type: 'SET_PRESET'; preset: string };

const initialState: MachineState = {
  isBooted: false,
  currentMode: 'system',
  processes: {},
  activeProcessId: null,
  events: [],
  activePreset: null,
  coreTemp: 38,
  uptime: 0,
};

function engineReducer(state: MachineState, action: Action): MachineState {
  switch (action.type) {
    case 'BOOT_SYSTEM':
      return { ...state, isBooted: true };
    case 'TICK_SYSTEM':
      const tempDelta = Math.random() > 0.5 ? 0.1 : -0.1;
      return { 
        ...state, 
        uptime: state.uptime + 1,
        coreTemp: Math.min(85, Math.max(30, state.coreTemp + tempDelta))
      };
    case 'SET_MODE':
      return { ...state, currentMode: action.mode };
    case 'ADD_PROCESS':
      return {
        ...state,
        processes: { ...state.processes, [action.process.pid]: action.process },
        activeProcessId: action.process.pid,
      };
    case 'UPDATE_PROCESS':
      if (!state.processes[action.pid]) return state;
      return {
        ...state,
        processes: {
          ...state.processes,
          [action.pid]: { ...state.processes[action.pid], ...action.updates },
        },
      };
    case 'REMOVE_PROCESS':
      const { [action.pid]: _, ...remaining } = state.processes;
      return {
        ...state,
        processes: remaining,
        activeProcessId: state.activeProcessId === action.pid ? Object.keys(remaining)[0] || null : state.activeProcessId,
      };
    case 'SET_ACTIVE':
      return { ...state, activeProcessId: action.pid };
    case 'ADD_EVENT':
      const newEvent: VantaEvent = {
        ...action.event,
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
      };
      return { ...state, events: [newEvent, ...state.events].slice(0, 100) };
    case 'ADD_LOG':
      const proc = state.processes[action.pid];
      if (!proc) return state;
      return {
        ...state,
        processes: {
          ...state.processes,
          [action.pid]: {
            ...proc,
            [action.stream]: [...proc[action.stream], action.log].slice(-1000),
          },
        },
      };
    case 'SET_PRESET':
      return { ...state, activePreset: action.preset };
    default:
      return state;
  }
}

const EngineContext = createContext<{
  state: MachineState;
  spawn: (type: SubsystemType, name: string) => void;
  kill: (pid: string) => void;
  setActive: (pid: string) => void;
  setMode: (mode: OperationalMode) => void;
  boot: () => void;
  executeCommand: (cmd: string) => void;
  dispatch: React.Dispatch<Action>;
} | null>(null);

export const EngineProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(engineReducer, initialState);

  useEffect(() => {
    if (state.isBooted) {
      const interval = setInterval(() => {
        dispatch({ type: 'TICK_SYSTEM' });
        
        // Random operational events
        if (Math.random() > 0.8) {
           dispatch({ type: 'ADD_EVENT', event: { 
             type: 'core:telemetry', 
             payload: { load: Math.random() * 100 },
             severity: 'info'
           }});
        }
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [state.isBooted]);

  const spawn = useCallback((type: SubsystemType, name: string) => {
    const pid = Math.random().toString(36).substr(2, 6).toUpperCase();
    const newProc: VantaProcess = {
      pid,
      name,
      type,
      status: 'initializing',
      stdout: [],
      stderr: [],
      startTime: Date.now(),
      port: type === 'service' || type === 'surface' ? 3000 + Math.floor(Math.random() * 100) : undefined,
    };
    
    dispatch({ type: 'ADD_PROCESS', process: newProc });
    dispatch({ type: 'ADD_EVENT', event: { 
      type: 'subsystem:spawn', 
      payload: { pid, type, name },
      severity: 'info'
    }});

    // Simulate mechanical boot sequence for process
    setTimeout(() => {
      dispatch({ type: 'UPDATE_PROCESS', pid, updates: { 
        status: 'running',
        memoryUsage: 20 + Math.random() * 80,
        cpuUsage: 2 + Math.random() * 10
      } });
      dispatch({ type: 'ADD_LOG', pid, log: `[VANTACORE] Subsystem Bound: ${name} (PID:${pid})`, stream: 'stdout' });
      if (newProc.port) {
        dispatch({ type: 'ADD_EVENT', event: { 
          type: 'network:port_open', 
          payload: { pid, port: newProc.port },
          severity: 'info'
        }});
      }
    }, 1200);
  }, []);

  const kill = useCallback((pid: string) => {
    const proc = state.processes[pid];
    if (!proc) return;
    dispatch({ type: 'UPDATE_PROCESS', pid, updates: { status: 'stopping' } });
    dispatch({ type: 'ADD_EVENT', event: { 
      type: 'subsystem:exit', 
      payload: { pid, name: proc.name },
      severity: 'warning'
    }});
    setTimeout(() => {
      dispatch({ type: 'REMOVE_PROCESS', pid });
    }, 600);
  }, [state.processes]);

  const setActive = useCallback((pid: string) => {
    dispatch({ type: 'SET_ACTIVE', pid });
  }, []);

  const setMode = useCallback((mode: OperationalMode) => {
    dispatch({ type: 'SET_MODE', mode });
    dispatch({ type: 'ADD_EVENT', event: { 
      type: 'system:mode_change', 
      payload: { mode },
      severity: 'info'
    }});
  }, []);

  const boot = useCallback(() => {
    dispatch({ type: 'BOOT_SYSTEM' });
    dispatch({ type: 'ADD_EVENT', event: { 
      type: 'subsystem:spawn', 
      payload: { pid: 'KERNEL', type: 'service', name: 'CORE_KERNEL' },
      severity: 'info' 
    }});
  }, []);

  const applyPreset = useCallback((preset: string) => {
    dispatch({ type: 'SET_PRESET', preset });
    dispatch({ type: 'ADD_EVENT', event: { 
      type: 'system:preset_load', 
      payload: { preset },
      severity: 'info' 
    }});

    // Preset Orchestration
    if (preset === 'web') {
      spawn('service', 'API_CORE');
      setTimeout(() => spawn('surface', 'UI_NODE'), 1000);
      setTimeout(() => spawn('execution', 'STORAGE_FS'), 2000);
      setMode('build');
    } else if (preset === 'sec') {
      spawn('network', 'V_FIREWALL');
      spawn('automation', 'SCAN_DAEMON');
      setMode('network');
    }
  }, [spawn, setMode]);

  const executeCommand = useCallback((cmd: string) => {
    const parts = cmd.toLowerCase().trim().split(' ');
    const action = parts[0];
    const args = parts.slice(1);
    
    switch(action) {
      case 'spawn':
        const type = args[0] as SubsystemType;
        const name = args[1] || `${type.toUpperCase()}_CORE`;
        if (['service', 'automation', 'network', 'execution', 'surface'].includes(type)) {
          spawn(type, name);
        }
        break;
      case 'preset':
        if (args[0]) applyPreset(args[0]);
        break;
      case 'mode':
        const mode = args[0] as OperationalMode;
        if (['build', 'system', 'network', 'terminal', 'diagnostic'].includes(mode)) {
          setMode(mode);
        }
        break;
      case 'kill':
        if (args[0]) kill(args[0].toUpperCase());
        break;
      case 'clear':
        if (state.activeProcessId) {
           dispatch({ type: 'UPDATE_PROCESS', pid: state.activeProcessId, updates: { stdout: [], stderr: [] } });
        }
        break;
      default:
        dispatch({ type: 'ADD_EVENT', event: { 
          type: 'system:error', 
          payload: { message: `CORE_INVALID_SIGNAL: ${action}` },
          severity: 'error'
        }});
    }
  }, [spawn, kill, setMode, applyPreset, state.activeProcessId, state.processes]);

  return (
    <EngineContext.Provider value={{ state, spawn, kill, setActive, setMode, boot, executeCommand, dispatch }}>
      {children}
    </EngineContext.Provider>
  );
};

export const useEngine = () => {
  const context = useContext(EngineContext);
  if (!context) throw new Error('useEngine must be used within EngineProvider');
  return context;
};
