"use client"

import React, { createContext, useContext, useReducer, useCallback, ReactNode } from 'react';
import { VantaProcess, SubsystemType, VantaEvent, OperationalMode } from '@/lib/engine/types';

interface EngineState {
  processes: Record<string, VantaProcess>;
  activeProcessId: string | null;
  events: VantaEvent[];
  currentMode: OperationalMode;
  isBooted: boolean;
}

type Action =
  | { type: 'BOOT_SYSTEM' }
  | { type: 'SET_MODE'; mode: OperationalMode }
  | { type: 'ADD_PROCESS'; process: VantaProcess }
  | { type: 'UPDATE_PROCESS'; pid: string; updates: Partial<VantaProcess> }
  | { type: 'REMOVE_PROCESS'; pid: string }
  | { type: 'SET_ACTIVE'; pid: string }
  | { type: 'ADD_EVENT'; event: VantaEvent }
  | { type: 'ADD_LOG'; pid: string; log: string; stream: 'stdout' | 'stderr' };

const initialState: EngineState = {
  processes: {},
  activeProcessId: null,
  events: [],
  currentMode: 'system',
  isBooted: false,
};

function engineReducer(state: EngineState, action: Action): EngineState {
  switch (action.type) {
    case 'BOOT_SYSTEM':
      return { ...state, isBooted: true };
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
      return { ...state, events: [action.event, ...state.events].slice(0, 50) };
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
    default:
      return state;
  }
}

const EngineContext = createContext<{
  state: EngineState;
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

  const spawn = useCallback((type: SubsystemType, name: string) => {
    const pid = Math.random().toString(36).substr(2, 9);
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
    dispatch({ type: 'ADD_EVENT', event: { type: 'subsystem:spawn', payload: { pid, type } } });

    setTimeout(() => {
      dispatch({ type: 'UPDATE_PROCESS', pid, updates: { 
        status: 'running',
        memoryUsage: Math.random() * 256,
        cpuUsage: Math.random() * 15
      } });
      dispatch({ type: 'ADD_LOG', pid, log: `[CORE] Subsystem ${name} initialized. PID:${pid}`, stream: 'stdout' });
      dispatch({ type: 'ADD_LOG', pid, log: `[CORE] Routing ${type.toUpperCase()} traffic to port ${newProc.port || 'VIRTUAL'}`, stream: 'stdout' });
    }, 800);
  }, []);

  const kill = useCallback((pid: string) => {
    dispatch({ type: 'UPDATE_PROCESS', pid, updates: { status: 'stopping' } });
    dispatch({ type: 'ADD_EVENT', event: { type: 'subsystem:exit', payload: { pid, code: 0 } } });
    setTimeout(() => {
      dispatch({ type: 'REMOVE_PROCESS', pid });
    }, 400);
  }, []);

  const setActive = useCallback((pid: string) => {
    dispatch({ type: 'SET_ACTIVE', pid });
  }, []);

  const setMode = useCallback((mode: OperationalMode) => {
    dispatch({ type: 'SET_MODE', mode });
    dispatch({ type: 'ADD_EVENT', event: { type: 'system:mode_change', payload: { mode } } });
  }, []);

  const boot = useCallback(() => {
    dispatch({ type: 'BOOT_SYSTEM' });
  }, []);

  const executeCommand = useCallback((cmd: string) => {
    const [action, ...args] = cmd.toLowerCase().trim().split(' ');
    
    switch(action) {
      case 'spawn':
        const type = args[0] as SubsystemType;
        const name = args[1] || `${type.toUpperCase()}_CORE`;
        if (['service', 'automation', 'network', 'execution', 'surface'].includes(type)) {
          spawn(type, name);
        }
        break;
      case 'mode':
        const mode = args[0] as OperationalMode;
        if (['build', 'system', 'network', 'terminal', 'diagnostic'].includes(mode)) {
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
        console.log("UNKNOWN_COMMAND:", cmd);
    }
  }, [spawn, kill, setMode, state.activeProcessId]);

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
