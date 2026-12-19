
// ClayFolks Pro unlock helper for the React apps: tracks the license state from pro-gate.js.
// Made by Farbod Yekta.
import { useSyncExternalStore } from "react";

type ProState = { unlocked: boolean; via: string | null };
type Controller = {
  isUnlocked: () => boolean;
  state: () => ProState;
  onChange: (fn: (s: ProState) => void) => void;
  requirePro: (feature?: string) => boolean;
  open: () => void;
  lock: () => void;
};
type Win = Window & {
  ClayFolksPro?: { init: (opts: Record<string, unknown>) => Controller };
  ClayFolksProConfig?: { slug: string; code: string; appName: string; buyAppUrl: string; buyAllUrl: string };
  __cfPro?: Controller;
};

export const PRO_PILL = "\uD83D\uDD12 Pro";

let controller: Controller | null = null;
let unlocked = false;
const listeners = new Set<() => void>();

/** Start the Pro gate once and mount the status badge. Safe to call more than once. */
export function initPro(freeLabel?: string): void {
  if (controller || typeof window === "undefined") return;
  const w = window as Win;
  const cfg = w.ClayFolksProConfig;
  if (!w.ClayFolksPro || !cfg) return;
  controller = w.ClayFolksPro.init({
    app: cfg.slug,
    buyAppUrl: cfg.buyAppUrl,
    buyAllUrl: cfg.buyAllUrl,
    freeLabel: freeLabel || "Free Tier \u00B7 ~25% features",
    onChange: (s: ProState) => {
      unlocked = !!s.unlocked;
      listeners.forEach((fn) => fn());
    },
  });
  w.__cfPro = controller;
  unlocked = controller.isUnlocked();
}

export function isPro(): boolean {
  return controller ? controller.isUnlocked() : unlocked;
}

/** Returns true when Pro is active; otherwise opens the Unlock Pro modal and returns false. */
export function requirePro(feature?: string): boolean {
  if (isPro()) return true;
  if (controller) controller.requirePro(feature);
  return false;
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function usePro(): boolean {
  return useSyncExternalStore(subscribe, () => unlocked, () => false);
}

/** Small "🔒 Pro" pill for locked tabs, buttons and list items. */
export function ProPill({ className }: { className?: string }) {
  return (
    <span className={"cf-lock-pill" + (className ? " " + className : "")} aria-hidden="true">
      {PRO_PILL}
    </span>
  );
}
