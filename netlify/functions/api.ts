import serverless from "serverless-http";
import { createApp } from "../../server/src/app";

const app = createApp();
const handlerFn = serverless(app);

export const handler = async (event: any, context: any) => {
  if (context && typeof context === "object") {
    context.callbackWaitsForEmptyEventLoop = false;
  }
  // Normalize rewritten Netlify redirect paths back to Express mount paths (/api/v1/*, /health, /ready)
  if (event?.path && event.path.startsWith("/.netlify/functions/api")) {
    const suffix = event.path.slice("/.netlify/functions/api".length) || "/";
    event.path = suffix === "/v1" || suffix.startsWith("/v1/") ? `/api${suffix}` : suffix;
  }
  return handlerFn(event, context);
};
