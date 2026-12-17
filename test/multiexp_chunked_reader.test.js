import { rejects } from "assert";
import buildBn128 from "../src/bn128.js";

// multiExpAffineChunked trusts its basesReader for the bytes of each chunk.
// A chunk of the wrong length must fail the multiexp: the chunk task derives
// its point count from the bases it gets, so half (or double) the bytes
// reinterpreted the scalars at double (or half) width -- the scalar-size
// check still balanced, and the result was a wrong point, silently.
describe("multiExpAffineChunked with a misbehaving basesReader", function () {
    let curve, G1;

    before(async () => {
        curve = await buildBn128();
        G1 = curve.G1;
    });
    after(async () => {
        await curve.terminate();
    });

    function inputs(n) {
        const sG = G1.F.n8 * 2;
        const g = G1.toAffine(G1.g);
        const bases = new Uint8Array(n * sG);
        const scalars = new Uint8Array(n * 32);
        for (let i = 0; i < n; i++) {
            bases.set(g, i * sG);
            scalars[i * 32] = (i % 251) + 1;
        }
        return { bases, scalars };
    }

    const readers = [
        ["half the requested bytes", (bases) => async (off, len) => bases.slice(off, off + len / 2)],
        ["twice the requested bytes", (bases) => async (off, len) => {
            const out = new Uint8Array(len * 2);
            out.set(bases.subarray(off, off + len));
            return out;
        }],
    ];
    for (const [name, mkReader] of readers) {
        it(`rejects a reader returning ${name}`, async () => {
            const { bases, scalars } = inputs(3 * 4096);
            await rejects(G1.multiExpAffineChunked(mkReader(bases), bases.byteLength, scalars, null, "chunked"),
                /basesReader/);
        });
    }
});
