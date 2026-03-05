/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";
import { revalidatePath, revalidateTag } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "./api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";

export async function addService(
  formData: FormData,
): Promise<{ success: boolean; error?: string }> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email || !session.user.isAdmin) {
    return { success: false, error: "Je moet als admin ingelogd zijn." };
  }

  const name = String(formData.get("name") ?? "").trim();
  const url = String(formData.get("url") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const interval = Number(formData.get("interval"));
  const headersStr = String(formData.get("headers") ?? "[]").trim();

  if (!name || !url) {
    return { success: false, error: "Naam en URL zijn verplicht." };
  }

  let headers = [];
  try {
    headers = JSON.parse(headersStr);
    if (!Array.isArray(headers)) {
      throw new Error("Headers must be an array");
    }
  } catch {
    return { success: false, error: "Ongeldige headers format." };
  }

  try {
    new URL(url);
  } catch {
    return { success: false, error: "URL is ongeldig." };
  }

  if (!Number.isInteger(interval) || interval <= 0) {
    return { success: false, error: "Interval moet een positief getal zijn." };
  }

  const service = await prisma.service.create({
    data: {
      name,
      url,
      description: description || null,
      interval,
    },
  });

  if (headers.length > 0) {
    await prisma.$executeRawUnsafe(
      "UPDATE `Service` SET `headers` = ? WHERE `id` = ?",
      JSON.stringify(headers),
      service.id
    );
  }

  (revalidateTag as any)("services:public");
  revalidatePath("/admin/dashboard");
  revalidatePath("/");
  return { success: true };
}

export async function updateService(
  formData: FormData,
): Promise<{ success: boolean; error?: string }> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email || !session.user.isAdmin) {
    return { success: false, error: "Je moet als admin ingelogd zijn." };
  }

  const id = String(formData.get("id") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const url = String(formData.get("url") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const interval = Number(formData.get("interval"));
  const headersStr = String(formData.get("headers") ?? "[]").trim();

  if (!id) {
    return { success: false, error: "Service ID ontbreekt." };
  }
  if (!name || !url) {
    return { success: false, error: "Naam en URL zijn verplicht." };
  }

  let headers = [];
  try {
    headers = JSON.parse(headersStr);
    if (!Array.isArray(headers)) {
      throw new Error("Headers must be an array");
    }
  } catch {
    return { success: false, error: "Ongeldige headers format." };
  }

  try {
    new URL(url);
  } catch {
    return { success: false, error: "URL is ongeldig." };
  }

  if (!Number.isInteger(interval) || interval <= 0) {
    return { success: false, error: "Interval moet een positief getal zijn." };
  }

  await prisma.service.update({
    where: { id },
    data: {
      name,
      url,
      description: description || null,
      interval,
    },
  });

  await prisma.$executeRawUnsafe(
    "UPDATE `Service` SET `headers` = ? WHERE `id` = ?",
    JSON.stringify(headers),
    id
  );

  (revalidateTag as any)("services:public");
  revalidatePath("/admin/dashboard");
  revalidatePath("/");
  return { success: true };
}

export async function deleteService(
  id: string,
): Promise<{ success: boolean; error?: string }> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email || !session.user.isAdmin) {
    return { success: false, error: "Je moet als admin ingelogd zijn." };
  }

  if (!id) {
    return { success: false, error: "Service ID ontbreekt." };
  }

  await prisma.service.delete({
    where: { id },
  });

  (revalidateTag as any)("services:public");
  revalidatePath("/admin/dashboard");
  revalidatePath("/");
  return { success: true };
}

export async function addNotification(
  formData: FormData,
): Promise<{ success: boolean; error?: string }> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email || !session.user.isAdmin) {
    return { success: false, error: "Je moet als admin ingelogd zijn." };
  }

  const title = String(formData.get("title") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();
  const startDateStr = String(formData.get("startDate") ?? "").trim();
  const endDateStr = String(formData.get("endDate") ?? "").trim();

  if (!title || !message || !startDateStr || !endDateStr) {
    return {
      success: false,
      error: "Titel, bericht, startdatum en einddatum zijn verplicht.",
    };
  }

  const startDate = new Date(startDateStr);
  const endDate = new Date(endDateStr);

  if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
    return { success: false, error: "Ongeldige datumnotatie." };
  }

  if (endDate <= startDate) {
    return { success: false, error: "Einddatum moet na de startdatum liggen." };
  }

  await prisma.notification.create({
    data: {
      title,
      message,
      startDate,
      endDate,
    },
  });

  (revalidateTag as any)("notifications:all");
  (revalidateTag as any)("notifications:active");
  revalidatePath("/admin/dashboard");
  revalidatePath("/");
  return { success: true };
}

export async function updateNotification(
  formData: FormData,
): Promise<{ success: boolean; error?: string }> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email || !session.user.isAdmin) {
    return { success: false, error: "Je moet als admin ingelogd zijn." };
  }

  const id = String(formData.get("id") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();
  const startDateStr = String(formData.get("startDate") ?? "").trim();
  const endDateStr = String(formData.get("endDate") ?? "").trim();

  if (!id) {
    return { success: false, error: "Melding ID ontbreekt." };
  }

  if (!title || !message || !startDateStr || !endDateStr) {
    return {
      success: false,
      error: "Titel, bericht, startdatum en einddatum zijn verplicht.",
    };
  }

  const startDate = new Date(startDateStr);
  const endDate = new Date(endDateStr);

  if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
    return { success: false, error: "Ongeldige datumnotatie." };
  }

  if (endDate <= startDate) {
    return { success: false, error: "Einddatum moet na de startdatum liggen." };
  }

  await prisma.notification.update({
    where: { id },
    data: {
      title,
      message,
      startDate,
      endDate,
    },
  });

  (revalidateTag as any)("notifications:all");
  (revalidateTag as any)("notifications:active");
  revalidatePath("/admin/dashboard");
  revalidatePath("/");
  return { success: true };
}

export async function deleteNotification(
  id: string,
): Promise<{ success: boolean; error?: string }> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email || !session.user.isAdmin) {
    return { success: false, error: "Je moet als admin ingelogd zijn." };
  }

  if (!id) {
    return { success: false, error: "Melding ID ontbreekt." };
  }

  await prisma.notification.delete({
    where: { id },
  });

  (revalidateTag as any)("notifications:all");
  (revalidateTag as any)("notifications:active");
  revalidatePath("/admin/dashboard");
  revalidatePath("/");
  return { success: true };
}

/* eslint-enable @typescript-eslint/no-explicit-any */
