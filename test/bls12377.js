import * as chai from "chai";
import buildBls12377 from "../src/bls12377.js";
import ChaCha from "../src/chacha.js";
import * as Scalar from "../src/scalar.js";
import { getCurveFromName, getCurveFromR, getCurveFromQ } from "../src/curves.js";
import * as ffjavascript from "../main.js";

const assert = chai.assert;

describe("bls12377", function () {
    this.timeout(0);

    // The parameter of the curve, and the fields that the BLS12 family defines from it
    const x = 0x8508c00000000001n;
    const r = x**4n - x**2n + 1n;
    const q = ((x - 1n)**2n * r) / 3n + x;

    let curve;
    before( async() => {
        curve = await buildBls12377();
    });
    after( async() => {
        await curve.terminate();
    });

    it("It should have the fields of the curve", async () => {
        assert.equal(curve.name, "bls12377");
        assert.equal(curve.q, q);
        assert.equal(curve.r, r);
        assert.equal(curve.F1.p, q);
        assert.equal(curve.Fr.p, r);
        assert.equal(curve.F1.n8, 48);
        assert.equal(curve.Fr.n8, 32);
        // The domains of the FFT can have up to 2^47 elements
        assert.equal(curve.Fr.s, 47);
        assert.equal((r - 1n) % (1n << 47n), 0n);
    });

    it("It should have the cofactors of the curve", async () => {
        const h1 = (x - 1n)**2n / 3n;
        const h2 = (x**8n - 4n*x**7n + 5n*x**6n - 4n*x**4n + 6n*x**3n - 4n*x**2n - 4n*x + 13n) / 9n;

        // The trace of the curve is x + 1, so it has q + 1 - (x + 1) points
        assert.equal(h1*r, q - x);

        // The cofactors are kept as the bytes of the number, in little endian
        const toBigInt = (buff) => buff.reduceRight((acc, byte) => (acc << 8n) | BigInt(byte), 0n);
        assert.equal(toBigInt(curve.G1.cofactor), h1);
        assert.equal(toBigInt(curve.G2.cofactor), h2);
    });

    it("The generators should be in their curves and have order r", async () => {
        for (const G of [curve.G1, curve.G2]) {
            assert(G.isValid(G.g));
            assert(!G.isZero(G.g));
            assert(G.isZero(G.timesScalar(G.g, r)));
            assert(G.eq(G.timesScalar(G.g, r + 1n), G.g));
            assert(G.eq(G.add(G.g, G.g), G.double(G.g)));
            assert(G.isZero(G.add(G.g, G.neg(G.g))));
        }
    });

    it("It should create points of G1 and G2 from a random generator", async () => {
        // A point of the curve is taken with a square root in the field, that has q % 4 == 1,
        // and it is multiplied by the cofactor, so the result has to be of order r
        const rng = new ChaCha([1, 2, 3, 4, 5, 6, 7, 8]);
        for (const G of [curve.G1, curve.G2]) {
            for (let i=0; i<6; i++) {
                const P = G.fromRng(rng);
                assert(G.isValid(P));
                assert(!G.isZero(P));
                assert(G.isZero(G.timesScalar(P, r)));
            }
        }
    });

    it("The pairing should be bilinear and not degenerate", async () => {
        const { Fr, G1, G2, Gt } = curve;
        const a = Fr.e("123456789012345678901234567890123456789");
        const b = Fr.e("987654321098765432109876543210987654321");

        const e = curve.pairing(G1.g, G2.g);
        assert(!Gt.eq(e, Gt.one));
        assert(Gt.eq(Gt.exp(e, r), Gt.one));

        const ab = Fr.toObject(Fr.mul(a, b));
        const eab = Gt.exp(e, ab);
        assert(Gt.eq(curve.pairing(G1.timesFr(G1.g, a), G2.timesFr(G2.g, b)), eab));
        assert(Gt.eq(curve.pairing(G1.timesScalar(G1.g, ab), G2.g), eab));
        assert(Gt.eq(curve.pairing(G1.g, G2.timesScalar(G2.g, ab)), eab));
    });

    it("It should check a product of pairings", async () => {
        const { Fr, G1, G2 } = curve;
        const a = Fr.e("31415926535897932384626433832795028841971");

        // e(a*G1, G2) * e(-G1, a*G2) == 1
        assert.equal(await curve.pairingEq(G1.timesFr(G1.g, a), G2.g, G1.neg(G1.g), G2.timesFr(G2.g, a)), true);
        // e(a*G1, G2) * e(G1, a*G2) != 1
        assert.equal(await curve.pairingEq(G1.timesFr(G1.g, a), G2.g, G1.g, G2.timesFr(G2.g, a)), false);
    });

    it("It should do an FFT and its inverse in Fr", async () => {
        const Fr = curve.Fr;
        const N = 1 << 12;
        const buff = new Uint8Array(N*Fr.n8);
        for (let i=0; i<N; i++) {
            buff.set(Fr.e(BigInt(i)*0x9E3779B97F4A7C15n + 3n), i*Fr.n8);
        }

        const transformed = await Fr.fft(buff);
        assert.notDeepEqual(transformed, buff);
        assert.deepEqual(await Fr.ifft(transformed), buff);
    });

    it("It should do an inverse FFT in G1", async () => {
        const { Fr, G1 } = curve;

        const a = [];
        for (let i=0; i<8; i++) a[i] = Fr.e(i+1);

        const A = await Fr.fft(a);
        const AG = [];
        for (let i=0; i<8; i++) AG[i] = G1.timesFr(G1.g, A[i]);

        const aG = await G1.ifft(AG, "jacobian", "jacobian");
        for (let i=0; i<8; i++) {
            assert(G1.eq(aG[i], G1.timesFr(G1.g, a[i])));
        }
    });

    it("It should compress and uncompress the points of G1 and G2", async () => {
        for (const G of [curve.G1, curve.G2]) {
            for (const s of [1n, 2n, 0xabcdef0123456789n, r - 1n]) {
                const P = G.timesScalar(G.g, s);

                const compressed = new Uint8Array(G.F.n8);
                G.toRprCompressed(compressed, 0, P);
                assert(G.eq(G.fromRprCompressed(compressed, 0), P));

                const uncompressed = new Uint8Array(G.F.n8*2);
                G.toRprUncompressed(uncompressed, 0, P);
                assert(G.eq(G.fromRprUncompressed(uncompressed, 0), P));
            }
        }
    });

    it("It should be found by its name, by r and by q", async () => {
        assert.equal(typeof ffjavascript.buildBls12377, "function");

        // With threads the curve is built once, so these are the same object
        assert.strictEqual(await getCurveFromName("bls12377"), curve);
        assert.strictEqual(await getCurveFromName("BLS12-377"), curve);
        assert.strictEqual(await getCurveFromR(r), curve);
        assert.strictEqual(await getCurveFromQ(q), curve);
    });

    it("It should work with a single thread", async () => {
        const single = await buildBls12377(true);
        assert.notStrictEqual(single, curve);

        const { Fr, G1, G2 } = single;
        const n = 50;
        const bases = new Uint8Array(n*G1.F.n8*2);
        const scalars = new Uint8Array(n*Fr.n8);
        let expected = G1.zero;
        let P = G1.g;
        for (let i=0; i<n; i++) {
            const s = (BigInt(i + 1)*0x9E3779B97F4A7C15n**3n) % r;
            bases.set(G1.toAffine(P), i*G1.F.n8*2);
            Scalar.toRprLE(scalars, i*Fr.n8, s, Fr.n8);
            expected = G1.add(expected, G1.timesScalar(P, s));
            P = G1.add(P, G1.g);
        }
        assert(G1.eq(await G1.multiExpAffine(bases, scalars), expected));

        assert.equal(await single.pairingEq(G1.timesScalar(G1.g, 6n), G2.g, G1.neg(G1.g), G2.timesScalar(G2.g, 6n)), true);
    });
});
