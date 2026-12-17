import { assert } from "chai";
import crypto from "crypto";
import { getRandomBytes } from "../src/random.js";
import ZqField from "../src/f1field.js";

// Randomness here blinds proofs and seeds ceremony contributions: bytes
// from Math.random (predictable, a few dozen bits of state) would silently
// break both. With no secure source -- neither Node's crypto nor Web Crypto
// -- there is nothing safe to return.
describe("random bytes without Node's crypto", function () {
    // random.js looks at both sources on every call, so the test takes them
    // away by hand: Node's crypto as in a browser-like bundle, where the
    // module is an empty stub, and the Web Crypto global when there is none.
    const randomFillSync = crypto.randomFillSync;
    const webCrypto = Object.getOwnPropertyDescriptor(globalThis, "crypto");
    const setWebCrypto = (value) => Object.defineProperty(globalThis, "crypto",
        { value, writable: true, configurable: true, enumerable: true });

    beforeEach(() => {
        crypto.randomFillSync = undefined;
    });
    afterEach(() => {
        crypto.randomFillSync = randomFillSync;
        if (webCrypto) Object.defineProperty(globalThis, "crypto", webCrypto);
        else delete globalThis.crypto;
    });

    it("throws when there is no secure source either", () => {
        setWebCrypto(undefined);
        assert.throws(() => getRandomBytes(32), /secure random/);
    });

    it("uses Web Crypto, in chunks of at most 65536 bytes", () => {
        const calls = [];
        setWebCrypto({
            getRandomValues(a) { calls.push(a.length); a.fill(7); return a; },
        });
        const out = getRandomBytes(70000);
        assert.deepEqual(calls, [65536, 70000 - 65536]);
        assert.isTrue(out.every((b) => b === 7));
    });

    it("a field still builds, and takes square roots, with no random source at all", () => {
        setWebCrypto(undefined);
        // bn128 Fr: two-adicity 28, so sqrt runs the full Tonelli-Shanks setup
        const F = new ZqField(21888242871839275222246405745257275088548364400416034343698204186575808495617n);
        const a = F.square(F.e(123456789n));
        assert.isTrue(F.eq(F.square(F.sqrt(a)), a));
    });
});
