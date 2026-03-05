import { NextResponse } from "next/server";
import { getPublicServices } from "@/lib/service-queries";

export async function GET() {
  try {
    const services = await getPublicServices();
    return NextResponse.json(services);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch services" }, { status: 500 });
  }
}
