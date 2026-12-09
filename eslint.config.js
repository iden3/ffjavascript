import js from "@eslint/js";
import globals from "globals";

export default [
    {
        // Generated files
        ignores: [
            "build/**",
            "tmp/**",
        ],
    },
    js.configs.recommended,
    {
        languageOptions: {
            ecmaVersion: 2020,
            sourceType: "module",
            globals: {
                ...globals.node,
                ...globals.mocha,
            },
        },
        rules: {
            "indent": [
                "error",
                4
            ],
            "linebreak-style": [
                "error",
                "unix"
            ],
            "quotes": [
                "error",
                "double"
            ],
            "semi": [
                "error",
                "always"
            ],
            // As in ESLint 8 with the es6 environment: a global comment can name a built-in, as BigInt or WebAssembly
            "no-redeclare": [
                "error",
                { "builtinGlobals": false }
            ]
        }
    },
];
