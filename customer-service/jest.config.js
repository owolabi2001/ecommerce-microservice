module.exports = {
  testTimeout: 30000,
  testEnvironment: "node",
  setupFilesAfterEnv: ["./tests/setup.js"],
  forceExit: true,
  detectOpenHandles: true,
};
