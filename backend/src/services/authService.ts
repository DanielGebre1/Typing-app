import bcrypt from "bcrypt";
import { prisma } from "../prisma/client.js";
import { signToken } from "../utils/jwt.js";
import { AppError } from "../middleware/errorHandler.js";
import type { RegisterInput, LoginInput } from "../validators/authValidators.js";

const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS ?? "10", 10);

export async function register(input: RegisterInput) {
  const existing = await prisma.user.findUnique({
    where: { email: input.email.toLowerCase() },
  });
  if (existing) {
    throw new AppError(409, "Email already registered", "EMAIL_EXISTS");
  }

  const hashedPassword = await bcrypt.hash(input.password, BCRYPT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      name: input.name.trim(),
      email: input.email.toLowerCase().trim(),
      password: hashedPassword,
    },
    select: {
      id: true,
      name: true,
      email: true,
      rating: true,
      totalRaces: true,
      wins: true,
      losses: true,
      createdAt: true,
    },
  });

  const token = signToken({ userId: user.id, email: user.email });
  return { user, token };
}

export async function login(input: LoginInput) {
  const user = await prisma.user.findUnique({
    where: { email: input.email.toLowerCase() },
  });
  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  const match = await bcrypt.compare(input.password, user.password);
  if (!match) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = signToken({ userId: user.id, email: user.email });
  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      rating: user.rating,
      totalRaces: user.totalRaces,
      wins: user.wins,
      losses: user.losses,
      createdAt: user.createdAt,
    },
    token,
  };
}

export async function getMe(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      rating: true,
      totalRaces: true,
      wins: true,
      losses: true,
      createdAt: true,
    },
  });
  if (!user) {
    throw new AppError(404, "User not found");
  }
  return user;
}
