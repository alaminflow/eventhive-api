import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import config from "../config/index.js";
import AppError from "../utils/AppError.js";
import { USER_ROLE, type Role } from "../types/index.js";

const auth = (...roles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // 1-> Check if the token exists
      const header = req.headers.authorization;
      if (!header) {
        throw new AppError(401, "Unauthorized access!!");
      }

      // accept both "Bearer <token>" and "<token>"
      const token = header.replace(/^Bearer\s+/i, "").trim();
      if (!token) {
        throw new AppError(401, "Unauthorized access!!");
      }

      // 2-> Verify the token
      let decoded: JwtPayload;
      try {
        decoded = jwt.verify(token, config.jwt_secret) as JwtPayload;
      } catch {
        throw new AppError(401, "Invalid or expired token!!");
      }

      // 3-> Check the payload has what we need
      const validRoles = Object.values(USER_ROLE) as string[];
      if (typeof decoded.id !== "number" || !validRoles.includes(decoded.role)) {
        throw new AppError(401, "Invalid or expired token!!");
      }

      // 4-> Check the role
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
