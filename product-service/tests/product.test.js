/**
 * Product Service Tests
 * MongoDB is managed by tests/setup.js via mongodb-memory-server.
 */
const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../src/index");

describe("GET /health", () => {
  it("should return 200", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });
});

describe("GET /products", () => {
  it("should return a paginated list of products", async () => {
    const res = await request(app).get("/products");
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.pagination).toBeDefined();
    expect(res.body.pagination).toHaveProperty("total");
    expect(res.body.pagination).toHaveProperty("page");
    expect(res.body.pagination).toHaveProperty("totalPages");
  });

  it("should respect page and limit query params", async () => {
    const res = await request(app).get("/products?page=1&limit=2");
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeLessThanOrEqual(2);
    expect(res.body.pagination.limit).toBe(2);
  });
});

describe("GET /products/:id", () => {
  it("should return 404 for unknown product", async () => {
    const fakeId = new mongoose.Types.ObjectId();
    const res = await request(app).get(`/products/${fakeId}`);
    expect(res.status).toBe(404);
  });
});
