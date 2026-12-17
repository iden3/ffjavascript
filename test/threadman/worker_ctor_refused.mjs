// The platform can refuse to create a worker: `new Worker()` throws
// synchronously (a CSP forbidding data:/blob: workers, a process thread
// limit). Simulated at the boundary threadman talks to, the node Worker shim,
// which refusing_worker_hooks.mjs replaces with refusing_nodeworker.mjs.
//
// Runs as its OWN process: the replacement has to be in place before
// threadman is first imported, which in a shared test process another test
// file has already done.
//
//   node worker_ctor_refused.mjs serve | crash
import { register } from "node:module";
import assert from "node:assert";

register("./refusing_worker_hooks.mjs", import.meta.url);
const ctl = globalThis.refusingWorkerCtl = { constructions: 0, allow: 1, crashOnTask: false };
const { default: buildBn128 } = await import("../../src/bn128.js");

// n affine copies of G with scalars 1..n (one byte each): sum(k) * G.
function inputs(G1, n) {
    const sG = G1.F.n8 * 2;
    const gAffine = G1.toAffine(G1.g);
    const bases = new Uint8Array(n * sG);
    const scalars = new Uint8Array(n * 32);
    let sum = 0n;
    for (let i = 0; i < n; i++) {
        bases.set(gAffine, i * sG);
        const k = (i % 251) + 1;
        scalars[i * 32] = k;
        sum += BigInt(k);
    }
    return { bases, scalars, expected: G1.timesScalar(G1.g, sum) };
}

const scenario = process.argv[2];
const curve = await buildBn128();
const G1 = curve.G1;

if (scenario === "serve") {
    // Tasks are served by the worker that exists when more cannot be created
    assert.ok(curve.tm.concurrency > 1, "precondition: more than one worker slot");
    const { bases, scalars, expected } = inputs(G1, 3 * 4096);
    const res = await G1.multiExpAffine(bases, scalars);
    assert.ok(G1.eq(res, expected), "the multiexp is right");
    assert.ok(ctl.constructions > 1, "precondition: further workers were attempted");
} else if (scenario === "crash") {
    // Queued tasks fail, not hang, when the only worker dies and no other can
    // be created. One slot (a single-core machine): the chunks queue behind
    // the worker, and only the crash handler's respawn meets the refusal.
    curve.tm.concurrency = 1;
    ctl.crashOnTask = true;
    const { bases, scalars } = inputs(G1, 3 * 4096);
    let timer;
    const hung = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error("multiexp hung")), 5000); });
    await assert.rejects(Promise.race([G1.multiExpAffine(bases, scalars), hung]), /simulated|Worker/);
    clearTimeout(timer);
} else {
    throw new Error("unknown scenario: " + scenario);
}

await curve.terminate();
console.log("OK worker_ctor_refused " + scenario);
