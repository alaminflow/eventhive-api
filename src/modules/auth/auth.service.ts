import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import config from "../../config/index.js";
import AppError from "../../utils/AppError.js";
import { authRepository } from "./auth.repository.js";
import type { ISignupPayload, ILoginPayload } from "./auth.interface.js";

const signupUserIntoDB = async (payload: ISignupPayload) => {
  // 1-> Check if the email is already registered
  const existing = await authRepository.findUserByEmail(payload.email);
  if (existing) {
    throw new AppError(409, "Email already registered");
  }

  // 2-> Hash the password
  const hashedPassword = await bcrypt.hash(payload.password, 10);

  // 3-> Insert the user
  const user = await authRepository.insertUser({
    ...payload,
    password: hashedPassword,
  });

  return user;
};

const loginUserIntoDB = async (payload: ILoginPayload) => {
  // 1-> Find the user by email
  const user = await authRepository.findUserByEmail(payload.email);

  // 2-> Check the user exists and the password matches (same error for both)
  const passwordMatches =
    user && (await bcrypt.compare(payload.password, user.password));
  if (!user || !passwordMatches) {
    throw new AppError(401, "Invalid email or password");
  }

  // 3-> Sign the jwt token
  const token = jwt.sign(
    { id: user.id, role: user.role },
    config.jwt_secret,
    { expiresIn: config.jwt_expires_in as SignOptions["expiresIn"] },
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

export const authService = {
  signupUserIntoDB,
  loginUserIntoDB,
};
