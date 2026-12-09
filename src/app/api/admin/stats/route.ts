import { NextResponse } from "next/server";
import db from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  try {
    await requireAdmin();
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Forbidden" },
      { status: error instanceof Error && error.message === "UNAUTHORIZED" ? 401 : 403 },
    );
  }

  const users = db.prepare("SELECT COUNT(*) AS count FROM users").get() as { count: number };
  const problems = db.prepare("SELECT COUNT(*) AS count FROM problems").get() as { count: number };
  const published = db.prepare("SELECT COUNT(*) AS count FROM problems WHERE published = 1").get() as { count: number };
  const submissions = db.prepare("SELECT COUNT(*) AS count FROM submissions").get() as { count: number };
  const accepted = db.prepare("SELECT COUNT(*) AS count FROM submissions WHERE status = 'ACCEPTED'").get() as { count: number };
  const recentUsers = db.prepare(`
    SELECT id, name, email, handle, role, points, created_at
    FROM users ORDER BY id DESC LIMIT 10
  `).all();
  const recentSubmissions = db.prepare(`
    SELECT s.id, u.name AS user_name, p.title AS problem_title, s.status, s.created_at
    FROM submissions s
    JOIN users u ON u.id = s.user_id
    JOIN problems p ON p.id = s.problem_id
    ORDER BY s.id DESC LIMIT 10
  `).all();

  return NextResponse.json({
    totals: {
      users: users.count,
      problems: problems.count,
      published: published.count,
      submissions: submissions.count,
      accepted: accepted.count,
    },
    recentUsers,
    recentSubmissions,
  });
}
