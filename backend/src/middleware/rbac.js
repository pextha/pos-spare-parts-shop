const { errorResponse } = require('../utils/response');

/**
 * Middleware to restrict access based on roles
 * @param {string[]} allowedRoles 
 */
const authorize = (allowedRoles = []) => {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, 'Authentication required', 401, 'UNAUTHORIZED');
    }

    if (!allowedRoles.includes(req.user.role)) {
      return errorResponse(res, 'Forbidden: Insufficient permissions', 403, 'FORBIDDEN');
    }

    next();
  };
};

module.exports = authorize;
