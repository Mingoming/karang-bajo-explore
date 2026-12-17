"use client";

import { useSyncExternalStore, type ReactNode } from "react";

let scrolled = false;

function findLeadPhoto() {
  return document.querySelector<HTMLImageElement>('img[fetchpriority="high"]');
}

function subscribe(onChange: () => void) {
  const lead = findLeadPhoto();
  const onScroll = () => {
    scrolled = true;
    onChange();
  };
  lead?.addEventListener("load", onChange);
  lead?.addEventListener("error", onChange);
  window.addEventListener("scroll", onScroll, { once: true, passive: true });
  return () => {
    lead?.removeEventListener("load", onChange);
    lead?.removeEventListener("error", onChange);
    window.removeEventListener("scroll", onScroll);
  };
}

/**
 * Holds photos further down until the lead photo has finished, so they do not
 * share a slow connection with it. Scrolling releases them at once, and
 * visitors without scripts still get them.
 */
export function AfterLead({ children }: Readonly<{ children: ReactNode }>) {
  const ready = useSyncExternalStore(
    subscribe,
    () => scrolled || (findLeadPhoto()?.complete ?? true),
    () => false,
  );
  return ready ? children : <noscript>{children}</noscript>;
}
