import { NextResponse } from "next/server";
import { providerStatus } from "@/lib/llm";

export const dynamic = "force-dynamic";
export function GET() {
  return NextResponse.json(providerStatus());
}
