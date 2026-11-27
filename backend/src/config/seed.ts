import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { BCRYPT_SALT_ROUNDS, ROLES } from '../constants';
import { UserModel } from '../models/user.model';
import { env } from './env';

const AGENT_EMAILS = ['agent1@demo.com', 'agent2@demo.com'];

async function seed(): Promise<void> {
  if (!env.SEED_AGENT_PASSWORD) {
    throw new Error('SEED_AGENT_PASSWORD is required to seed agent accounts');
  }

  await mongoose.connect(env.MONGO_URI);

  const passwordHash = await bcrypt.hash(env.SEED_AGENT_PASSWORD, BCRYPT_SALT_ROUNDS);

  for (const email of AGENT_EMAILS) {
    const existing = await UserModel.findOne({ email }).exec();
    if (existing) {
      console.log(`Skipped ${email}: already exists`);
      continue;
    }
    await UserModel.create({
      name: email.split('@')[0],
      email,
      passwordHash,
      role: ROLES.AGENT,
    });
    console.log(`Created agent ${email}`);
  }

  await mongoose.disconnect();
}

seed().catch((error: unknown) => {
  console.error('Seed failed:', error);
  process.exit(1);
});
