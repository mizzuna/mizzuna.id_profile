import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "mizzuna.id",
    timestamp: new Date().toISOString(),
  });
}
