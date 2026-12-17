import { assert } from "chai";
import buildBn128 from "../src/bn128.js";
import BigBuffer from "../src/bigbuffer.js";
import { buffReverseBits } from "../src/utils.js";

// Above 1 GiB, FFT inputs are BigBuffers: a list of pages with no single
// ArrayBuffer behind them. The FFT's bit-reversal must handle them like any
// other input. It once handed `buff.buffer` (undefined) to a worker, which
// throws on a threaded curve and silently skips the permutation (a wrong
// FFT) on a single-threaded one. Small pages reach that path at test sizes.

function bytesOf(buff) {
    if (buff instanceof BigBuffer) return buff.buffers.flatMap((p) => [...p]);
    return [...buff];
}

function toBig(u8, pageSize) {
    const bb = new BigBuffer(u8.byteLength, pageSize);
    bb.set(u8, 0);
    return bb;
}

// Bit-reverse `i` over `bits` bits, by reversing its binary string.
function naiveRev(i, bits) {
    return parseInt(i.toString(2).padStart(bits, "0").split("").reverse().join(""), 2);
}

describe("buffReverseBits over a multi-page BigBuffer", function () {
    const cases = [
        // [element size, page size, bits]
        [32, 1000, 7],   // 4-byte lanes; 32 does not divide 1000, so elements straddle pages
        [96, 1000, 6],   // jacobian G1 point size, straddling
        [96, 1001, 6],   // odd page size: no lane alignment at all
        [32, 256, 7],    // pages hold whole elements only
    ];
    for (const [sIn, pageSize, bits] of cases) {
        it(`moves element i to bitrev(i): ${sIn}-byte elements, ${pageSize}-byte pages`, () => {
            const n = 1 << bits;
            const plain = new Uint8Array(n * sIn);
            for (let i = 0; i < n; i++) {
                for (let k = 0; k < sIn; k++) plain[i * sIn + k] = (i * 131 + k * 7 + 1) & 0xFF;
            }
            const bb = toBig(plain, pageSize);
            assert(bb.buffers.length > 2, "precondition: spans several pages");

            buffReverseBits(bb, sIn);

            const got = bytesOf(bb);
            for (let j = 0; j < n; j++) {
                const src = naiveRev(j, bits);
                assert.deepEqual(
                    got.slice(j * sIn, (j + 1) * sIn),
                    [...plain.subarray(src * sIn, (src + 1) * sIn)],
                    `element ${j} must hold original element ${src}`,
                );
            }
        });
    }
});

for (const singleThread of [false, true]) {
    describe(`Fr FFT over a multi-page BigBuffer (${singleThread ? "single-thread" : "threaded"})`, function () {
        let curve, Fr;

        before(async () => {
            curve = await buildBn128(singleThread);
            Fr = curve.Fr;
        });
        after(async () => {
            await curve.terminate();
        });

        // 2^15 points: more than one 2^14-point FFT chunk, so the page size can
        // exceed the largest chunk (chunks stay plain arrays, as with 1 GiB
        // pages) and still split the input across pages.
        const n = 1 << 15;
        function frBuff() {
            const buff = new Uint8Array(n * Fr.n8);
            for (let i = 0; i < 64; i++) buff.set(Fr.e(i * 7919 + 3), i * Fr.n8);
            // the rest: cheap distinct values below 2^248 < r
            const u32 = new Uint32Array(buff.buffer);
            for (let i = 64; i < n; i++) {
                for (let l = 0; l < 7; l++) u32[i * 8 + l] = Math.imul(i, 2654435761) ^ (l * 40503);
            }
            return buff;
        }

        const ops = [
            ["Fr.fft, 4-byte aligned pages", (b) => Fr.fft(b), (1 << 19) + 4],
            ["Fr.ifft, odd page size", (b) => Fr.ifft(b), (1 << 19) + 1],
        ];
        for (const [name, op, pageSize] of ops) {
            it(`${name}: same result as for a plain Uint8Array, input untouched`, async () => {
                const plain = frBuff();
                const want = bytesOf(await op(new Uint8Array(plain)));

                const big = toBig(plain, pageSize);
                assert.strictEqual(big.buffers.length, 2, "precondition: two pages");
                const got = bytesOf(await op(big));

                assert.strictEqual(got.length, want.length);
                assert(got.every((v, i) => v === want[i]), "BigBuffer FFT differs from the Uint8Array FFT");
                assert(bytesOf(big).every((v, i) => v === plain[i]), "input must be unchanged");
            });
        }

        it("a REVERSE task given a non-Uint8Array fails instead of returning it unpermuted", async () => {
            const bb = new BigBuffer(4 * 32, 64);
            let err;
            try {
                await curve.tm.queueAction([{cmd: "REVERSE", src: bb, sIn: 32, bits: 2}]);
            } catch (e) {
                err = e;
            }
            assert(err, "REVERSE must reject a BigBuffer");
        });
    });
}
