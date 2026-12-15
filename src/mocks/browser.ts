import { setupWorker } from "msw/browser";
import { createHandlers } from "./handlers";

export async function startMockServer(baseUrl: string) {
  await setupWorker(...createHandlers(baseUrl)).start({
    onUnhandledFrame: "bypass",
    quiet: true,
  });
}
