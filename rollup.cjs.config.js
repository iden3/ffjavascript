import fs from "fs";
import { builtinModules as builtin } from "module";

const pkg = JSON.parse(fs.readFileSync("./package.json"));

// The dependencies and the modules of Node.js stay external: they are required at run time.
// wasmbuilder and wasmcurves are optional dependencies, used only to build a curve that has no
// prebuilt wasm in src/wasm (or when plugins are passed)
const external = [
    ...Object.keys(pkg.dependencies || {}),
    ...Object.keys(pkg.optionalDependencies || {}),
    ...builtin,
];

export default {
    input: "main.js",
    output: {
        file: "build/main.cjs",
        format: "cjs",
        // The prebuilt wasm of each curve is imported with import(), so that only the curves that
        // are built are loaded. A single file needs those modules in it
        inlineDynamicImports: true,
    },
    external: (id) => id.startsWith("node:") || external.some((e) => id === e || id.startsWith(e + "/")),
};
