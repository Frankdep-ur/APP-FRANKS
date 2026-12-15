import type { Href } from 'expo-router';

import { createStore } from '@/store/createStore';

export type ToastTone = 'info' | 'success' | 'error';

export interface Toast {
  id: number;
  title: string;
  message?: string;
  tone: ToastTone;
  /** Rota aberta ao tocar no aviso. */
  href?: Href;
  avatarUri?: string;
}

export const toastStore = createStore<Toast[]>([]);

let nextId = 1;
const DURATION_MS = 4200;

export function showToast(toast: Omit<Toast, 'id' | 'tone'> & { tone?: ToastTone }) {
  const id = nextId++;
  toastStore.setState((list) => [...list.slice(-2), { tone: 'info', ...toast, id }]);
  setTimeout(() => dismissToast(id), DURATION_MS);
}

export function dismissToast(id: number) {
  toastStore.setState((list) => (list.some((t) => t.id === id) ? list.filter((t) => t.id !== id) : list));
}
