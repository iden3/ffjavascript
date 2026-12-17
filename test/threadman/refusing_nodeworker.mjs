// The node Worker shim, wrapped so that only the first `allow` constructions
// succeed, and a live worker can be made to crash (its thread terminated, an
// 'error' event dispatched) on its first task. worker_ctor_refused.mjs sets
// the controls in globalThis.refusingWorkerCtl.
import RealWorker from "../../src/nodeworker.js";

const ctl = globalThis.refusingWorkerCtl;

export default class TestWorker {
    constructor(url) {
        if (ctl.constructions++ >= ctl.allow) throw new Error("simulated: cannot create a thread");
        this.real = new RealWorker(url);
        this.errorListeners = new Set();
    }
    addEventListener(type, fn) {
        if (type === "error") this.errorListeners.add(fn);
        this.real.addEventListener(type, fn);
    }
    removeEventListener(type, fn) {
        if (type === "error") this.errorListeners.delete(fn);
        this.real.removeEventListener(type, fn);
    }
    postMessage(msg, transfers) {
        const cmd = Array.isArray(msg) && msg[0] ? msg[0].cmd : null;
        if (ctl.crashOnTask && cmd !== "INIT" && cmd !== "TERMINATE") {
            this.real.terminate();
            setTimeout(() => {
                for (const fn of [...this.errorListeners]) fn(new Error("simulated worker crash"));
            }, 0);
            return;
        }
        this.real.postMessage(msg, transfers);
    }
    terminate() { return this.real.terminate(); }
    unref() { this.real.unref(); }
}
