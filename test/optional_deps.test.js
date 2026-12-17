import { execFileSync } from "child_process";
import { fileURLToPath } from "url";
import path from "path";

describe("optional dependencies", function () {
    it("the curves with prebuilt wasm work without wasmbuilder and wasmcurves", () => {
        const harness = path.join(path.dirname(fileURLToPath(import.meta.url)), "optional_deps", "without_toolchain.mjs");
        execFileSync(process.execPath, [harness], { stdio: "inherit", timeout: 120_000, killSignal: "SIGKILL" });
    });
});
