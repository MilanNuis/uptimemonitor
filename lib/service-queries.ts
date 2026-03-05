import prisma from "./prisma";
import { unstable_cache } from "next/cache";

export const getPublicServices = unstable_cache(
  async () => {
    return prisma.service.findMany({
      orderBy: { name: "asc" },
    });
  },
  ["public-services"],
  {
    revalidate: 60,
    tags: ["services:public"],
  },
);

export const getAllServices = getPublicServices;

export const getAllNotifications = unstable_cache(
  async () => {
    return prisma.notification.findMany({
      orderBy: { startDate: "desc" },
    });
  },
  ["all-notifications"],
  {
    revalidate: 60,
    tags: ["notifications:all"],
  },
);

export const getActiveNotifications = unstable_cache(
  async () => {
    const now = new Date();
    return prisma.notification.findMany({
      where: {
        startDate: { lte: now },
        endDate: { gt: now },
      },
      orderBy: { startDate: "desc" },
    });
  },
  ["active-notifications"],
  {
    revalidate: 60,
    tags: ["notifications:active"],
  },
);
