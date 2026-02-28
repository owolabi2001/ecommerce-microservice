const Joi = require("joi");

/**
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

  req.body = value;
  next();
};

module.exports = validate;
