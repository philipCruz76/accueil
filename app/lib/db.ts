import { PrismaClient } from "@/prisma/generated/client";
import { PrismaPg } from "@prisma/adapter-pg";

const prismaClientSingleton = () => {
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  return new PrismaClient({ adapter });
};

declare global {
  // eslint-disable-next-line no-var, no-unused-vars
  var cachedPrisma: undefined | ReturnType<typeof prismaClientSingleton>;
}

const db = globalThis.cachedPrisma ?? prismaClientSingleton();

export default db;

if (process.env.NODE_ENV !== "production") globalThis.cachedPrisma = db;
