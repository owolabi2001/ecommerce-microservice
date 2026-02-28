const { MongoMemoryServer } = require("mongodb-memory-server");
const mongoose = require("mongoose");

let mongod;

/**
 * Test Setup — Single Responsibility: manages the in-memory MongoDB lifecycle
 * for the test suite. Starts the server before all tests and tears it down after.
 *
 * This means tests never need a real MongoDB instance running — they are fully
 * self-contained and can run in any environment (local, CI/CD, etc).
 */

// Start in-memory MongoDB and connect Mongoose before any tests run
beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await mongoose.connect(uri);
});

// Clear all collections between tests to ensure test isolation
afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});

// Disconnect and stop the in-memory server after all tests complete
afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});
