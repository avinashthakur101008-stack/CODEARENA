import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { createSession, hashPassword } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim().toLowerCase();
  const handle = String(body.handle ?? "").trim().replace(/^@/, "").toLowerCase();
  const password = String(body.password ?? "");

  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^[a-z0-9_.-]{3,30}$/i.test(handle) || password.length < 8) {
    return NextResponse.json({ error: "Provide a name, valid email, 3-30 character handle, and password of at least 8 characters." }, { status: 400 });
  }

  const existing = db.prepare("SELECT id FROM users WHERE email = ? OR handle = ?").get(email, handle);
  if (existing) return NextResponse.json({ error: "Email or handle is already registered." }, { status: 409 });

  const result = db.prepare(`
    INSERT INTO users (name, email, handle, password_hash, role)
    VALUES (?, ?, ?, ?, 'student')
  `).run(name, email, handle, hashPassword(password));

  await createSession(Number(result.lastInsertRowid));
  return NextResponse.json({ user: { id: Number(result.lastInsertRowid), name, email, handle, role: "student", points: 0 } }, { status: 201 });
}
