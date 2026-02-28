const Joi = require("joi");

/**
 * Schemas — Single Responsibility: defines and exports Joi validation schemas.
 * The mongoId helper is defined once and reused to avoid repetition (DRY).
 */

// Reusable MongoDB ObjectId validator
const mongoId = Joi.string()
  .pattern(/^[a-f\d]{24}$/i, "MongoDB ObjectId")
  .required()
  .messages({
    "string.pattern.name": '"{{#label}}" must be a valid MongoDB ObjectId',
    "any.required": '"{{#label}}" is required',
  });

/**
 * Schema for POST /payments
 */
const processPaymentSchema = Joi.object({
  customerId: mongoId,
  orderId: mongoId,
  productId: mongoId,
  amount: Joi.number()
    .positive()
    .precision(2)
    .required()
    .messages({
      "number.base": '"amount" must be a number',
      "number.positive": '"amount" must be greater than 0',
      "any.required": '"amount" is required',
    }),
});

module.exports = { processPaymentSchema };
