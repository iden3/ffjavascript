
// 1 GiB page size: a deliberately conservative, fragmentation-friendly page -- not
// the engine's max single-buffer length (~8 GiB+), which would defeat paging and
// risk OOM on the multi-GiB G1/G2 buffers large circuits produce.
const PAGE_SIZE = 1 << 30;

export default class BigBuffer {

    // `pageSize` defaults to PAGE_SIZE; a smaller one lets the multi-page paths
    // be exercised at small sizes.
    constructor(size, pageSize = PAGE_SIZE) {
        this.buffers = [];
        this.byteLength = size;
        this.pageSize = pageSize;
        for (let i=0; i<size; i+= pageSize) {
            const n = Math.min(size-i, pageSize);
            this.buffers.push(new Uint8Array(n));
        }

    }

    slice(fr, to) {
        if ( to === undefined ) to = this.byteLength;
        if ( fr === undefined ) fr = 0;
        const len = to-fr;

        const firstPage = Math.floor(fr / this.pageSize);
        const lastPage = Math.floor((fr+len-1) / this.pageSize);

        if ((firstPage == lastPage)||(len==0))
            return this.buffers[firstPage].slice(fr%this.pageSize, fr%this.pageSize + len);

        let buff;

        let p = firstPage;
        let o = fr % this.pageSize;
        // Remaining bytes to read
        let r = len;
        while (r>0) {
            // bytes to copy from this page
            const l = (o+r > this.pageSize) ? (this.pageSize -o) : r;
            const srcView = new Uint8Array(this.buffers[p].buffer, this.buffers[p].byteOffset+o, l);
            if (l == len) return srcView.slice();
            if (!buff) {
                if (len <= this.pageSize) {
                    buff = new Uint8Array(len);
                } else {
                    buff = new BigBuffer(len, this.pageSize);
                }
            }
            buff.set(srcView, len-r);
            r = r-l;
            p ++;
            o = 0;
        }

        return buff;
    }

    set(buff, offset) {
        if (offset === undefined) offset = 0;

        const len = buff.byteLength;

        if (len==0) return;

        const firstPage = Math.floor(offset / this.pageSize);
        const lastPage = Math.floor((offset+len-1) / this.pageSize);

        if (firstPage == lastPage) {
            if ((buff instanceof BigBuffer)&&(buff.buffers.length==1)) {
                // coverage: BigBuffer output path requires >= 256 MiB of data
                /* c8 ignore start */
                return this.buffers[firstPage].set(buff.buffers[0], offset % this.pageSize);
                /* c8 ignore stop */
            } else {
                return this.buffers[firstPage].set(buff, offset % this.pageSize);
            }

        }


        let p = firstPage;
        let o = offset % this.pageSize;
        let r = len;
        while (r>0) {
            const l = (o+r > this.pageSize) ? (this.pageSize -o) : r;
            const srcView = buff.slice( len -r, len -r+l);
            const dstView = new Uint8Array(this.buffers[p].buffer, this.buffers[p].byteOffset + o, l);
            dstView.set(srcView);
            r = r-l;
            p ++;
            o = 0;
        }

    }
}
