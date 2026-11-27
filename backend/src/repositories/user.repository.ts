import { Types } from 'mongoose';
import { ROLES, type Role } from '../constants';
import { UserModel, toUserRecord, type UserRecord } from '../models/user.model';

export async function findById(id: string): Promise<UserRecord | null> {
  if (!Types.ObjectId.isValid(id)) return null;
  const doc = await UserModel.findById(id).exec();
  return doc ? toUserRecord(doc) : null;
}

export async function findByEmail(email: string): Promise<UserRecord | null> {
  const doc = await UserModel.findOne({ email: email.toLowerCase() }).exec();
  return doc ? toUserRecord(doc) : null;
}

export interface CreateUserInput {
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
}

export async function createUser(input: CreateUserInput): Promise<UserRecord> {
  const doc = await UserModel.create(input);
  return toUserRecord(doc);
}

export async function findAgents(): Promise<UserRecord[]> {
  const docs = await UserModel.find({ role: ROLES.AGENT }).exec();
  return docs.map(toUserRecord);
}
