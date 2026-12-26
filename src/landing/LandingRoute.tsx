import { lazy, Suspense } from "react";
import { getLoadedLanding, preloadLanding } from "./landingLoader";

const LazyLanding = lazy(preloadLanding);

export default function LandingRoute() {
  const Loaded = getLoadedLanding();
  // Stable module-level reference (set once by preloadLanding), not a component created per render.
  // eslint-disable-next-line react-hooks/static-components
  if (Loaded) return <Loaded />;
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#060807]" />}>
      <LazyLanding />
    </Suspense>
  );
}
