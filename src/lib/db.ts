import mongoose, { type ConnectOptions, type Mongoose } from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI!;

if (!MONGODB_URI) {
  throw new Error(
    "No MongoDB URI provided, please set the MONGODB_URI environment variable"
  );
}

mongoose.set("strictQuery", true);

if (process.env.NODE_ENV === "development" && process.env.MONGODB_DEBUG) {
  mongoose.set("debug", true);
}

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

declare global {
  // eslint-disable-next-line no-var
  var __mongooseCache: MongooseCache | undefined;
}

let cached = global.__mongooseCache;
if (!cached) {
  cached = { conn: null, promise: null };
  global.__mongooseCache = cached;
}

export async function dbConnect(): Promise<Mongoose> {
  if (cached!.conn) return cached!.conn;

  if (!cached!.promise) {
    const opts: ConnectOptions = {
      bufferCommands: false,
      dbName: process.env.MONGODB_DB || undefined,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    };
    cached!.promise = mongoose.connect(MONGODB_URI!, opts);
  }
  try {
    cached!.conn = await cached!.promise;
  } catch (e) {
    cached!.promise = null;
    throw e;
  }
  return cached!.conn!;
}

export async function withDb<T>(fn: () => Promise<T>): Promise<T> {
  await dbConnect();
  return fn();
}

export function getDbStatus(): 0 | 1 | 2 | 3 {
  return mongoose.connection.readyState as 0 | 1 | 2 | 3;
}

export async function dbDisconnect() {
  if (cached?.conn) {
    await mongoose.disconnect();
    cached.conn = null;
    cached.promise = null;
  }
}
