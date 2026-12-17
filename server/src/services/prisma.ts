import type { PrismaClient } from "@prisma/client";
import { memoryStore } from "./memoryStore";

declare global {
  // eslint-disable-next-line no-var
  var prismaGlobal: any | undefined;
}

const shouldInitPrisma = Boolean(process.env.DATABASE_URL) && process.env.NETLIFY !== "true";

let rawPrisma: any = {};
if (shouldInitPrisma) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { PrismaClient: RuntimePrismaClient } = require("@prisma/client");
    rawPrisma =
      globalThis.prismaGlobal ??
      new RuntimePrismaClient({
        log: ["error"],
      });
  } catch {
    rawPrisma = {};
  }
}

let isPostgresAvailable: boolean | null = shouldInitPrisma ? null : false;

async function checkPostgres() {
  if (isPostgresAvailable !== null) return isPostgresAvailable;
  if (!rawPrisma || typeof rawPrisma.$queryRaw !== "function") {
    isPostgresAvailable = false;
    return false;
  }
  try {
    // Quick probe
    await rawPrisma.$queryRaw`SELECT 1`;
    isPostgresAvailable = true;
    console.log("[Database] Connected to PostgreSQL");
  } catch (err) {
    isPostgresAvailable = false;
    console.log("[Database] PostgreSQL not detected on localhost:5432; running with in-memory resilient store.");
  }
  return isPostgresAvailable;
}

const MUTATION_METHODS = new Set(["create", "update", "updateMany", "delete", "upsert"]);

export const prisma = new Proxy(rawPrisma, {
  get(target, prop, receiver) {
    if (prop === "$transaction") {
      return async (arg: any) => {
        const pgOk = await checkPostgres();
        if (pgOk) {
          try {
            return await target.$transaction(arg);
          } catch (e: any) {
            if (e?.code === "P1001" || e?.message?.includes("Can't reach database server")) {
              isPostgresAvailable = false;
              const result = await (memoryStore as any).$transaction(arg);
              memoryStore.saveToDisk();
              return result;
            }
            throw e;
          }
        }
        const result = await (memoryStore as any).$transaction(arg);
        memoryStore.saveToDisk();
        return result;
      };
    }

    if (prop in memoryStore) {
      const memoryModel = (memoryStore as any)[prop];
      return new Proxy((target as any)[prop] || {}, {
        get(targetModel, method) {
          return async (...args: any[]) => {
            const pgOk = await checkPostgres();
            if (pgOk && typeof targetModel[method] === "function") {
              try {
                return await targetModel[method](...args);
              } catch (err: any) {
                if (err?.code === "P1001" || err?.message?.includes("Can't reach database server")) {
                  isPostgresAvailable = false;
                  if (typeof memoryModel[method] === "function") {
                    const res = await memoryModel[method](...args);
                    if (MUTATION_METHODS.has(String(method))) memoryStore.saveToDisk();
                    return res;
                  }
                }
                throw err;
              }
            }
            if (typeof memoryModel[method] === "function") {
              const res = await memoryModel[method](...args);
              if (MUTATION_METHODS.has(String(method))) memoryStore.saveToDisk();
              return res;
            }
            return null;
          };
        },
      });
    }

    return Reflect.get(target, prop, receiver);
  },
}) as unknown as PrismaClient;

if (process.env.NODE_ENV !== "production") {
  globalThis.prismaGlobal = rawPrisma;
}
