import bcrypt from "bcryptjs";
import AppError from "../../utils/AppError.js";
import { authRepository } from "./auth.repository.js";
import type { ISignupPayload } from "./auth.interface.js";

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

export const authService = {
  signupUserIntoDB,
};
