import bcrypt from 'bcryptjs';
import type { Role } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { ApiError } from '../utils/ApiError';
import { audit } from './audit.service';
import type { LoginInput, RegisterInput } from '../schemas/auth.schema';

const BCRYPT_ROUNDS = 10;

/**
 * Compared against when the email is unknown, so login always performs
 * one bcrypt comparison — response timing does not reveal whether an
 * account exists.
 */
const DUMMY_HASH = bcrypt.hashSync('invalid-password-placeholder', BCRYPT_ROUNDS);

/** Only these fields ever leave the API — never passwordHash. */
export interface SafeUser {
  id: string;
  name: string;
  email: string;
  studentNumber: string;
  campus: string;
  programme: string;
  phone: string | null;
  role: Role;
}

interface UserRecord extends SafeUser {
  passwordHash: string;
}

export function toSafeUser(user: UserRecord): SafeUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    studentNumber: user.studentNumber,
    campus: user.campus,
    programme: user.programme,
    phone: user.phone ?? null,
    role: user.role,
  };
}

/** Minimal persistence surface, injectable for DB-free tests. */
export interface UserDb {
  user: {
    findUnique(args: unknown): Promise<UserRecord | null>;
    create(args: unknown): Promise<UserRecord>;
  };
}

export async function registerStudent(
  input: RegisterInput,
  db: UserDb = prisma as unknown as UserDb,
): Promise<SafeUser> {
  const byEmail = await db.user.findUnique({ where: { email: input.email } });
  if (byEmail) {
    throw ApiError.conflict('An account with this email already exists');
  }
  const byStudentNumber = await db.user.findUnique({
    where: { studentNumber: input.studentNumber },
  });
  if (byStudentNumber) {
    throw ApiError.conflict(
      'An account with this student number already exists',
    );
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
  const user = await db.user.create({
    data: {
      name: input.name,
      email: input.email,
      studentNumber: input.studentNumber,
      campus: input.campus,
      programme: input.programme,
      phone: input.phone ?? null,
      passwordHash,
      // Registration NEVER creates administrators.
      role: 'STUDENT',
    },
  });

  await audit('USER_REGISTERED', 'User', user.id, { role: 'STUDENT' });
  return toSafeUser(user);
}

export async function verifyLogin(
  input: LoginInput,
  db: UserDb = prisma as unknown as UserDb,
): Promise<SafeUser> {
  const user = await db.user.findUnique({ where: { email: input.email } });
  const matches = await bcrypt.compare(
    input.password,
    user?.passwordHash ?? DUMMY_HASH,
  );
  if (!user || !matches) {
    // Generic on purpose: never reveals whether the account exists.
    throw new ApiError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
  }
  return toSafeUser(user);
}

export async function getUserById(id: string): Promise<SafeUser | null> {
  const user = await prisma.user.findUnique({ where: { id } });
  return user ? toSafeUser(user as UserRecord) : null;
}
