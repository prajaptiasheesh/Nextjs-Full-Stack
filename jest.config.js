const { defaults } = require('jest-config');

const isCI = "CI" in process.env && ["TRUE", "1"].includes(process.env.CI.toUpperCase());

/** @type {import('jest').Config} */
const config = {
    ...defaults,
    collectCoverageFrom: [
        '**/*.{js,jsx}',
        '!**/node_modules/**',
        '!**/vendor/**',
    ],
    coverageDirectory: "coverage",
    coveragePathIgnorePatterns: [
        "/node_modules/",
      "enzyme.js",
      "<rootDir>(/.*)/__tests__",
      "<rootDir>(/.*)/__mocks__",
      // unit / e2e tests
      "<rootDir>/(.*)/__tests__",
      "<rootDir>/(.*)/__mocks__",
      "<rootDir>/(.*)/*.e2e.ts",
      "<rootDir>/(.*)/*.spec.ts",
    ],
    coverageReporters: [
        "json",
        "json-summary",
        // we don't want to generate html reports in CI
        isCI ? "lcovonly" : "lcov",
        "text",
        "text-summary",
    ],
    coverageThreshold: {
        global: {
            branches: 20.0,
            functions: 30.0,
            lines: 50.0,
            statements: 50.0,
        },
    },
    errorOnDeprecated: true,
    transform: {
      "^.+\\.(ts|tsx)$": [
            "ts-jest",
            {
                babelConfig: '<rootDir>/.babelrc',
                tsconfig: '<rootDir>/tsconfig.json',
                isolatedModules: true,
                diagnostics: {
                    warnOnly: true,
                },
            },
        ],
    },
    verbose: true,
};

module.exports = config;