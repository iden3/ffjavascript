import * as chai from "chai";
import buildBn128 from "../src/bn128.js";
import buildBls12381 from "../src/bls12381.js";
import buildBls12377 from "../src/bls12377.js";

const assert = chai.assert;

// Compares the multiexp with the sum of the points multiplied one by one
for (const [name, build] of [["bn128", buildBn128], ["bls12381", buildBls12381], ["bls12377", buildBls12377]]) {
    describe(`Multiexp in ${name}`, function () {
        this.timeout(0);

        let curve;
        before( async() => {
            curve = await build();
        });
        after( async() => {
            await curve.terminate();
        });

        // n points, that are multiples of the generator, and n scalars of sScalar bytes
        function setup(G, n, sScalar, getScalar) {
            const Fr = curve.Fr;
            const affine = new Uint8Array(n*G.F.n8*2);
            const scalars = new Uint8Array(n*sScalar);
            let expected = G.zero;
            let seed = 1;
            for (let i=0; i<n; i++) {
                seed = (seed*1103515245 + 12345) % 2147483648;
                const p = G.timesScalar(G.g, BigInt(seed % 1000 + 1));
                affine.set(G.toAffine(p), i*G.F.n8*2);
                const s = getScalar(i) % (1n << BigInt(sScalar*8));
                let v = s;
                for (let j=0; j<sScalar; j++) {
                    scalars[i*sScalar + j] = Number(v & 0xFFn);
                    v >>= 8n;
                }
                expected = G.add(expected, G.timesScalar(p, s % Fr.p));
            }
            return {affine, scalars, expected};
        }

        const random = (i) => (BigInt(i+1)*0x9E3779B97F4A7C15F39CC0605CEDC834n**3n + 0x1234567n) % curve.Fr.p;

        // 8 points is the smallest chunk that a thread takes: 9 and 17 points leave a chunk of one point
        for (const n of [1, 2, 3, 7, 8, 9, 17, 100, 1023, 1024, 1025, 3000]) {
            it(`It should do a multiexp of ${n} points in G1`, async () => {
                const G1 = curve.G1;
                const {affine, scalars, expected} = setup(G1, n, curve.Fr.n8, random);

                const res = await G1.multiExpAffine(affine, scalars);
                assert(G1.eq(res, expected));

                const jacobian = await G1.batchToJacobian(affine);
                const res2 = await G1.multiExp(jacobian, scalars);
                assert(G1.eq(res2, expected));
            });
        }

        for (const n of [1, 5, 9, 17, 300]) {
            it(`It should do a multiexp of ${n} points in G2`, async () => {
                const G2 = curve.G2;
                const {affine, scalars, expected} = setup(G2, n, curve.Fr.n8, random);

                const res = await G2.multiExpAffine(affine, scalars);
                assert(G2.eq(res, expected));

                const jacobian = await G2.batchToJacobian(affine);
                const res2 = await G2.multiExp(jacobian, scalars);
                assert(G2.eq(res2, expected));
            });
        }

        it("It should give the points of a small multiexp to all the threads", async () => {
            const G1 = curve.G1;
            const tm = curve.tm;
            // Chunks of 8 points, one for each thread
            const n = 8*tm.concurrency;
            const {affine, scalars, expected} = setup(G1, n, curve.Fr.n8, random);

            // Each chunk of points is a task for a thread
            const queueAction = tm.queueAction;
            let nTasks = 0;
            tm.queueAction = function (...args) {
                nTasks++;
                return queueAction.apply(this, args);
            };
            let res;
            try {
                res = await G1.multiExpAffine(affine, scalars);
            } finally {
                tm.queueAction = queueAction;
            }

            assert(G1.eq(res, expected));
            assert.equal(nTasks, tm.concurrency);
        });

        it("It should keep chunks of 4096 points when there are enough for half the threads", async () => {
            const G1 = curve.G1;
            const tm = curve.tm;
            // A chunk of 4096 points for each of half the threads. Smaller chunks would do more work in
            // total, and a prover that runs several multiexps at once keeps the threads busy anyway
            const n = 2048*tm.concurrency;
            const sG = G1.F.n8*2;
            const sScalar = curve.Fr.n8;
            const affine = new Uint8Array(n*sG);
            const scalars = new Uint8Array(n*sScalar);
            const g = G1.toAffine(G1.g);
            let sum = 0n;
            for (let i=0; i<n; i++) {
                affine.set(g, i*sG);
                scalars[i*sScalar] = i % 251 + 1;
                sum += BigInt(i % 251 + 1);
            }

            const queueAction = tm.queueAction;
            let nTasks = 0;
            tm.queueAction = function (...args) {
                nTasks++;
                return queueAction.apply(this, args);
            };
            let res;
            try {
                res = await G1.multiExpAffine(affine, scalars);
            } finally {
                tm.queueAction = queueAction;
            }

            assert(G1.eq(res, G1.timesScalar(G1.g, sum)));
            assert.equal(nTasks, Math.ceil(n/4096));
        });

        it("It should do a multiexp with scalars of other sizes", async () => {
            const G1 = curve.G1;
            for (const sScalar of [1, 4, 8, 16, 31, 64]) {
                const {affine, scalars, expected} = setup(G1, 200, sScalar, (i) => random(i)*random(i+7));
                const res = await G1.multiExpAffine(affine, scalars);
                assert(G1.eq(res, expected), `scalars of ${sScalar} bytes`);
            }
        });

        it("It should do a multiexp with scalars that are zero, one and r-1", async () => {
            const G1 = curve.G1;
            const values = [0n, 1n, curve.Fr.p - 1n, 2n, 0n];
            for (const getScalar of [() => 0n, () => 1n, () => curve.Fr.p - 1n, (i) => values[i % values.length]]) {
                const {affine, scalars, expected} = setup(G1, 500, curve.Fr.n8, getScalar);
                const res = await G1.multiExpAffine(affine, scalars);
                assert(G1.eq(res, expected));
            }
        });

        it("It should do a multiexp with the point at infinity and with repeated points", async () => {
            const G1 = curve.G1;
            const n = 400;
            const {affine, scalars} = setup(G1, n, curve.Fr.n8, random);
            const sG = G1.F.n8*2;
            // The points 10 to 19 are the point at infinity, and the points 20 to 39 are the point 0 and its negative
            affine.fill(0, 10*sG, 20*sG);
            const p0 = affine.slice(0, sG);
            const neg0 = G1.toAffine(G1.neg(G1.fromRprLEM(p0, 0)));
            for (let i=20; i<40; i++) affine.set((i % 2) ? neg0 : p0, i*sG);

            let expected = G1.zero;
            for (let i=0; i<n; i++) {
                let s = 0n;
                for (let j=curve.Fr.n8-1; j>=0; j--) s = (s << 8n) | BigInt(scalars[i*curve.Fr.n8 + j]);
                expected = G1.add(expected, G1.timesScalar(G1.fromRprLEM(affine, i*sG), s));
            }

            const res = await G1.multiExpAffine(affine, scalars);
            assert(G1.eq(res, expected));
        });

        it("It should return zero when there are no points", async () => {
            const G1 = curve.G1;
            const res = await G1.multiExpAffine(new Uint8Array(0), new Uint8Array(0));
            assert(G1.isZero(res));
        });
    });
}
