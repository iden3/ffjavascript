# ffjavascript

Finite Field Library in Javascript

This package is tested to work in the following environments:

- **NodeJS**
- **Browser**
- **Chrome Extension**
- **Metamask Snaps (SES)**

## Knows Issues

### Webpack Configuration

If you're using the `ffjavascript` package in a webpack project (Next.js/Angular), you may need to disable the `splitChunks` option in your webpack configuration.

```javascript
module.exports = {
  // ...
  optimization: {
    splitChunks: false,
  },
  // ...
};
```

### Bundling without the optional wasm toolchain

`wasmbuilder` and `wasmcurves` are optional dependencies. bn128 and BLS12-381 have prebuilt wasm and never load them: they are only needed to build BLS12-377, which has no prebuilt wasm, or a curve with custom wasm plugins (the `plugins` argument of `buildBn128`, `buildBls12381`, `buildBls12377` and `getCurveFromR`). The code still names them in a dynamic `import()`, which a bundler resolves at build time. If you install with `--omit=optional`, or use neither BLS12-377 nor plugins and want them out of your build output (about 210 KB minified, emitted as lazy chunks), alias both packages to a stub:

```javascript
// wasm-toolchain-stub.js
const unavailable = () => {
  throw new Error("BLS12-377 and custom curve plugins need wasmbuilder and wasmcurves, which this bundle leaves out");
};
export class ModuleBuilder { constructor() { unavailable(); } }
export const buildBn128 = unavailable;
export const buildBls12381 = unavailable;
export const buildBls12377 = unavailable;
```

```javascript
// vite.config.js (webpack: the same two entries under resolve.alias)
import { fileURLToPath } from "url";
const stub = fileURLToPath(new URL("./wasm-toolchain-stub.js", import.meta.url));
export default {
  resolve: { alias: { wasmbuilder: stub, wasmcurves: stub } },
};
```

## License

ffjavascript is part of the iden3 project copyright 2020 0KIMS association and published with GPL-3 license. Please check the COPYING file for more details.
