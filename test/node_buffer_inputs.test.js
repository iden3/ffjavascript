import { assert } from "chai";
import buildBn128 from "../src/bn128.js";

// Node's Buffer overrides .slice() to return a VIEW, and small Buffers share
// one pooled ArrayBuffer. An engine that slices its input and transfers the
// slice's .buffer to a worker therefore detaches the caller's memory (and, for
// a multi-chunk op, hands the later chunks empty views). Every engine entry
// point must treat a Buffer like any other read-only input.
describe("Node Buffer inputs on a threaded curve", function () {

    let curve, Fr, G1;

    before(async () => {
        curve = await buildBn128();
        Fr = curve.Fr; G1 = curve.G1;
    });
    after(async () => {
        await curve.terminate();
    });

    // A Buffer that owns a dedicated ArrayBuffer (Buffer.alloc never pools).
    function ownedBuffer(u8) {
        const b = Buffer.alloc(u8.byteLength);
        b.set(u8);
        return b;
    }

    function frBuff(n) {
        const buff = new Uint8Array(n * Fr.n8);
        for (let i = 0; i < n; i++) buff.set(Fr.e(i * 7919 + 3), i * Fr.n8);
        return buff;
    }

    function g1Buff(n, type) {
        const sG = type === "jacobian" ? G1.F.n8 * 3 : G1.F.n8 * 2;
        const buff = new Uint8Array(n * sG);
        for (let i = 0; i < n; i++) {
            const P = G1.timesFr(G1.g, Fr.e(i + 2));
            buff.set(type === "jacobian" ? G1.toJacobian(P) : G1.toAffine(P), i * sG);
        }
        return buff;
    }

    it("multiExpAffine over a multi-chunk Buffer returns sum(k_i)·G and leaves the inputs intact", async () => {
        const n = 3 * 4096 + 11;
        const sG = G1.F.n8 * 2;
        const gAffine = G1.toAffine(G1.g);
        const bases = Buffer.alloc(n * sG);
        const scalars = new Uint8Array(n * 32);
        let sum = 0n;
        for (let i = 0; i < n; i++) {
            bases.set(gAffine, i * sG);
            const k = i + 1;
            scalars[i * 32] = k & 0xff;
            scalars[i * 32 + 1] = (k >> 8) & 0xff;
            sum += BigInt(k);
        }
        const expected = G1.timesScalar(G1.g, sum);

        const basesBefore = Buffer.from(bases);
        const res = await G1.multiExpAffine(bases, scalars);
        assert(G1.eq(res, expected), "Buffer bases + Uint8Array scalars");
        assert.strictEqual(bases.byteLength, n * sG, "caller bases must not be detached");
        assert(bases.equals(basesBefore), "caller bases must be unchanged");

        const scalarsBuf = ownedBuffer(scalars);
        const res2 = await G1.multiExpAffine(bases, scalarsBuf);
        assert(G1.eq(res2, expected), "Buffer bases + Buffer scalars");
        assert.strictEqual(scalarsBuf.byteLength, n * 32, "caller scalars must not be detached");
    });

    it("multiExpAffine accepts small pooled Buffers", async () => {
        const P = G1.toAffine(G1.timesScalar(G1.g, 5n));
        const bases = Buffer.from(P);
        const scalars = Buffer.from(Fr.fromMontgomery(Fr.e(3)));
        assert(bases.buffer.byteLength > bases.byteLength, "precondition: bases come from Node's shared pool");

        const res = await G1.multiExpAffine(bases, scalars);
        assert(G1.eq(res, G1.timesScalar(G1.g, 15n)));
    });

    const ops = [
        ["Fr.batchToMontgomery", () => [frBuff(256)], (b) => Fr.batchToMontgomery(b[0])],
        ["Fr.batchInverse",      () => [frBuff(256)], (b) => Fr.batchInverse(b[0])],
        ["G1.batchToJacobian",   () => [g1Buff(64, "affine")], (b) => G1.batchToJacobian(b[0])],
        ["Fr.batchApplyKey",     () => [frBuff(256)], (b) => Fr.batchApplyKey(b[0], Fr.e(5), Fr.e(3))],
        ["Fr.fft",               () => [frBuff(256)], (b) => Fr.fft(b[0])],
        ["Fr.ifft",              () => [frBuff(256)], (b) => Fr.ifft(b[0])],
        ["G1.lagrangeEvaluations", () => [g1Buff(64, "affine")], (b) => G1.lagrangeEvaluations(b[0], "affine", "affine")],
        ["G1.fftMix",            () => [g1Buff(64, "jacobian")], (b) => G1.fftMix(b[0])],
        ["G1.fftJoin",           () => [g1Buff(64, "jacobian"), g1Buff(64, "jacobian")], (b) => G1.fftJoin(b[0], b[1], Fr.one, Fr.w[7])],
        ["G1.fftFinal",          () => [g1Buff(64, "jacobian")], (b) => G1.fftFinal(b[0], Fr.e(3))],
    ];

    function flat(out) {
        return Array.isArray(out) ? out.map((o) => [...o]) : [...out];
    }

    for (const [name, inputs, op] of ops) {
        it(`${name} accepts Buffers without detaching or altering them`, async () => {
            const plain = inputs();
            const want = flat(await op(plain.map((u8) => new Uint8Array(u8))));

            const bufs = plain.map(ownedBuffer);
            const before = bufs.map((b) => Buffer.from(b));
            const got = flat(await op(bufs));

            assert.deepEqual(got, want, "same output as for a plain Uint8Array");
            bufs.forEach((b, i) => {
                assert.strictEqual(b.byteLength, plain[i].byteLength, `input ${i} must not be detached`);
                assert(b.equals(before[i]), `input ${i} must be unchanged`);
            });
        });
    }

    it("Fr.fft with consume never detaches memory outside the consumed view", async () => {
        const plain = frBuff(256);
        const want = [...await Fr.fft(new Uint8Array(plain))];
        const backing = new Uint8Array(plain.byteLength + 64);
        backing.set(plain, 32);
        const view = backing.subarray(32, 32 + plain.byteLength);

        const got = [...await Fr.fft(view, "", "", undefined, "", true)];
        assert.deepEqual(got, want);
        assert.strictEqual(backing.byteLength, plain.byteLength + 64, "bytes outside the view must stay attached");
    });

    it("Fr.batchToMontgomery accepts a small pooled Buffer", async () => {
        const plain = frBuff(4);
        const want = [...await Fr.batchToMontgomery(new Uint8Array(plain))];
        const pooled = Buffer.from(plain);
        assert(pooled.buffer.byteLength > pooled.byteLength, "precondition: input comes from Node's shared pool");
        assert.deepEqual([...await Fr.batchToMontgomery(pooled)], want);
    });
});
