import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { runJavaScript } from "@/lib/runner";

export async function GET(request: NextRequest) {
  let user;
  try { user = await requireUser(); } catch {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }
  const problemId = request.nextUrl.searchParams.get("problemId");
  const limit = Math.min(100, Math.max(1, Number(request.nextUrl.searchParams.get("limit") ?? 20)));
  const clauses = ["s.user_id = ?"];
  const params: (string | number)[] = [user.id];
  if (problemId) { clauses.push("s.problem_id = ?"); params.push(problemId); }
  const rows = db.prepare(`
    SELECT s.id, s.problem_id, p.title AS problem_title, s.language, s.status, s.passed, s.total, s.runtime_ms, s.created_at
    FROM submissions s
    JOIN problems p ON p.id = s.problem_id
    WHERE ${clauses.join(" AND ")}
    ORDER BY s.id DESC LIMIT ?
  `).all(...params, limit);
  return NextResponse.json({ data: rows });
}

export async function POST(request: NextRequest) {
  let user;
  try { user = await requireUser(); } catch {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }
  const body = await request.json();
  const problemId = String(body.problemId ?? "");
  const language = String(body.language ?? "javascript").toLowerCase();
  const sourceCode = String(body.sourceCode ?? "");
  if (!problemId || !sourceCode) return NextResponse.json({ error: "problemId and sourceCode are required." }, { status: 400 });
  if (language !== "javascript") return NextResponse.json({ error: "Only JavaScript submissions are supported by this runner." }, { status: 400 });

  const problem = db.prepare("SELECT function_name, test_cases FROM problems WHERE id = ? AND published = 1").get(problemId) as
    | { function_name: string; test_cases: string }
    | undefined;
  if (!problem) return NextResponse.json({ error: "Problem not found." }, { status: 404 });

  const testCases = JSON.parse(problem.test_cases) as { args: unknown[]; expected: unknown }[];
  const result = runJavaScript(sourceCode, problem.function_name, testCases);
  const insert = db.prepare(`
    INSERT INTO submissions (user_id, problem_id, language, source_code, status, passed, total, runtime_ms)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(user.id, problemId, language, sourceCode, result.status, result.passed, result.total, result.runtimeMs);

  if (result.status === "ACCEPTED") {
    const alreadySolved = db.prepare(`
      SELECT 1 FROM submissions
      WHERE user_id = ? AND problem_id = ? AND status = 'ACCEPTED' AND id < ?
    `).get(user.id, problemId, Number(insert.lastInsertRowid));
    if (!alreadySolved) {
      db.prepare("UPDATE users SET points = points + ? WHERE id = ?").run(
        Number(body.points ?? 100),
        user.id,
      );
    }
  }

  return NextResponse.json({
    id: Number(insert.lastInsertRowid),
    ...result,
  }, { status: 201 });
}
