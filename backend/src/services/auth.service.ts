import bcrypt from 'bcryptjs';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import { BCRYPT_SALT_ROUNDS, ROLES } from '../constants';
import { toPublicUser, type PublicUser } from '../mappers/user.mapper';
import * as userRepository from '../repositories/user.repository';
import { ConflictError, UnauthorizedError } from '../utils/errors';
import type { LoginInput, RegisterInput } from '../validators/auth.validator';

export async function register(input: RegisterInput): Promise<PublicUser> {
  const existing = await userRepository.findByEmail(input.email);
  if (existing) {
    throw new ConflictError('Email already in use', [
      { field: 'email', message: 'Email already in use' },
    ]);
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_SALT_ROUNDS);
  const user = await userRepository.createUser({
    name: input.name,
    email: input.email,
    passwordHash,
    role: ROLES.USER,
  });

  return toPublicUser(user);
}

export async function login(input: LoginInput): Promise<{ token: string; user: PublicUser }> {
  const user = await userRepository.findByEmail(input.email);
  const passwordMatches = user
    ? await bcrypt.compare(input.password, user.passwordHash)
    : false;

  if (!user || !passwordMatches) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const token = jwt.sign({ sub: user.id, role: user.role }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  });

  return { token, user: toPublicUser(user) };
}
