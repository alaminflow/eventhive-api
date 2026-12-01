import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import config from "../config/index.js";
import AppError from "../utils/AppError.js";
import { USER_ROLE, type Role } from "../types/index.js";

const auth = (...roles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const header = req.headers.authorization;
      if (!header) {
        throw new AppError(401, "Unauthorized access!!");
      }

      const token = header.replace(/^Bearer\s+/i, "").trim();
      if (!token) {
        throw new AppError(401, "Unauthorized access!!");
      }

      let decoded: JwtPayload;
      try {
        decoded = jwt.verify(token, config.jwt_secret) as JwtPayload;
      } catch {
        throw new AppError(401, "Invalid or expired token!!");
      }

      const validRoles = Object.values(USER_ROLE) as string[];
      if (typeof decoded.id !== "number" || !validRoles.includes(decoded.role)) {
        throw new AppError(401, "Invalid or expired token!!");
      }

      if (roles.length && !roles.includes(decoded.role)) {
        throw new AppError(403, "Forbidden!! You do not have permission");
      }

      req.user = { id: decoded.id, role: decoded.role };
      next();
    } catch (error) {
      next(error);
    }
  };
};

export default auth;
