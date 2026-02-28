/**
 * Pagination Helper — Single Responsibility: parses and validates pagination
 * query parameters and executes a paginated Mongoose query.
 *
 * Usage:
 *   const result = await paginate(Model, req.query);
 *
 * Query params:
 *   ?page=1       — page number (default: 1, min: 1)
 *   ?limit=10     — items per page (default: 10, min: 1, max: 100)
 *
 * Returns:
 *   {
 *     data:        Array of documents
 *     pagination: {
 *       total:       total number of documents
 *       page:        current page
 *       limit:       items per page
 *       totalPages:  total number of pages
 *       hasNextPage: whether a next page exists
 *       hasPrevPage: whether a previous page exists
 *     }
 *   }
 *
 * @param {mongoose.Model} Model   - The Mongoose model to query
 * @param {Object}         query   - req.query object containing page and limit
 * @param {Object}         filter  - Optional Mongoose filter (default: {})
 */
const paginate = async (Model, query, filter = {}) => {
  const page  = Math.max(1, parseInt(query.page)  || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit) || 10));
  const skip  = (page - 1) * limit;

  const [data, total] = await Promise.all([
    Model.find(filter).skip(skip).limit(limit),
    Model.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    data,
    pagination: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
};

module.exports = { paginate };
