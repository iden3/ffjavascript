import { assert } from "chai";
import { buildBn128, buildBls12381 } from "../main.js";
import { code as batchCode } from "../src/wasm/msm_batch_wasm.js";

// Properties of the wasm vendored from wasmcurves (npm run gen-wasm).
describe("vendored wasm", function () {

    // The batch module keeps nothing in the memory it shares with the curve
    // module, so it must link however small that memory starts -- not only
    // because MEM_SIZE happens to equal the minimum it was compiled with.
    it("the batch MSM module links against a 1-page memory", async () => {
        const stub = () => 0;
        const curve = Object.fromEntries([
            "f_mul", "f_square", "f_add", "f_sub", "f_neg", "f_inverse", "f_isZero", "f_conj",
            "g_add", "g_addMixed", "g_double", "g_zero", "g_isZero",
        ].map((n) => [n, stub]));
        await WebAssembly.instantiate(Buffer.from(batchCode, "base64"), {
            env: { memory: new WebAssembly.Memory({ initial: 1 }) },
            curve,
        });
    });

    // geometry() lets an empty scalar buffer through with points (0 * n
    // matches), and the in-module multiexp then trapped ("memory access out
    // of bounds") instead of returning the empty sum.
    for (const [name, build] of [["bn128", buildBn128], ["bls12381", buildBls12381]]) {
        it(`${name}: multiExp with an empty scalar buffer returns zero`, async () => {
            const curve = await build(true);
            try {
                for (const G of [curve.G1, curve.G2]) {
                    const n = 5;
                    const bases = new Uint8Array(G.F.n8 * 3 * n);
                    // G.g is in the internal (Montgomery jacobian) form multiExp takes
                    for (let i = 0; i < n; i++) bases.set(G.g, i * G.F.n8 * 3);
                    const r = await G.multiExp(bases, new Uint8Array(0));
                    assert.isTrue(G.isZero(r));
                }
            } finally {
                await curve.terminate();
            }
        });
    }
});
