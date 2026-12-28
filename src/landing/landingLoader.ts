import type { ComponentType } from "react";

// The landing page is its own chunk, so dashboard users never download it. On "/", main.tsx
// awaits preloadLanding() before hydrating, so the prerendered HTML hydrates without suspending.
let loaded: ComponentType | null = null;

export const getLoadedLanding = () => loaded;

export function preloadLanding() {
  return import("./LandingPage").then((m) => {
    loaded = m.default;
    return m;
  });
}
