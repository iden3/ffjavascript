import { rejects } from "assert";
import buildThreadManager from "../src/threadman.js";
import * as bn128wasmPrebuilt from "../src/wasm/bn128_wasm.js";
import { base64ToUint8Array } from "../src/wasm/base64.js";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

describe("threadman dispatch", function () {
    // A task whose dispatch fails (a detached transfer buffer) frees its
    // slot again at once. The dispatch loop had already moved past that
    // slot, so the next queued task waited for some later event -- another
    // task finishing, or the worker's idle timer.
    it("a task queued behind one whose dispatch fails is dispatched at once", async () => {
        const wasm = {
            code: base64ToUint8Array(bn128wasmPrebuilt.code),
            pq: bn128wasmPrebuilt.pq, pr: bn128wasmPrebuilt.pr,
            pG1gen: bn128wasmPrebuilt.pG1gen, pG1zero: bn128wasmPrebuilt.pG1zero,
            pG2gen: bn128wasmPrebuilt.pG2gen, pG2zero: bn128wasmPrebuilt.pG2zero,
            pOneT: bn128wasmPrebuilt.pOneT, n8q: 32,
        };
        // no idle recycling during the test: it would mask the stall
        const tm = await buildThreadManager(wasm, false, { terminationTimeout: 60000 });
        tm.concurrency = 1;
        try {
            const task = () => [{ cmd: "ALLOC", var: 0, len: 32 }];
            await tm.queueAction(task()); // one initialized worker

            const detached = new ArrayBuffer(8);
            structuredClone(detached, { transfer: [detached] });

            // queued while the worker is busy, so the pass that runs when it
            // finishes meets the failing dispatch first
            const busy = tm.queueAction(task());
            const bad = tm.queueAction(task(), [detached]);
            const good = tm.queueAction(task());
            await busy;
            await rejects(bad, /detached/);
            await Promise.race([
                good,
                sleep(2000).then(() => { throw new Error("the task behind the failed dispatch was not dispatched"); }),
            ]);
        } finally {
            await tm.terminate();
        }
    });
});
