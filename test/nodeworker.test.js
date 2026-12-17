import { assert } from "chai";
import Worker from "../src/nodeworker.js";
import { execFileSync } from "child_process";
import fs from "fs";
import os from "os";
import path from "path";

// The Node shim of the browser Worker API threadman uses. A worker_threads
// worker can end without an 'error' event -- process.exit() in its code, a
// fatal native error -- which a browser-style consumer never hears about
// (there is no 'exit' event in that API): the task it was running would
// wait forever.
describe("nodeworker shim", function () {

    function dataUrl(src) {
        return "data:application/javascript;base64," + Buffer.from(src).toString("base64");
    }

    // Every 'error' event the worker dispatches within `ms` of the call.
    function errorsWithin(w, ms) {
        const seen = [];
        w.addEventListener("error", (e) => seen.push(e));
        return new Promise((resolve) => setTimeout(() => resolve(seen), ms));
    }

    it("reports a worker that exits on its own to the error listeners", async () => {
        const w = new Worker(dataUrl("self.onmessage = () => process.exit(3);"));
        const errors = errorsWithin(w, 1500);
        w.postMessage("go");
        const seen = await errors;
        assert.strictEqual(seen.length, 1);
        assert.match(seen[0].message, /exit code 3/);
    });

    it("reports an uncaught error once, not again when the thread then exits", async () => {
        const w = new Worker(dataUrl("self.onmessage = () => { throw new Error(\"boom\"); };"));
        const errors = errorsWithin(w, 1500);
        w.postMessage("go");
        const seen = await errors;
        assert.deepEqual(seen.map((e) => e.message), ["boom"]);
    });

    // threadman's worker answers TERMINATE with "terminated" and then
    // self.close() -- the graceful half of its two-phase shutdown.
    it("self.close() ends the thread quietly, after the messages posted before it", async () => {
        const w = new Worker(dataUrl("self.onmessage = () => { self.postMessage(\"bye\"); self.close(); };"));
        const errors = errorsWithin(w, 1000);
        const messages = [];
        w.addEventListener("message", (e) => messages.push(e.data));
        const exited = new Promise((resolve) => w._worker.once("exit", resolve));
        w.postMessage("go");
        await exited;
        assert.deepEqual(messages, ["bye"]);
        assert.deepEqual(await errors, []);
    });

    // Runs `node <flags> --input-type=module -e <parent>`: the parent
    // starts one shim worker running workerSrc and prints what it posts.
    function runInChildNode(flags, workerSrc) {
        const shim = new URL("../src/nodeworker.js", import.meta.url).href;
        const parent = `import Worker from ${JSON.stringify(shim)};
            const w = new Worker(${JSON.stringify(dataUrl(workerSrc))});
            w.addEventListener("message", (e) => { console.log(e.data); w.terminate(); });
            w.addEventListener("error", (e) => { console.log("error: " + e.message); w.terminate(); });
            w.postMessage("go");`;
        return execFileSync(process.execPath, [...flags, "--input-type=module", "-e", parent],
            { encoding: "utf8", timeout: 20000 }).trim();
    }

    // web-worker's threads inherited the parent's Node flags, so
    // `node --cpu-prof` profiled the workers too: one profile per thread.
    it("workers inherit the parent's Node flags (--cpu-prof profiles them too)", () => {
        const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nodeworker-prof-"));
        try {
            assert.strictEqual(runInChildNode(["--cpu-prof", "--cpu-prof-dir=" + dir],
                "self.onmessage = () => self.postMessage(\"up\");"), "up");
            assert.strictEqual(fs.readdirSync(dir).filter((f) => f.endsWith(".cpuprofile")).length, 2);
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });

    // An inherited --input-type=module makes the eval'd worker an ES
    // module, where `require` does not exist.
    it("a worker boots under a parent run as `node --input-type=module -e`", () => {
        assert.strictEqual(runInChildNode([], "self.onmessage = () => self.postMessage(\"up\");"), "up");
    });

    it("is silent about the terminate() it was asked for", async () => {
        const w = new Worker(dataUrl("self.onmessage = () => {};"));
        const errors = errorsWithin(w, 500);
        await w.terminate();
        assert.deepEqual(await errors, []);
    });
});
