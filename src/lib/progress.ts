"use client";

import { useSyncExternalStore } from "react";

/**
 * Прогресс по вопросам — в localStorage браузера, ключ — id вопроса (раздел/подраздел/вопрос).
 * Почему не сервер: сайт личный и без входа; перенос между устройствами пока не нужен
 * (см. docs/decisions.md). Если переименовать файл вопроса, его отметка потеряется.
 */
export type Status = "learned" | "repeat";
type State = Record<string, Status>;

const KEY = "sobes.progress.v1";
const EMPTY: State = {};
let state: State | null = null;
const listeners = new Set<() => void>();

function read(): State {
  if (state) return state;
  try {
    state = JSON.parse(localStorage.getItem(KEY) || "{}") as State;
  } catch {
    state = {};
  }
  return state;
}

export function setStatus(id: string, status: Status | null) {
  const next = { ...read() };
  if (status) next[id] = status;
  else delete next[id];
  state = next;
  localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  // Отметка в другой вкладке — обновляем и эту
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    state = null;
    cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

/** На сервере и при первой отрисовке прогресс пустой — так разметка совпадает при гидратации. */
export const useProgress = () => useSyncExternalStore(subscribe, read, () => EMPTY);

export const countLearned = (ids: string[], p: State) => ids.reduce((n, id) => n + (p[id] === "learned" ? 1 : 0), 0);
