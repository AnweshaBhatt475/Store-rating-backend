// src/middlewares/roleMiddleware.js
module.exports = function(requiredRole) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    if (Array.isArray(requiredRole)) {
      if (!requiredRole.includes(req.user.role)) return res.status(403).json({ message: 'Forbidden' });
    } else {
      if (req.user.role !== requiredRole) return res.status(403).json({ message: 'Forbidden' });
    }
    next();
  };
};
