import prisma from "./prisma";

interface HistoryEntry {
  date: string;
  status: "up" | "down";
  responseTime: number;
}

export async function runDueChecks() {
  const now = new Date();

  const services = await prisma.service.findMany({
    where: {
      OR: [
        { lastCheckedAt: null },
        {
          lastCheckedAt: {
            lt: new Date(now.getTime() - 1000 * 60),
          },
        },
      ],
    },
  });

  // Filter in JS voor precieze interval matching
  const dueServices = services.filter((service) => {
    if (!service.lastCheckedAt) return true;
    const nextCheck = new Date(
      service.lastCheckedAt.getTime() + service.interval * 60 * 1000,
    );
    return nextCheck <= now;
  });

  if (dueServices.length === 0) return;

  console.log(`[Monitor] Checking ${dueServices.length} services...`);

  await Promise.all(dueServices.map((service) => checkService(service)));
}

async function checkService(service: {
  id: string;
  name: string;
  url: string;
  history: unknown;
  headers?: unknown;
}) {
  const start = Date.now();
  let status: "up" | "down" = "down";
  let error: string | null = null;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

    const customHeaders: Record<string, string> = {};
    if (service.headers) {
      try {
        const parsedHeaders =
          typeof service.headers === "string"
            ? JSON.parse(service.headers)
            : service.headers;

        if (Array.isArray(parsedHeaders)) {
          parsedHeaders.forEach((h: { name: string; value: string }) => {
            if (h.name && h.value) {
              customHeaders[h.name] = h.value;
            }
          });
        }
      } catch (e) {
        console.error(
          `[Monitor] Error parsing headers for ${service.name}:`,
          e,
        );
      }
    }

    const response = await fetch(service.url, {
      method: "GET",
      signal: controller.signal,
      headers: {
        "User-Agent": "UptimeMonitor/1.0",
        ...customHeaders,
      },
    });

    clearTimeout(timeoutId);

    if (response.ok) {
      status = "up";
    } else {
      error = `HTTP ${response.status}: ${response.statusText}`;
    }
  } catch (err: unknown) {
    error = (err as Error).message || "Unknown error";
  }

  const duration = Date.now() - start;
  const now = new Date();

  // Update history (max 60 entries)
  let history: HistoryEntry[] = Array.isArray(service.history)
    ? (service.history as unknown as HistoryEntry[])
    : [];
  history.push({
    date: now.toISOString(),
    status: status,
    responseTime: duration,
  });

  if (history.length > 60) {
    history = history.slice(-60);
  }

  await prisma.service.update({
    where: { id: service.id },
    data: {
      status,
      lastCheckedAt: now,
      lastResponseMs: duration,
      lastError: error,
      history: JSON.stringify(history),
    },
  });

  console.log(`[Monitor] ${service.name} is ${status} (${duration}ms)`);
}
