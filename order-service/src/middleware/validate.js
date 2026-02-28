const Joi = require("joi");

/**
 * Generic Joi validation middleware factory.
 * Pass in a Joi schema and it returns an Express middleware that
 * validates req.body against it before the request reaches the controller.
 *
 * On failure  → 400 with a clear error message
 * On success  → req.body is replaced with the clean, coerced Joi output
 *
 * @param {Joi.ObjectSchema} schema - Joi schema to validate against
 */
const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, {
    abortEarly: false,   // collect ALL errors, not just the first
    stripUnknown: true,  // remove any extra fields not defined in the schema
  });

  if (error) {
    const messages = error.details.map((d) => d.message);
    return res.status(400).json({ success: false, errors: messages });
  }

  req.body = value; // replace with clean validated data
  next();
};

module.exports = validate;
