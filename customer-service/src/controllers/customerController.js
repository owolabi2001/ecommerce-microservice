const axios = require("axios");
const Customer = require("../models/Customer");
const { paginate } = require("../utils/paginate");

const ORDER_SERVICE_URL = process.env.ORDER_SERVICE_URL || "http://localhost:3003";

/**
 * GET /customers?page=1&limit=10
 * Returns a paginated list of customers.
 */
const getAllCustomers = async (req, res) => {
  try {
    const result = await paginate(Customer, req.query);
    res.json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * GET /customers/:id
 * Returns a single customer by ID.
 */
const getCustomerById = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json({ success: false, message: "Customer not found" });
    res.json({ success: true, data: customer });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * POST /customers/order
 * A customer places an order. Forwards the request to the Order Service via REST.
 * Input is already validated by the Joi middleware before reaching here.
 *
 * Request body: { customerId, productId, amount }
 */
const placeOrder = async (req, res) => {
  try {
    const { customerId, productId, amount } = req.body;

    // Confirm the customer exists in our DB
    const customer = await Customer.findById(customerId);
    if (!customer) {
      return res.status(404).json({ success: false, message: "Customer not found" });
    }

    // Forward order request to the Order Service (REST call)
    const orderResponse = await axios.post(`${ORDER_SERVICE_URL}/orders`, {
      customerId,
      productId,
      amount,
    });

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      data: orderResponse.data,
    });
  } catch (err) {
    const status = err.response?.status || 500;
    const message = err.response?.data?.message || err.message;
    res.status(status).json({ success: false, message });
  }
};

module.exports = { getAllCustomers, getCustomerById, placeOrder };
