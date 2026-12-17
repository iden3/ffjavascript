// Regression harness: a worker whose INIT fails must be shut down, not left
// running. Pre-fix the slot was released but the thread was never terminated
// (nor unref'd), so after the failure -- even after curve.terminate() -- the
// process could not exit. Runs as its own process and deliberately does NOT
// call process.exit(): exiting on its own is the property under test, and the
// runner's timeout turns a leaked thread into a failure.
import buildBn128 from "../../src/bn128.js";

// wasm that compiles but cannot instantiate in the worker: imports
// env.missing, which the worker's import object does not provide.
const badWasm = new Uint8Array([
    0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,             // magic + version
    0x01, 0x04, 0x01, 0x60, 0x00, 0x00,                          // type () -> ()
    0x02, 0x0f, 0x01, 0x03, 0x65, 0x6e, 0x76, 0x07,              // import "env"
    0x6d, 0x69, 0x73, 0x73, 0x69, 0x6e, 0x67, 0x00, 0x00,        // ."missing" func
]);

const bn128 = await buildBn128();
const tm = bn128.Fr.tm;
const goodWasm = tm.wasmModule;
tm.wasmModule = await WebAssembly.compile(badWasm);

let rejected = false;
try {
    await tm.queueAction([{ cmd: "ALLOC", var: 0, len: 32 }], []);
} catch {
    rejected = true;
}
tm.wasmModule = goodWasm;
await bn128.terminate();

if (!rejected) {
    console.error("FAIL INIT failure did not reject the queued task");
    process.exitCode = 1;
} else {
    console.log("ok   INIT failure rejected the queued task; the process must now exit on its own");
}
