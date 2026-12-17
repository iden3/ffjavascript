// Module hooks for without_toolchain.mjs: wasmbuilder and wasmcurves cannot
// be resolved, as when the optional dependencies are not installed or a
// bundler leaves them out.
export async function resolve(specifier, context, nextResolve) {
    if (specifier === "wasmbuilder" || specifier === "wasmcurves" || specifier.startsWith("wasmcurves/")) {
        const err = new Error(`Cannot find package '${specifier}' (hidden by the test)`);
        err.code = "ERR_MODULE_NOT_FOUND";
        throw err;
    }
    return nextResolve(specifier, context);
}
