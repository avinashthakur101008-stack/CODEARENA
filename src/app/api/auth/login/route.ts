import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { createSession, verifyPassword } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  const row = db.prepare(`
    SELECT id, name, email, handle, password_hash, role, points
    FROM users WHERE email = ?
  `).get(email) as { id: number; name: string; email: string; handle: string; password_hash: string; role: "student" | "admin"; points: number } | undefined;

  if (!row || !verifyPassword(password, row.password_hash)) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  await createSession(row.id);
  return NextResponse.json({
    user: {
      id: row.id,
      name: row.name,
      email: row.email,
      handle: row.handle,
      role: row.role,
      points: row.points,
    },
  });
}
