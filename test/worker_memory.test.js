import { assert } from "chai";
import { rejects } from "assert";
import buildBn128 from "../src/bn128.js";

// Workers survive a failed task and keep serving. Each task bump-allocates in
// the worker's WASM memory (at most 2 GiB) and must give that space back
// however the task ends -- otherwise every failure leaks it, and once the
// pointer runs past the end of memory every later task on that worker fails.
// The single-threaded task manager runs the same task code as a worker, on
// the main thread, which makes "the same worker" deterministic here.
describe("worker task memory", function () {
    let curve, Fr;

    // A fresh curve per test: a leak in one test must not fail the next.
    beforeEach(async () => {
        curve = await buildBn128(true);
        Fr = curve.Fr;
    });
    afterEach(async () => {
        await curve.terminate();
    });

    // A normal operation whose result is checked algebraically: x * x^-1 = 1.
    async function batchInverseWorks() {
        const n = 16;
        const buff = new Uint8Array(n * Fr.n8);
        for (let i = 0; i < n; i++) buff.set(Fr.e(i * 31 + 2), i * Fr.n8);
        const inv = await Fr.batchInverse(buff);
        for (let i = 0; i < n; i++) {
            const x = buff.slice(i * Fr.n8, (i + 1) * Fr.n8);
            const y = inv.slice(i * Fr.n8, (i + 1) * Fr.n8);
            assert(Fr.eq(Fr.mul(x, y), Fr.one), `x * x^-1 != 1 at ${i}`);
        }
    }

    it("a task that fails after allocating gives the memory back", async () => {
        const big = 1.5 * 2 ** 30;   // more than half of the 2 GiB a worker can grow to
        const failing = [{cmd: "ALLOC", var: 0, len: big}, {cmd: "NO_SUCH_CMD"}];
        await rejects(curve.tm.queueAction(failing));

        // Fits only if the failed task's 1.5 GiB was released.
        const marker = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8]);
        const res = await curve.tm.queueAction([
            {cmd: "ALLOC", var: 0, len: big},
            {cmd: "ALLOCSET", var: 1, buff: marker},
            {cmd: "GET", out: 0, var: 1, len: 8},
        ]);
        assert.deepEqual([...res[0]], [...marker]);
        await batchInverseWorks();
    });

    it("a plain-path multiexp whose bucket table needs room past the last allocation succeeds", async () => {
        // The plain wasm multiexp takes its bucket table (2^(c-1) jacobian
        // points) from the bump pointer without growing memory, relying on
        // the allocator leaving room past what the task allocated. 2^17
        // points with 4-byte scalars run as a few large chunks on one
        // thread, so the table is far bigger than any page rounding.
        const G1 = curve.G1;
        const n = 1 << 17, sG = G1.F.n8 * 2;
        const g = G1.toAffine(G1.g);
        const bases = new Uint8Array(n * sG), scalars = new Uint8Array(n * 4);
        const dv = new DataView(scalars.buffer);
        let sum = 0n;
        for (let i = 0; i < n; i++) {
            bases.set(g, i * sG);
            const k = Math.imul(i, 2654435761) >>> 0;
            dv.setUint32(i * 4, k, true);
            sum += BigInt(k);
        }
        const res = await G1.multiExpAffine(bases, scalars, undefined, "", { batch: "disabled" });
        assert(G1.eq(res, G1.timesScalar(G1.g, sum)), "sum(k_i)·G");
    });

    it("allocations in one task stay disjoint when the memory grows between them", async () => {
        // The worker starts with 1.6 MB, so a 64 MiB allocation must grow it.
        const a = new Uint8Array([0xA1, 0xA2, 0xA3, 0xA4]);
        const b = new Uint8Array([0xB1, 0xB2, 0xB3, 0xB4]);
        const res = await curve.tm.queueAction([
            {cmd: "ALLOC", var: 0, len: 64 * 2 ** 20},
            {cmd: "SET", var: 0, buff: a},
            {cmd: "ALLOCSET", var: 1, buff: b},
            {cmd: "GET", out: 0, var: 0, len: 4},
            {cmd: "GET", out: 1, var: 1, len: 4},
        ]);
        assert.deepEqual([...res[0]], [...a], "var 0 was overwritten by var 1");
        assert.deepEqual([...res[1]], [...b]);
    });

    it("an allocation larger than worker memory can grow to fails the task, and the worker stays usable", async () => {
        const tooBig = [{cmd: "ALLOC", var: 0, len: 3 * 2 ** 30}, {cmd: "GET", out: 0, var: 0, len: 32}];
        await rejects(curve.tm.queueAction(tooBig));
        await batchInverseWorks();
    });
});
