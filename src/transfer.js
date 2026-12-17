// Buffers handed to a worker are transferred (zero copy), which detaches their
// backing ArrayBuffer. The engines must therefore only ever transfer memory
// they own outright.

// Copy bytes [start, end) of `buff` into a fresh buffer the caller may transfer.
// A Uint8Array must not be copied with its own .slice(): Node's Buffer
// overrides slice() to return a VIEW of the caller's memory, and small Buffers
// share one pooled ArrayBuffer that cannot be transferred at all. Copying
// through a plain Uint8Array view always allocates a new, exactly-sized buffer.
// Anything else (BigBuffer) has a copying slice() of its own.
export function ownedSlice(buff, start = 0, end = buff.byteLength) {
    if (buff instanceof Uint8Array) {
        const s = Math.min(start, buff.byteLength);
        const e = Math.max(s, Math.min(end, buff.byteLength));
        return new Uint8Array(buff.buffer, buff.byteOffset + s, e - s).slice();
    }
    return buff.slice(start, end);
}

// True when transferring `buff.buffer` gives away exactly the bytes of `buff`:
// a view over the whole of a plain (non-shared) ArrayBuffer. Only then can a
// caller that cedes `buff` (fft `consume`) have it transferred without a copy.
export function ownsWholeBuffer(buff) {
    return ArrayBuffer.isView(buff) &&
        Object.prototype.toString.call(buff.buffer) === "[object ArrayBuffer]" &&
        buff.byteOffset === 0 &&
        buff.byteLength === buff.buffer.byteLength;
}
