import { registerSW } from 'virtual:pwa-register';

type Listener = (status: { needRefresh: boolean; offlineReady: boolean }) => void;

let currentStatus = { needRefresh: false, offlineReady: false };
let updateRunner: ((reloadPage?: boolean) => Promise<void>) | null = null;
const listeners = new Set<Listener>();

function emit() {
  listeners.forEach((fn) => fn({ ...currentStatus }));
}

export function initPWA() {
  if (typeof window === 'undefined' || updateRunner) return;
  updateRunner = registerSW({
    immediate: true,
    onNeedRefresh() {
      currentStatus = { ...currentStatus, needRefresh: true };
      emit();
    },
    onOfflineReady() {
      currentStatus = { ...currentStatus, offlineReady: true };
      emit();
    },
  });
}

export function subscribePWAStatus(listener: Listener): () => void {
  listeners.add(listener);
  listener({ ...currentStatus });
  return () => {
    listeners.delete(listener);
  };
}

export async function applyPWAUpdate() {
  if (updateRunner) {
    await updateRunner(true);
  } else {
    window.location.reload();
  }
}

export function dismissPWAStatus() {
  currentStatus = { needRefresh: false, offlineReady: false };
  emit();
}
