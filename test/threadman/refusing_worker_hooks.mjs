// Module hooks for worker_ctor_refused.mjs: every import of the node Worker
// shim (src/nodeworker.js) gets refusing_nodeworker.mjs instead, except the
// import that refusing_nodeworker.mjs itself makes of the real shim.
const stub = new URL("./refusing_nodeworker.mjs", import.meta.url).href;

export async function resolve(specifier, context, nextResolve) {
    const resolved = await nextResolve(specifier, context);
    if (resolved.url.endsWith("/src/nodeworker.js") && context.parentURL !== stub) {
        return { ...resolved, url: stub, shortCircuit: true };
    }
    return resolved;
}
