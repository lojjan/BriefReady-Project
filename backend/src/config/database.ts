import dns from 'node:dns';
import mongoose from 'mongoose';
import { env } from './env.js';

const ATLAS_DNS_SERVERS = ['8.8.8.8', '8.8.4.4'];

/**
 * Configures Node.js to use Google Public DNS for mongodb+srv:// SRV lookups.
 * Workaround for Windows 11 environments where Node's default resolver refuses SRV queries.
 * Safe to remove once local/system DNS resolves Atlas SRV records directly.
 */
function configureDnsForAtlasSrv(): void {
  if (env.MONGODB_URI.startsWith('mongodb+srv://')) {
    dns.setServers(ATLAS_DNS_SERVERS);
  }
}

export type DatabaseStatus = 'connected' | 'connecting' | 'disconnecting' | 'disconnected';

const READY_STATE_LABELS: Record<number, DatabaseStatus> = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/** Returns a human-readable database status without exposing credentials. */
export function getDatabaseStatus(): DatabaseStatus {
  return READY_STATE_LABELS[mongoose.connection.readyState] ?? 'disconnected';
}

/**
 * Connects to the existing MongoDB Atlas cluster using MONGODB_URI.
 * Never logs the connection string or credentials.
 */
export async function connectDatabase(): Promise<void> {
  if (!env.MONGODB_URI) {
    throw new Error(
      'MONGODB_URI is not set. Add your MongoDB Atlas connection string to backend/.env before starting the server.'
    );
  }

  configureDnsForAtlasSrv();

  mongoose.set('strictQuery', true);

  mongoose.connection.on('error', (err) => {
    console.error(
      'MongoDB connection error:',
      err instanceof Error ? err.message : 'Unknown database error'
    );
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB disconnected.');
  });

  const connection = await mongoose.connect(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log(`Connected to MongoDB database: ${connection.connection.name}`);
}

/** Gracefully closes the active MongoDB connection. */
export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
