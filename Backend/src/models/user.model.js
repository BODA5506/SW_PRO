
import { prisma } from "../config/prisma.js";

export async function FindByEmail(email) {
  return prisma.users.findUnique({
    where: { email },
  });
}

export async function FindById(id) {
  return prisma.users.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      created_at: true,
    },
  });
}

export async function CreateUser(data) {
  return prisma.users.create({
    data,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      created_at: true,
    },
  });
}
