import { execFileSync } from "child_process";
import { fileURLToPath } from "url";
import path from "path";

// The platform can refuse to create a worker: `new Worker()` throws
// synchronously (a CSP forbidding data:/blob: workers, a process thread
// limit). Each case runs in its own process with the node Worker shim
// replaced (test/threadman/worker_ctor_refused.mjs).
describe("ThreadManager when the platform refuses to create workers", function () {
    const harness = path.join(path.dirname(fileURLToPath(import.meta.url)), "threadman", "worker_ctor_refused.mjs");
    const run = (scenario) => execFileSync(process.execPath, [harness, scenario],
        { stdio: "inherit", timeout: 120_000, killSignal: "SIGKILL" });

    it("tasks are served by the worker that exists when more cannot be created", () => run("serve"));

    it("queued tasks fail, not hang, when the only worker dies and no other can be created", () => run("crash"));
});
