import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET(request: NextRequest) {
  const period = request.nextUrl.searchParams.get("period") ?? "week";
  const limit = Math.min(100, Math.max(1, Number(request.nextUrl.searchParams.get("limit") ?? 50)));

  let rows;
  if (period === "month") {
    rows = db.prepare(`
      SELECT u.id, u.name, u.handle, COALESCE(SUM(CASE WHEN s.status = 'ACCEPTED' THEN 100 ELSE 0 END), 0) AS points
      FROM users u LEFT JOIN submissions s ON s.user_id = u.id
        AND s.created_at >= datetime('now', '-30 days')
      WHERE u.role = 'student'
      GROUP BY u.id ORDER BY points DESC, u.name ASC LIMIT ?
    `).all(limit);
  } else {
    rows = db.prepare(`
      SELECT u.id, u.name, u.handle,
        CASE WHEN u.points = 0 THEN COALESCE(SUM(CASE WHEN s.status = 'ACCEPTED' THEN 100 ELSE 0 END), 0) ELSE u.points END AS points
      FROM users u LEFT JOIN submissions s ON s.user_id = u.id
        AND s.created_at >= datetime('now', '-7 days')
      WHERE u.role = 'student'
      GROUP BY u.id ORDER BY points DESC, u.name ASC LIMIT ?
    `).all(limit);
  }

  return NextResponse.json({
    period,
    data: (rows as { id: number; name: string; handle: string; points: number }[]).map((row, index) => ({
      rank: index + 1,
      ...row,
    })),
  });
}
