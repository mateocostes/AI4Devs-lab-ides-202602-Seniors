module.exports = {
  roots: ['<rootDir>/src/tests/'],
  transform: {
    '^.+\\.tsx?$': ['ts-jest', { tsconfig: { jsx: 'react-jsx' } }],
  },
  testRegex: '(/tests/.*|(\\.|/)(test|spec))\\.tsx?$',
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.ts'],
  moduleNameMapper: {
    '\\.module\\.css$': '<rootDir>/src/tests/__mocks__/styleMock.js',
    '\\.css$': '<rootDir>/src/tests/__mocks__/styleMock.js',
    '\\.svg$': '<rootDir>/src/tests/__mocks__/fileMock.js',
  },
};
