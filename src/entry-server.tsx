// Build-time prerender of the public landing page (see scripts/prerender.mjs). Not shipped to browsers.
import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router";
import { TRPCProvider } from "@/providers/trpc";
import App from "./App";
import { preloadLanding } from "./landing/landingLoader";

export async function render(url = "/") {
  await preloadLanding();
  return renderToString(
    <StrictMode>
      <StaticRouter location={url}>
        <TRPCProvider>
          <App />
        </TRPCProvider>
      </StaticRouter>
    </StrictMode>,
  );
}
