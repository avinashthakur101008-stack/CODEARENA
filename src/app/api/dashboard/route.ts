import { NextResponse } from "next/server";
import db from "@/lib/db";
import { requireUser } from "@/lib/auth";

export async function GET() {
  let user;
  try { user = await requireUser(); } catch {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }
  const total = db.prepare("SELECT COUNT(*) AS count FROM problems WHERE published = 1").get() as { count: number };
  const solved = db.prepare(`
    SELECT COUNT(DISTINCT problem_id) AS count
    FROM submissions WHERE user_id = ? AND status = 'ACCEPTED'
  `).get(user.id) as { count: number };
  const submissions = db.prepare("SELECT COUNT(*) AS count FROM submissions WHERE user_id = ?").get(user.id) as { count: number };
  const byDifficulty = db.prepare(`
    SELECT p.difficulty, COUNT(DISTINCT s.problem_id) AS count
    FROM submissions s JOIN problems p ON p.id = s.problem_id
    WHERE s.user_id = ? AND s.status = 'ACCEPTED'
    GROUP BY p.difficulty
  `).all(user.id);
  const recent = db.prepare(`
    SELECT s.id, s.problem_id, p.title, s.status, s.passed, s.total, s.runtime_ms, s.created_at
    FROM submissions s JOIN problems p ON p.id = s.problem_id
    WHERE s.user_id = ? ORDER BY s.id DESC LIMIT 10
  `).all(user.id);

  return NextResponse.json({
    user,
    stats: {
      solved: solved.count,
      total: total.count,
      submissions: submissions.count,
      points: user.points,
      byDifficulty,
    },
    recentSubmissions: recent,
  });
}
