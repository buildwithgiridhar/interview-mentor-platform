import { prisma } from "../config/prisma";
import { hashPassword, verifyPassword, signToken } from "../utils/auth";
import { ApiError } from "../utils/apiError";

export interface RegisterInput {
  email: string;
  password: string;
  name: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export async function registerUser(input: RegisterInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    // Deliberately vague-but-honest here: registration collisions are fine to
    // disclose (unlike login failures) since the user is choosing the email.
    throw ApiError.conflict("An account with this email already exists");
  }

  const passwordHash = await hashPassword(input.password);
  const user = await prisma.user.create({
    data: { email: input.email, passwordHash, name: input.name },
  });

  const token = signToken({ userId: user.id, role: user.role });
  return { token, user: toSafeUser(user) };
}

export async function loginUser(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });

  // Same error message whether the email doesn't exist or the password is
  // wrong — distinguishing them lets attackers enumerate valid accounts.
  if (!user) {
    throw ApiError.unauthorized("Invalid email or password");
  }

  const valid = await verifyPassword(input.password, user.passwordHash);
  if (!valid) {
    throw ApiError.unauthorized("Invalid email or password");
  }

  const token = signToken({ userId: user.id, role: user.role });
  return { token, user: toSafeUser(user) };
}

// Never return passwordHash to the client, including in nested objects.
function toSafeUser(user: { id: string; email: string; name: string; role: string }) {
  return { id: user.id, email: user.email, name: user.name, role: user.role };
}
