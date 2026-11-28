import { PrismaClient } from "@prisma/client";
import { memoryStore } from "./memoryStore";

declare global {
  // eslint-disable-next-line no-var
  var prismaGlobal: any | undefined;
}

const rawPrisma =
  globalThis.prismaGlobal ??
  new PrismaClient({
    log: ["error"],
  });

let isPostgresAvailable: boolean | null = null;

async function checkPostgres() {
  if (isPostgresAvailable !== null) return isPostgresAvailable;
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
              return await (memoryStore as any).$transaction(arg);
            }
            throw e;
          }
        }
        return await (memoryStore as any).$transaction(arg);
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
                    return await memoryModel[method](...args);
                  }
                }
                throw err;
              }
            }
            if (typeof memoryModel[method] === "function") {
              return await memoryModel[method](...args);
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
