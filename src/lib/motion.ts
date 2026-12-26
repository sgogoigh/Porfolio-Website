// Motion preference: the OS setting, overridable in both directions by the footer toggle.
// The resolved value lives on <html data-reduced="true|false"> so CSS and JS agree.
import { useSyncExternalStore } from 'react';

import { MOTION_KEY, REDUCED_QUERY as QUERY } from './motion-boot';

export { MOTION_KEY };
export type MotionSetting = 'system' | 'on' | 'off';
const EVENT = 'motion-change';

export function readSetting(): MotionSetting {
  try {
    const v = localStorage.getItem(MOTION_KEY);
    return v === 'on' || v === 'off' ? v : 'system';
  } catch {
    return 'system';
  }
}

export function resolveReduced(setting: MotionSetting, systemReduced: boolean): boolean {
  if (setting === 'off') return true;
  if (setting === 'on') return false;
  return systemReduced;
}

export function isReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return resolveReduced(readSetting(), window.matchMedia(QUERY).matches);
}

function apply() {
  document.documentElement.dataset.reduced = String(isReducedMotion());
}

export function setMotionSetting(setting: MotionSetting) {
  try {
    if (setting === 'system') localStorage.removeItem(MOTION_KEY);
    else localStorage.setItem(MOTION_KEY, setting);
  } catch {
    /* storage unavailable: the choice lasts for this page only */
  }
  apply();
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(QUERY);
  const handler = () => {
    apply();
    onChange();
  };
  mq.addEventListener?.('change', handler);
  window.addEventListener(EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    mq.removeEventListener?.('change', handler);
    window.removeEventListener(EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}

/** True when motion should be reduced. Server render assumes motion is allowed. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, isReducedMotion, () => false);
}
