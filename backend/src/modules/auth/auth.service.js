import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../../config/db.js";
import { env } from "../../config/env.js";
import { AppError } from "../../utils/AppError.js";

const SALT_ROUNDS = 10;

export function toPublicUser(user) {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    role: user.role,
  };
}

export function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

export async function registerUser(data) {
  const { fullName, email, phone, password, role, nationalId } = data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new AppError("Email is already registered", 409);
  }

  const user = await prisma.user.create({
    data: {
      fullName,
      email,
      phone,
      nationalId,
      role,
      password: await bcrypt.hash(password, SALT_ROUNDS),
    },
  });

  return { user: toPublicUser(user), token: signToken(user) };
}

export async function loginUser({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });
  const isValid = user?.password ? await bcrypt.compare(password, user.password) : false;

  if (!isValid) {
    throw new AppError("Wrong email or password", 401);
  }

  return { user: toPublicUser(user), token: signToken(user) };
}
