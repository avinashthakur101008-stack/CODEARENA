import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "CodeArena API",
    timestamp: new Date().toISOString(),
  });
}
