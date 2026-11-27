import mongoose from 'mongoose';
import { TicketModel } from '../models/ticket.model';
import { env } from './env';

export async function connectDB(): Promise<void> {
  await mongoose.connect(env.MONGO_URI);
  await TicketModel.createIndexes();
}
