import jwt from "jsonwebtoken";

const JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET;

export function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing or invalid token", code: "NO_TOKEN" });
  }

  const token = header.slice(7);
  try {
    req.user = jwt.verify(token, JWT_ACCESS_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Token expired or invalid", code: "TOKEN_EXPIRED" });
  }
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ error: "Admin access required" });
  }
  next();
}

// jwt pas obligatoire, on met req.user si le bearer est bon
export function optionalAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return next();
  const token = header.slice(7);
  try {
    req.user = jwt.verify(token, JWT_ACCESS_SECRET);
  } catch {
    // token pourri = on laisse passer sans user
  }
  next();
}
