import dns from 'node:dns';
import mongoose from 'mongoose';
import { env } from './env.js';

const ATLAS_DNS_SERVERS = ['8.8.8.8', '8.8.4.4'];

let connectionPromise: Promise<typeof mongoose> | null = null;
let listenersRegistered = false;

/**
 * Configures Node.js to use Google Public DNS for mongodb+srv:// SRV lookups
 * on Windows 11 environments where Node's default resolver refuses SRV queries.
 * Linux/serverless runtimes (such as Vercel) resolve SRV records natively.
 */
function configureDnsForAtlasSrv(): void {
  if (process.platform === 'win32' && env.MONGODB_URI.startsWith('mongodb+srv://')) {
    dns.setServers(ATLAS_DNS_SERVERS);
  }
}

function registerConnectionListeners(): void {
  if (listenersRegistered) return;
  listenersRegistered = true;

  mongoose.connection.on('error', (err) => {
    console.error(
      'MongoDB connection error:',
      err instanceof Error ? err.message : 'Unknown database error'
    );
  });

  mongoose.connection.on('disconnected', () => {
    connectionPromise = null;
    console.warn('MongoDB disconnected.');
  });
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
 * Reuses active connections and shares in-flight promises across concurrent
 * serverless invocations. Never logs the connection string or credentials.
 */
export async function connectDatabase(): Promise<void> {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (!env.MONGODB_URI) {
    throw new Error(
      'MONGODB_URI is not set. Add your MongoDB Atlas connection string to backend/.env before starting the server.'
    );
  }

  if (!connectionPromise) {
    configureDnsForAtlasSrv();
    registerConnectionListeners();
    mongoose.set('strictQuery', true);

    connectionPromise = mongoose
      .connect(env.MONGODB_URI, {
        serverSelectionTimeoutMS: 10000,
        connectTimeoutMS: 10000,
        maxPoolSize: 5,
      })
      .then((connection) => {
        console.log(`Connected to MongoDB database: ${connection.connection.name}`);
        return connection;
      })
      .catch((err) => {
        connectionPromise = null;
        throw err;
      });
  }

  await connectionPromise;
}

/** Gracefully closes the active MongoDB connection. */
export async function disconnectDatabase(): Promise<void> {
  connectionPromise = null;
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
