import { verifyToken } from "../services/tokenService.js";

/**
 * Middleware to verify JWT from the Authorization header (Bearer scheme).
 * Attaches the decoded user payload to req.user on success.
 */
export function auth(req, res, next) {
  const authHeader = req.header("Authorization");

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Access denied. No token provided." });
  }

  // Extract the token after "Bearer "
  const token = authHeader.split(" ")[1];
  const decodedPayload = verifyToken(token);

  if (!decodedPayload) {
    return res.status(401).json({ message: "Invalid or expired token." });
  }

  req.user = decodedPayload;
  next();
}