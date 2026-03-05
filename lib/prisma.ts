import { PrismaClient } from "../app/generated/prisma";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

const prismaClientSingleton = () => {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("DATABASE_URL is not set");
  }

  const adapter = new PrismaMariaDb(connectionString);
  return new PrismaClient({ adapter });
};

declare global {
  var prisma: undefined | ReturnType<typeof prismaClientSingleton>;
}

const hasServiceDelegate = (client: unknown): boolean =>
  typeof client === "object" &&
  client !== null &&
  "service" in (client as Record<string, unknown>);

const prisma =
  globalThis.prisma && hasServiceDelegate(globalThis.prisma)
    ? globalThis.prisma
    : prismaClientSingleton();

export default prisma;

if (process.env.NODE_ENV !== "production") globalThis.prisma = prisma;
