import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { seedDatabase } from "@/lib/seed";
import { requireAdmin } from "@/lib/auth";

export async function GET(request: NextRequest) {
  seedDatabase();
  const difficulty = request.nextUrl.searchParams.get("difficulty");
  const category = request.nextUrl.searchParams.get("category");
  const query = request.nextUrl.searchParams.get("q")?.trim().toLowerCase();
  const page = Math.max(1, Number(request.nextUrl.searchParams.get("page") ?? 1));
  const limit = Math.min(100, Math.max(1, Number(request.nextUrl.searchParams.get("limit") ?? 50)));
  const offset = (page - 1) * limit;

  const clauses = ["published = 1"];
  const params: (string | number)[] = [];
  if (difficulty) { clauses.push("difficulty = ?"); params.push(difficulty); }
  if (category) { clauses.push("category = ?"); params.push(category); }
  if (query) { clauses.push("(LOWER(title) LIKE ? OR LOWER(category) LIKE ?)"); params.push(`%${query}%`, `%${query}%`); }
  const where = clauses.join(" AND ");

  const count = db.prepare(`SELECT COUNT(*) AS count FROM problems WHERE ${where}`).get(...params) as { count: number };
  const rows = db.prepare(`
    SELECT id, title, category, difficulty, acceptance, description, starter_code, function_name, test_cases, published
    FROM problems WHERE ${where}
    ORDER BY CAST(id AS INTEGER)
    LIMIT ? OFFSET ?
  `).all(...params, limit, offset);

  return NextResponse.json({
    data: rows.map((row: unknown) => {
      const problem = row as Record<string, unknown> & { test_cases: string };
      return {
        id: problem.id,
        title: problem.title,
        category: problem.category,
        difficulty: problem.difficulty,
        acceptance: problem.acceptance,
        description: problem.description,
        starterCode: problem.starter_code,
        functionName: problem.function_name,
        testCases: JSON.parse(problem.test_cases),
        published: problem.published === 1,
      };
    }),
    pagination: { page, limit, total: count.count, pages: Math.ceil(count.count / limit) },
  });
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Forbidden" }, { status: error instanceof Error && error.message === "UNAUTHORIZED" ? 401 : 403 });
  }

  const body = await request.json();
  const id = String(body.id ?? "").trim();
  const title = String(body.title ?? "").trim();
  const category = String(body.category ?? "").trim();
  const difficulty = String(body.difficulty ?? "Easy");
  if (!id || !title || !category || !["Easy", "Medium", "Hard"].includes(difficulty)) {
    return NextResponse.json({ error: "Invalid problem fields." }, { status: 400 });
  }
  const testCases = Array.isArray(body.testCases) ? body.testCases : [];
  db.prepare(`
    INSERT INTO problems (id, title, category, difficulty, acceptance, description, starter_code, function_name, test_cases, published)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    title,
    category,
    difficulty,
    Number(body.acceptance ?? 0),
    String(body.description ?? ""),
    String(body.starterCode ?? ""),
    String(body.functionName ?? "solution"),
    JSON.stringify(testCases),
    body.published === false ? 0 : 1,
  );
  return NextResponse.json({ ok: true, id }, { status: 201 });
}
