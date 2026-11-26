const roleMiddleware = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required"
      });
    }

    const userRole = (req.user.role || "").toLowerCase();
    const normalizedAllowed = allowedRoles.map(r => r.toLowerCase());

    // Admin has superuser access to all roles
    if (userRole === "admin" || userRole.includes("supervisor")) {
      return next();
    }

    const hasAccess = normalizedAllowed.some(role => 
      userRole === role || userRole.includes(role)
    );

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: "Access denied. Insufficient permissions."
      });
    }

    next();
  };
};

// Blocks public/citizen/donor accounts from managing blood bank operations
const staffOnly = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Authentication required"
    });
  }

  const userRole = (req.user.role || "").toLowerCase();
  const isRestrictedPublic =
    userRole.includes("public") ||
    userRole.includes("citizen") ||
    userRole === "donor";

  if (isRestrictedPublic) {
    return res.status(403).json({
      success: false,
      message: "Access denied. Public accounts have read-only access and cannot manage blood bank operations."
    });
  }

  next();
};

roleMiddleware.staffOnly = staffOnly;

module.exports = roleMiddleware;
