/**
 * Customer Service Tests
 * MongoDB is managed by tests/setup.js via mongodb-memory-server.
 * No real MongoDB instance is required.
 */
const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../src/index");

jest.mock("axios");
const axios = require("axios");

beforeEach(() => {
  axios.post.mockResolvedValue({ data: { success: true, data: { orderId: new mongoose.Types.ObjectId(), orderStatus: "pending" } } });
});

describe("GET /health", () => {
  it("should return 200 and service status", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });
});

describe("GET /customers", () => {
  it("should return a paginated list of customers", async () => {
    const res = await request(app).get("/customers");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.pagination).toBeDefined();
    expect(res.body.pagination).toHaveProperty("total");
    expect(res.body.pagination).toHaveProperty("page");
    expect(res.body.pagination).toHaveProperty("totalPages");
  });

  it("should respect page and limit query params", async () => {
    const res = await request(app).get("/customers?page=1&limit=1");
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeLessThanOrEqual(1);
    expect(res.body.pagination.limit).toBe(1);
  });
});

describe("POST /customers/order", () => {
  it("should return 400 if required fields are missing", async () => {
    const res = await request(app).post("/customers/order").send({ customerId: new mongoose.Types.ObjectId() });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it("should return 404 if customer does not exist", async () => {
    const res = await request(app).post("/customers/order").send({
      customerId: new mongoose.Types.ObjectId(),
      productId: new mongoose.Types.ObjectId(),
      amount: 100,
    });
    expect(res.status).toBe(404);
  });
});
