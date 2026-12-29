import { useSyncExternalStore } from 'react';

export interface RequestLogEntry {
  readonly id: number;
  readonly timestamp: string;
  readonly method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  readonly endpoint: string;
  readonly status: number;
  readonly durationMs: number;
  readonly note?: string;
}

let nextId = 1;
let entries: ReadonlyArray<RequestLogEntry> = [];
const listeners = new Set<() => void>();

function notify(): void {
  for (const listener of listeners) {
    listener();
  }
}

export function pushRequestLog(entry: Omit<RequestLogEntry, 'id' | 'timestamp'>): void {
  const created: RequestLogEntry = {
    ...entry,
    id: nextId,
    timestamp: new Date().toLocaleTimeString('vi-VN', { hour12: false }),
  };
  nextId += 1;
  entries = [created, ...entries].slice(0, 20);
  notify();
}

export function clearRequestLog(): void {
  entries = [];
  notify();
}

export function useRequestLog(): ReadonlyArray<RequestLogEntry> {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => entries,
    () => entries,
  );
}
