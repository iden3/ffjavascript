import { assert } from "chai";
import buildBn128 from "../src/bn128.js";
import buildBls12381 from "../src/bls12381.js";
import buildBls12377 from "../src/bls12377.js";

// Lifecycle of the cached, shared curve and its thread manager: terminate()
// is called by one holder of an object that others may still hold.
describe("curve lifecycle", function () {

    async function someWork(curve) {
        const Fr = curve.Fr;
        const n = 64;
        const buff = new Uint8Array(n * Fr.n8);
        for (let i = 0; i < n; i++) buff.set(Fr.e(i + 1), i * Fr.n8);
        return Fr.batchApplyKey(buff, Fr.e(1), Fr.e(2));
    }

    it("terminate() of a single-threaded thread manager resolves", async () => {
        // A browser without Worker forces single-thread while the curve was
        // requested multi-threaded, so curve.terminate() reaches the thread
        // manager, which has no worker pool.
        const curve = await buildBn128(true);
        await curve.tm.terminate();
    });

    it("terminate() while workers boot does not latch the pool broken", async () => {
        const curve = await buildBn128();
        const booting = async () => {
            for (let i = 0; i < 1000; i++) {
                if (curve.tm.pool.some((s) => s && s.initializing)) return true;
                await new Promise((r) => setImmediate(r));
            }
            return false;
        };
        let interrupted = 0;
        for (let k = 0; k < 10; k++) {
            someWork(curve).catch(() => {});
            if (await booting()) interrupted++;
            await curve.terminate();
        }
        // the holder of the old reference can keep using it
        const out = await someWork(curve);
        assert.strictEqual(out.byteLength, 64 * curve.Fr.n8);
        assert.strictEqual(curve.tm.bootBroken, null);
        assert.strictEqual(interrupted, 10); // every round did cut a boot short
        await curve.terminate();
    });

    const curves = [["bn128", buildBn128], ["bls12381", buildBls12381], ["bls12377", buildBls12377]];

    for (const [name, build] of curves) {
        it(`${name}: a stale curve's terminate() leaves the live cached curve in the cache`, async () => {
            const a = await build();
            await a.terminate();
            const b = await build();
            assert.notStrictEqual(b, a);
            await a.terminate(); // late, on the old object
            assert.strictEqual(await build(), b);
            await b.terminate();
        });
    }

    for (const [name, build] of curves) {
        it(`${name}: the thread manager's pq / pr point at the base / scalar field moduli`, async () => {
            const curve = await build(true);
            const tm = curve.tm;
            const readLE = (p, n8) => tm.getBuff(p, n8).reduceRight((acc, b) => (acc << 8n) | BigInt(b), 0n);
            assert.strictEqual(readLE(tm.pq, curve.F1.n8), curve.q);
            assert.strictEqual(readLE(tm.pr, curve.Fr.n8), curve.r);
        });
    }
});
