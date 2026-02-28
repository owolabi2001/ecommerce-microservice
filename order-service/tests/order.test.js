/**
 * Order Service Tests
 * MongoDB is managed by tests/setup.js via mongodb-memory-server.
 */
const request = require("supertest");
const mongoose = require("mongoose");

jest.mock("../src/services/paymentGateway");
const { sendPaymentRequest } = require("../src/services/paymentGateway");

jest.spyOn(mongoose, "startSession").mockResolvedValue({
  startTransaction: jest.fn(),
  commitTransaction: jest.fn(),
  abortTransaction: jest.fn(),
  endSession: jest.fn(),
});

const app = require("../src/index");

beforeEach(() => {
  sendPaymentRequest.mockResolvedValue({ success: true });
});

describe("GET /health", () => {
  it("should return 200", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
  });
});

describe("POST /orders", () => {
  it("should return 400 if fields are missing", async () => {
    const res = await request(app).post("/orders").send({ customerId: new mongoose.Types.ObjectId() });
    expect(res.status).toBe(400);
  });

  it("should create an order with orderStatus pending", async () => {
    const res = await request(app).post("/orders").send({
      customerId: new mongoose.Types.ObjectId(),
      productId: new mongoose.Types.ObjectId(),
      amount: 99.99,
    });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.orderStatus).toBe("pending");
    expect(res.body.data).toHaveProperty("orderId");
  });

  it("should call sendPaymentRequest with correct payload", async () => {
    const customerId = new mongoose.Types.ObjectId();
    const productId = new mongoose.Types.ObjectId();

    await request(app).post("/orders").send({ customerId, productId, amount: 50 });

    expect(sendPaymentRequest).toHaveBeenCalledWith(
      expect.objectContaining({ amount: 50 })
    );
  });
});

describe("GET /orders", () => {
  it("should return a paginated list of orders", async () => {
    const res = await request(app).get("/orders");
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.pagination).toBeDefined();
    expect(res.body.pagination).toHaveProperty("total");
    expect(res.body.pagination).toHaveProperty("totalPages");
  });

  it("should respect page and limit query params", async () => {
    const res = await request(app).get("/orders?page=1&limit=1");
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeLessThanOrEqual(1);
    expect(res.body.pagination.limit).toBe(1);
  });
});
