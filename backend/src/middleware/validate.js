const AppError = require('../utils/AppError');

// Validate req against a Zod schema { body?, query?, params? }
const validate = (schemas) => (req, _res, next) => {
  try {
    if (schemas.body) req.body = schemas.body.parse(req.body);
    if (schemas.query) req.query = schemas.query.parse(req.query);
    if (schemas.params) req.params = schemas.params.parse(req.params);
    next();
  } catch (err) {
    const msg = err.errors?.map((e) => `${e.path.join('.')}: ${e.message}`).join('; ') || err.message;
    next(new AppError(msg, 400));
  }
};

module.exports = validate;
