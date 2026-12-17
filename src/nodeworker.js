/*
    Copyright 2026 0KIMS association.

    This file is part of ffjavascript.

    ffjavascript is a free software: you can redistribute it and/or
    modify it under the terms of the GNU General Public License as published by the
    Free Software Foundation, either version 3 of the License, or (at your option)
    any later version.

    ffjavascript is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY
    or FITNESS FOR A PARTICULAR PURPOSE. See the GNU General Public License for
    more details.

    You should have received a copy of the GNU General Public License along with
    ffjavascript. If not, see <https://www.gnu.org/licenses/>.
*/

// Node implementation of the browser Worker API surface threadman uses,
// replacing the third-party web-worker package -- the last non-iden3
// runtime dependency in the stack. Only what threadman consumes is
// implemented:
//   new Worker(<base64 data: URL of a classic script referencing `self`>)
//   addEventListener/removeEventListener("message" | "error")  ({data} events;
//     a thread that ends without an 'error' is reported as one)
//   postMessage(value, transferList)
//   self.close() in the worker (ends the thread quietly)
//   terminate()
//   unref()
//
// The worker runs as an eval-mode worker_threads Worker that inherits the
// parent's Node flags, as web-worker's threads did (`node --cpu-prof`
// profiles the workers too). Passing them explicitly is not an option:
// Node rejects V8 and process-wide flags (--max-old-space-size,
// --expose-gc) in a Worker's execArgv. An inherited --input-type=module
// (`node --input-type=module -e ...`) runs the eval'd source as an ES
// module, where `require` does not exist, so the bootstrap takes
// worker_threads from whichever of the two is there.

import { Worker as NodeThread } from "worker_threads";

// Exit code of a thread that ended through self.close(): a deliberate,
// quiet end, as in browsers (messages posted before it still arrive first).
const CLOSE_EXIT_CODE = 0x5e1fc105;

// Browser-like `self` for the classic worker script: the script assigns
// self.onmessage and calls self.postMessage(res, transferList) and
// self.close().
const BOOTSTRAP = `
const { parentPort } = typeof require === "function"
    ? require("worker_threads")
    : process.getBuiltinModule("worker_threads");
const self = {
    onmessage: null,
    postMessage(msg, transferList) { parentPort.postMessage(msg, transferList); },
    close() { process.exit(${CLOSE_EXIT_CODE}); },
};
parentPort.on("message", (data) => {
    if (typeof self.onmessage === "function") self.onmessage({ data });
});
`;

export default class Worker {
    constructor(url) {
        const m = /^data:.*?;base64,(.*)$/.exec(String(url));
        if (!m) {
            throw new Error("nodeworker: only base64 data: URLs are supported");
        }
        const script = Buffer.from(m[1], "base64").toString("utf8");
        this._worker = new NodeThread(BOOTSTRAP + script, { eval: true });
        this._wrapped = new Map(); // original listener -> [event, wrapper]
        // A worker_threads worker can end without an 'error' event
        // (process.exit() in its code, a fatal native error); the browser
        // API has no 'exit' event, so a consumer would wait forever for the
        // task it was running. Report such an end to the 'error' listeners
        // -- but not the end of a terminate() we were asked for, nor the
        // exit that follows an 'error' already reported. (This listener
        // also keeps an 'error' arriving after the consumer detached from
        // crashing the process as an unhandled 'error' event.)
        this._ended = false;
        this._worker.on("error", () => { this._ended = true; });
        this._worker.on("exit", (code) => {
            if (this._ended || code === CLOSE_EXIT_CODE) return;
            this._ended = true;
            const err = new Error("worker exited unexpectedly (exit code " + code + ")");
            for (const [fn, [type]] of [...this._wrapped]) {
                if (type === "error") fn(err);
            }
        });
    }

    addEventListener(type, fn) {
        let wrapper;
        if (type === "message") {
            wrapper = (data) => fn({ data });
            this._worker.on("message", wrapper);
        } else if (type === "error") {
            wrapper = (err) => fn(err);
            this._worker.on("error", wrapper);
        } else {
            return;
        }
        this._wrapped.set(fn, [type, wrapper]);
    }

    removeEventListener(type, fn) {
        const entry = this._wrapped.get(fn);
        if (!entry || entry[0] !== type) return;
        this._worker.off(type, entry[1]);
        this._wrapped.delete(fn);
    }

    postMessage(msg, transferList) {
        this._worker.postMessage(msg, transferList);
    }

    terminate() {
        this._ended = true;
        return this._worker.terminate();
    }

    unref() {
        this._worker.unref();
    }
}
