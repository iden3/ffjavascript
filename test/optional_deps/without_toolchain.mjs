// wasmbuilder and wasmcurves are optional dependencies: the curves with
// prebuilt wasm (src/wasm) must load and work without them, and only a curve
// that is built at run time needs them, when it is built.
//
// Runs as its OWN process: the packages have to be hidden before ffjavascript
// is first imported, which in a shared test process another test file has
// already done.
import { register } from "node:module";
import assert from "node:assert";

register("./hide_toolchain_hooks.mjs", import.meta.url);
const ff = await import("../../main.js");

for (const build of [ff.buildBn128, ff.buildBls12381]) {
    const curve = await build();
    const G1 = curve.G1;
    const bases = new Uint8Array(4 * G1.F.n8 * 2);
    const scalars = new Uint8Array(4 * 32);
    for (let i = 0; i < 4; i++) {
        bases.set(G1.toAffine(G1.g), i * G1.F.n8 * 2);
        scalars[i * 32] = i + 1;
    }
    const res = await G1.multiExpAffine(bases, scalars);
    assert.ok(G1.eq(res, G1.timesScalar(G1.g, 10n)), curve.name + ": the multiexp is right");
    await curve.terminate();
}

// BLS12-377 has no prebuilt wasm: building it needs the toolchain
await assert.rejects(ff.buildBls12377(), /wasmbuilder|wasmcurves/);

console.log("OK without_toolchain");
