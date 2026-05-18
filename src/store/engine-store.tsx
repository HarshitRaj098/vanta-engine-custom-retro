"use client"

import React, { createContext, useContext, useReducer, useCallback, ReactNode } from 'react';
import { VantaProcess, RuntimeType, VantaEvent } from '@/lib/engine/types';

interface EngineState {
  processes: Record<string, VantaProcess>;
  activeProcessId: string | null;
  events: VantaEvent[];
}

type Action =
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
};

function engineReducer(state: EngineState, action: Action): EngineState {
  switch (action.type) {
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
  spawn: (type: RuntimeType, name: string) => void;
  kill: (pid: string) => void;
  setActive: (pid: string) => void;
  dispatch: React.Dispatch<Action>;
} | null>(null);

export const EngineProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(engineReducer, initialState);

  const spawn = useCallback((type: RuntimeType, name: string) => {
    const pid = Math.random().toString(36).substr(2, 9);
    const newProc: VantaProcess = {
      pid,
      name,
      type,
      status: 'initializing',
      stdout: [],
      stderr: [],
      startTime: Date.now(),
      port: type === 'node' || type === 'react' ? 3000 + Math.floor(Math.random() * 100) : undefined,
    };
    
    dispatch({ type: 'ADD_PROCESS', process: newProc });
    dispatch({ type: 'ADD_EVENT', event: { type: 'runtime:spawn', payload: { pid, type } } });

    // Simulate startup
    setTimeout(() => {
      dispatch({ type: 'UPDATE_PROCESS', pid, updates: { status: 'running' } });
      dispatch({ type: 'ADD_LOG', pid, log: `[SYSTEM] Process ${name} (${pid}) started on port ${newProc.port || 'N/A'}`, stream: 'stdout' });
      dispatch({ type: 'ADD_LOG', pid, log: `[SYSTEM] ${type.toUpperCase()} Runtime initialized successfully.`, stream: 'stdout' });
    }, 800);
  }, []);

  const kill = useCallback((pid: string) => {
    dispatch({ type: 'UPDATE_PROCESS', pid, updates: { status: 'stopping' } });
    dispatch({ type: 'ADD_EVENT', event: { type: 'runtime:exit', payload: { pid, code: 0 } } });
    setTimeout(() => {
      dispatch({ type: 'REMOVE_PROCESS', pid });
    }, 400);
  }, []);

  const setActive = useCallback((pid: string) => {
    dispatch({ type: 'SET_ACTIVE', pid });
  }, []);

  return (
    <EngineContext.Provider value={{ state, spawn, kill, setActive, dispatch }}>
      {children}
    </EngineContext.Provider>
  );
};

export const useEngine = () => {
  const context = useContext(EngineContext);
  if (!context) throw new Error('useEngine must be used within EngineProvider');
  return context;
};
