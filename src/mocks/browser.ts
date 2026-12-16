import { setupWorker } from "msw/browser";
import { createHandlers } from "./handlers";
import { mockServers } from "./servers";

export async function startMockServer() {
  await setupWorker(...mockServers.flatMap(createHandlers)).start({
    onUnhandledFrame: "bypass",
    quiet: true,
  });
}
