import type { RequestHandler } from "express";
import { User } from "../models/User.js";
import { RefreshSession } from "../models/RefreshSession.js";
import { Membership } from "../models/Membership.js";
import { Organization } from "../models/Organization.js";
import { verifyAccessToken } from "../security/credentials.js";

export function extractBearerToken(header?: string): string | null {
  const match = /^Bearer\s+(\S+)$/i.exec(header?.trim() ?? "");
  return match?.[1] ?? null;
}

export const requireAuth: RequestHandler = async (req, res, next) => {
  try {
    const token = extractBearerToken(req.headers.authorization);
    if (!token) { res.status(401).json({ error: { code: "UNAUTHENTICATED", message: "Authentication required" } }); return; }
    const claims = verifyAccessToken(token);
    if (!claims) { res.status(401).json({ error: { code: "INVALID_TOKEN", message: "Access token is invalid or expired" } }); return; }
    const [user, session] = await Promise.all([
      User.findOne({ _id: claims.sub, status: "active" }).select("_id"),
      RefreshSession.findOne({ _id: claims.sid, userId: claims.sub, revokedAt: null, expiresAt: { $gt: new Date() } }).select("_id")
    ]);
    if (!user || !session) { res.status(401).json({ error: { code: "SESSION_INVALID", message: "Session is no longer active" } }); return; }
    req.auth = { userId: String(user._id), sessionId: String(session._id) };
    next();
  } catch (error) { next(error); }
};
export const requireOrganization: RequestHandler = async (req, res, next) => {
  try {
    const orgId = String(req.params.organizationId ?? req.header("X-Organization-Id") ?? "");
    if (!/^[a-f\d]{24}$/i.test(orgId)) { res.status(400).json({ error: { code: "ORGANIZATION_REQUIRED", message: "Select a valid organization" } }); return; }
    const membership = await Membership.findOne({ organizationId: orgId, userId: req.auth?.userId, status: "active" });
    const organization = membership ? await Organization.findOne({ _id: orgId, status: "active" }).select("_id") : null;
    if (!membership || !organization) { res.status(403).json({ error: { code: "ORGANIZATION_ACCESS_DENIED", message: "Active organization membership is required" } }); return; }
    req.membership = { organizationId: membership.organizationId, userId: membership.userId, role: membership.role, status: membership.status };
    next();
  } catch (error) { next(error); }
};
export function allowRoles(...roles: string[]): RequestHandler {
  return (req, res, next) => {
    if (!req.membership || !roles.includes(req.membership.role)) { res.status(403).json({ error: { code: "FORBIDDEN", message: "Your organization role cannot perform this action" } }); return; }
    next();
  };
}
