import { log2 } from "./utils.js";
import { ownedSlice } from "./transfer.js";

const pTSizes = [
    1 ,  1,  1,  1,    2,  3,  4,  5,
    6 ,  7,  7,  8,    9, 10, 11, 12,
    13, 13, 14, 15,   16, 16, 17, 17,
    17, 17, 17, 17,   17, 17, 17, 17
];

export default function buildMultiexp(curve, groupName) {
    const G = curve[groupName];
    const tm = G.tm;

    const MAX_CHUNK_SIZE = 1 << 22;
    const MIN_CHUNK_SIZE = 1 << 12;
    // The smallest chunk of a small multiexp, that is split between all the threads (as in 0.4.1)
    const MIN_SMALL_CHUNK_SIZE = 1 << 3;

    // Byte size of one input point: affine = 2 coordinates, jacobian = 3.
    function pointSize(inType) {
        return inType === "affine" ? G.F.n8*2 : G.F.n8*3;
    }

    // Batch-affine "auto" threshold: use the batch module when a chunk's bases
    // fit comfortably in a per-worker share of the last-level cache. Measured
    // (20 cores, bn128): clear win up to ~1-2 MiB of bases per chunk (+10% on a
    // full 2^16 prove), parity but extra scratch memory at ~6 MiB chunks --
    // under full worker concurrency the fill phase is bandwidth-bound, so the
    // fewer-multiplications advantage only materializes while the random-access
    // set stays cache-resident.
    const AUTO_BATCH_MAX_BASES_BYTES = 1 << 21;

    // Resolve the batching mode: "auto" (default) | "enabled" | "disabled".
    // Accepts booleans as aliases.
    function batchModeOf(options) {
        const m = options ? options.batch : undefined;
        if (m === true || m === "enabled") return "enabled";
        if (m === false || m === "disabled") return "disabled";
        return "auto";
    }

    // Endomorphism mode for this group: "auto" (default -- use GLV/GLS when the
    // curve advertises it; the wasm still gates internally on sizes) or
    // "disabled" (generic batch accumulation). options.glv governs G1,
    // options.gls governs G2; false is accepted as an alias for "disabled".
    function endoOf(options) {
        const v = options ? (groupName === "G1" ? options.glv : options.gls) : undefined;
        if (v === false || v === "disabled") return "disabled";
        return "auto";
    }

    // Sampled scalar-triviality estimate: fraction of zero/one scalars among
    // up to 64 evenly-spaced samples. Witness MSMs (A/B1/B2/C) are dominated
    // by 0/1 wires -- a sha256 witness is ~2/3 zeros + 1/3 ones -- and the
    // batch module's scalar-size partitioning turns those into skips/plain
    // adds, so cache-residency (the reason for the auto size cap) only
    // applies to the non-trivial remainder.
    function trivialFraction(buffScalars, nPoints, sScalar) {
        const nSamples = Math.min(64, nPoints);
        const step = Math.floor(nPoints / nSamples) || 1;
        let trivial = 0;
        for (let s = 0; s < nSamples; s++) {
            const o = s * step * sScalar;
            let top = 0;
            for (let k = sScalar - 1; k >= 1; k--) {
                if (buffScalars[o + k] !== 0) { top = k; break; }
            }
            if (top === 0 && buffScalars[o] <= 1) trivial++;
        }
        return trivial / nSamples;
    }

    // WASM export name for this group + input representation. Affine input
    // routes to the batch-affine MSM module ("...Batch") depending on the
    // batching mode; the worker falls back to the plain in-module variant
    // when the batch module is absent. In "auto", the batch module is used
    // when the bases fit the per-worker cache budget OR the scalars sample
    // as mostly trivial (the partition shrinks the cache-relevant set).
    function fnNameFor(inType, basesBytes, batchMode, endoMode, scalarsChunk, nPoints, sScalar) {
        const g = groupName === "G1" ? "g1m" : "g2m";
        if (inType !== "affine") return `${g}_multiexp`;
        let useBatch = batchMode === "enabled" ||
            (batchMode === "auto" && basesBytes <= AUTO_BATCH_MAX_BASES_BYTES);
        if (!useBatch && batchMode === "auto" && scalarsChunk) {
            useBatch = trivialFraction(scalarsChunk, nPoints, sScalar) >= 0.5;
        }
        if (!useBatch) return `${g}_multiexpAffine`;
        const noEndo = endoMode === "disabled" ? (groupName === "G1" ? "NoGlv" : "NoGls") : "";
        return `${g}_multiexpAffineBatch${noEndo}`;
    }

    // Points per chunk. nChunks is derived from the scalar bit-width and rounded up
    // to a multiple of the worker count for even load balancing (G2 points are
    // larger, so we halve the chunk / double the count). Clamped to a sane range.
    //
    // Below MIN_CHUNK_SIZE points a chunk does more work per point, so chunks stay
    // at MIN_CHUNK_SIZE while that still gives a chunk to half the threads (on most
    // machines, one per core). A smaller multiexp is split into a chunk for each
    // thread instead, so that it does not run on a few threads only. Measured
    // (14 cores, 20 threads, bn128): a multiexp of 4096 points in G1 takes 14 ms
    // split and 47 ms in one chunk, and in G2 32 ms and 151 ms; with every chunk
    // split, chunks of 3277 points made the groth16 proof of a 2^16 circuit 13%
    // slower (snarkjs runs several multiexps at once, so the threads were busy).
    function chunkSizeFor(nPoints, sScalar) {
        const bitChunkSize = pTSizes[log2(nPoints)];
        let nChunks = Math.floor((sScalar*8 - 1) / bitChunkSize) + 1;
        if (groupName === "G2") nChunks *= 2;
        nChunks = (Math.floor((nChunks-1) / tm.concurrency) + 1) * tm.concurrency;
        let chunkSize = Math.floor(nPoints / nChunks) + 1;
        if (chunkSize > MAX_CHUNK_SIZE) chunkSize = MAX_CHUNK_SIZE;
        if (chunkSize < MIN_CHUNK_SIZE) {
            if (nPoints >= MIN_CHUNK_SIZE * tm.concurrency / 2) {
                chunkSize = MIN_CHUNK_SIZE;
            } else {
                chunkSize = Math.max(Math.ceil(nPoints / tm.concurrency), MIN_SMALL_CHUNK_SIZE);
            }
        }
        return chunkSize;
    }

    // Run the multiexp of one chunk on a worker; returns the partial point.
    async function _multiExpChunk(buffBases, buffScalars, inType, batchMode, endoMode, logText) {
        if (!(buffBases instanceof Uint8Array)) throw new Error(`${logText} _multiExpChunk buffBases is not Uint8Array`);
        if (!(buffScalars instanceof Uint8Array)) throw new Error(`${logText} _multiExpChunk buffScalars is not Uint8Array`);
        const sGIn = pointSize(inType);
        const nPoints = Math.floor(buffBases.byteLength / sGIn);
        if (nPoints === 0) return G.zero;
        const sScalar = Math.floor(buffScalars.byteLength / nPoints);
        if (sScalar * nPoints !== buffScalars.byteLength) throw new Error(`${logText} Scalar size does not match`);

        const task = [
            {cmd: "ALLOCSET", var: 0, buff: buffBases},
            {cmd: "ALLOCSET", var: 1, buff: buffScalars},
            {cmd: "ALLOC",    var: 2, len: G.F.n8*3},
            {cmd: "CALL", fnName: fnNameFor(inType, buffBases.byteLength, batchMode, endoMode, buffScalars, nPoints, sScalar), params: [
                {var: 0}, {var: 1}, {val: sScalar}, {val: nPoints}, {var: 2}
            ]},
            {cmd: "GET", out: 0, var: 2, len: G.F.n8*3},
        ];
        // transfer the chunk buffers to the worker (zero-copy); one GET -> one point
        const out = await tm.queueAction(task, [buffBases.buffer, buffScalars.buffer]);
        return out[0];
    }

    // Shared driver. `getChunk(byteOffset, byteLength)` supplies each bases chunk --
    // a synchronous slice of an in-memory buffer, or an async sub-range read. At most
    // `maxInFlight` chunks are sourced at once (Infinity = dispatch them all). The
    // point set is partitioned across chunks, so the full multiexp is the sum of the
    // per-chunk multiexps.
    async function _multiExpDispatch(getChunk, buffScalars, nPoints, sGIn, sScalar, inType, maxInFlight, batchMode, endoMode, logger, logText) {
        if (nPoints === 0) return G.zero;
        const chunkSize = chunkSizeFor(nPoints, sScalar);
        const inFlight = new Set();
        const partials = [];

        try {
            for (let off = 0; off < nPoints; off += chunkSize) {
                const n = Math.min(nPoints - off, chunkSize);
                const at = off;
                // Backpressure: block until a slot frees (Promise.race also surfaces a
                // failed chunk promptly). With maxInFlight = Infinity this never blocks.
                while (inFlight.size >= maxInFlight) await Promise.race(inFlight);
                if (logger) logger.debug(`Multiexp start: ${logText}: ${at}/${nPoints}`);
                const op = (async () => {
                    const basesChunk = await getChunk(at*sGIn, n*sGIn);
                    // The chunk task derives its point count from the bases it
                    // gets: a wrong length would silently pair them with
                    // scalars reinterpreted at another width.
                    if (!basesChunk || basesChunk.byteLength !== n*sGIn) {
                        throw new Error(`${logText || "multiexp"}: basesReader returned ${basesChunk ? basesChunk.byteLength : basesChunk} bytes for the ${n*sGIn}-byte chunk at ${at*sGIn}`);
                    }
                    const scalarsChunk = ownedSlice(buffScalars, at*sScalar, (at+n)*sScalar);
                    const r = await _multiExpChunk(basesChunk, scalarsChunk, inType, batchMode, endoMode, logText);
                    if (logger) logger.debug(`Multiexp end: ${logText}: ${at}/${nPoints}`);
                    return r;
                })();
                // settle-either-way cleanup so a rejected chunk can't wedge the set
                const slot = op.finally(() => inFlight.delete(slot));
                inFlight.add(slot);
                partials.push(slot);
            }

            const result = await Promise.all(partials);
            let res = G.zero;
            for (let i = result.length-1; i >= 0; i--) res = G.add(res, result[i]);
            return res;
        } catch (err) {
            // A chunk failed (bad read, worker error, ...). Other chunks
            // dispatched earlier may still be running against workers; drain
            // them here so every promise has a handler attached before we
            // return control to the caller. Without this, a caller that
            // reacts to the rejection by tearing down workers (e.g.
            // ThreadManager.terminate()) can abort an still-in-flight chunk;
            // its worker-error rejection would then have no listener and
            // crash the process as an unhandled rejection.
            await Promise.allSettled(partials);
            throw err;
        }
    }

    // Derive nPoints/sScalar and validate before dispatching.
    function geometry(totalBasesBytes, buffScalars, inType) {
        const sGIn = pointSize(inType);
        const nPoints = Math.floor(totalBasesBytes / sGIn);
        let sScalar = 0;
        if (nPoints > 0) {
            sScalar = Math.floor(buffScalars.byteLength / nPoints);
            if (sScalar * nPoints !== buffScalars.byteLength) throw new Error("Scalar size does not match");
        }
        return { sGIn, nPoints, sScalar };
    }

    // multiexp over an in-memory bases buffer (sliced per chunk, all dispatched at once).
    async function _multiExp(buffBases, buffScalars, inType, batchMode, endoMode, logger, logText) {
        const { sGIn, nPoints, sScalar } = geometry(buffBases.byteLength, buffScalars, inType);
        const getChunk = (off, len) => ownedSlice(buffBases, off, off + len);
        return _multiExpDispatch(getChunk, buffScalars, nPoints, sGIn, sScalar, inType, Infinity, batchMode, endoMode, logger, logText);
    }

    G.multiExp = async function multiExp(buffBases, buffScalars, logger, logText) {
        return _multiExp(buffBases, buffScalars, "jacobian", "disabled", "auto", logger, logText);
    };
    // options.batch: "auto" (default) | "enabled" | "disabled" -- see batchModeOf.
    // options.glv / options.gls: "auto" (default) | "disabled" -- see endoOf.
    G.multiExpAffine = async function multiExpAffine(buffBases, buffScalars, logger, logText, options) {
        return _multiExp(buffBases, buffScalars, "affine", batchModeOf(options), endoOf(options), logger, logText);
    };

    // Streaming affine multiexp: bases are produced chunk-by-chunk by `basesReader`
    // (e.g. a direct sub-range file read) instead of being read whole and sliced --
    // no main-thread slice copy, and the full section never sits in RAM (reads are
    // bounded to a few in-flight chunks). Result is identical to multiExpAffine.
    G.multiExpAffineChunked = async function multiExpAffineChunked(basesReader, totalBasesBytes, buffScalars, logger, logText, options) {
        if (typeof basesReader !== "function") {
            throw new Error(`${logText || "multiExpAffineChunked"}: basesReader must be a function (byteOffset, byteLength) => Promise<Uint8Array>`);
        }
        const { sGIn, nPoints, sScalar } = geometry(totalBasesBytes, buffScalars, "affine");
        return _multiExpDispatch(basesReader, buffScalars, nPoints, sGIn, sScalar, "affine", tm.concurrency + 2, batchModeOf(options), endoOf(options), logger, logText);
    };
}
