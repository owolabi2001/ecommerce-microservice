const axios = require("axios");

const PAYMENT_SERVICE_URL = process.env.PAYMENT_SERVICE_URL || "http://localhost:3004";

/**
 * Payment Gateway — Single Responsibility: handles all outbound HTTP calls
 * to the Payment Service. Isolates axios usage from the controller.
 *
 * @param {Object} payload - { customerId, orderId, productId, amount }
 */
const sendPaymentRequest = async (payload) => {
  const response = await axios.post(`${PAYMENT_SERVICE_URL}/payments`, payload);
  return response.data;
};

module.exports = { sendPaymentRequest };
