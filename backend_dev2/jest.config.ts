// Tests unitaires uniquement (npm test).
// Les e2e et tests d'intégration ont leur propre config.
export default {
    collectCoverage: false,
    preset: 'ts-jest',
    testEnvironment: 'node',
    testRegex: '\\.test\\.ts$',
    testPathIgnorePatterns: ['/node_modules/', '\\.e2e\\.test\\.ts$', '\\.int\\.test\\.ts$'],
    coverageDirectory: '../coverage',
    coverageProvider: 'v8',
    moduleFileExtensions: ['js', 'json', 'ts', 'tsx'],
    rootDir: 'src'
};
