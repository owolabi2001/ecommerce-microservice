/**
 * Payment Service Tests
 * MongoDB is managed by tests/setup.js via mongodb-memory-server.
 */
const request = require("supertest");
const mongoose = require("mongoose");

jest.mock("../src/config/rabbitmq", () => ({
  connectRabbitMQ: jest.fn().mockResolvedValue({}),
  publishToQueue: jest.fn(),
  QUEUE_NAME: "transaction_queue",
}));

jest.mock("../src/workers/transactionWorker", () => ({
  startWorker: jest.fn().mockResolvedValue({}),
}));

const app = require("../src/index");

describe("GET /health", () => {
  it("should return 200", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });
});

describe("POST /payments", () => {
  it("should return 400 if required fields are missing", async () => {
    const res = await request(app).post("/payments").send({ customerId: new mongoose.Types.ObjectId() });
    expect(res.status).toBe(400);
  });

  it("should return 202 and publish to queue when all fields are valid", async () => {
    const { publishToQueue } = require("../src/config/rabbitmq");

    const payload = {
      customerId: new mongoose.Types.ObjectId(),
      orderId: new mongoose.Types.ObjectId(),
      productId: new mongoose.Types.ObjectId(),
      amount: 149.99,
    };

    const res = await request(app).post("/payments").send(payload);

    expect(res.status).toBe(202);
    expect(res.body.success).toBe(true);
    expect(publishToQueue).toHaveBeenCalledWith(expect.objectContaining({ amount: 149.99 }));
  });
});

describe("Message Handler", () => {
  it("should save a transaction and ack the message", async () => {
    const { handleMessage } = require("../src/workers/messageHandler");
    const Transaction = require("../src/models/Transaction");

    const mockChannel = { ack: jest.fn(), nack: jest.fn() };
    const payload = {
      customerId: new mongoose.Types.ObjectId(),
      orderId: new mongoose.Types.ObjectId(),
      productId: new mongoose.Types.ObjectId(),
      amount: 75.00,
    };
    const mockMsg = { content: Buffer.from(JSON.stringify(payload)) };

    await handleMessage(mockChannel, mockMsg);

    const saved = await Transaction.findOne({ amount: 75.00 });
    expect(saved).not.toBeNull();
    expect(mockChannel.ack).toHaveBeenCalledWith(mockMsg);
  });

  it("should nack the message on invalid JSON", async () => {
    const { handleMessage } = require("../src/workers/messageHandler");

    const mockChannel = { ack: jest.fn(), nack: jest.fn() };
    const mockMsg = { content: Buffer.from("not-valid-json") };

    await handleMessage(mockChannel, mockMsg);

    expect(mockChannel.nack).toHaveBeenCalledWith(mockMsg, false, true);
  });
});
