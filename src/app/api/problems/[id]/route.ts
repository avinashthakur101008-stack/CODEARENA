import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET(_request: NextRequest, context: RouteContext<"/api/problems/[id]">) {
  const { id } = await context.params;
  const row = db.prepare(`
    SELECT id, title, category, difficulty, acceptance, description, starter_code, function_name, test_cases, published
    FROM problems WHERE id = ? AND published = 1
  `).get(id) as {
    id: string; title: string; category: string; difficulty: string; acceptance: number;
    description: string; starter_code: string; function_name: string; test_cases: string; published: number;
  } | undefined;
  if (!row) return NextResponse.json({ error: "Problem not found." }, { status: 404 });
  return NextResponse.json({
    id: row.id,
    title: row.title,
    category: row.category,
    difficulty: row.difficulty,
    acceptance: row.acceptance,
    description: row.description,
    starterCode: row.starter_code,
    functionName: row.function_name,
    testCases: JSON.parse(row.test_cases).map((testCase: { args: unknown[]; expected: unknown }) => ({
      input: testCase.args,
    })),
  });
}

export async function PATCH(request: NextRequest, context: RouteContext<"/api/problems/[id]">) {
  try { await requireAdmin(); } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Forbidden" }, { status: error instanceof Error && error.message === "UNAUTHORIZED" ? 401 : 403 });
  }
  const { id } = await context.params;
  const body = await request.json();
  const fields: string[] = [];
  const values: unknown[] = [];
  const allowed: Record<string, string> = {
    title: "title",
    category: "category",
    difficulty: "difficulty",
    acceptance: "acceptance",
    description: "description",
    starterCode: "starter_code",
    functionName: "function_name",
  };
  for (const [key, column] of Object.entries(allowed)) {
    if (body[key] !== undefined) { fields.push(`${column} = ?`); values.push(body[key]); }
  }
  if (body.testCases !== undefined) { fields.push("test_cases = ?"); values.push(JSON.stringify(body.testCases)); }
  if (body.published !== undefined) { fields.push("published = ?"); values.push(body.published ? 1 : 0); }
  if (!fields.length) return NextResponse.json({ error: "No fields supplied." }, { status: 400 });
  fields.push("updated_at = CURRENT_TIMESTAMP");
  const result = db.prepare(`UPDATE problems SET ${fields.join(", ")} WHERE id = ?`).run(...values, id);
  if (result.changes === 0) return NextResponse.json({ error: "Problem not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: NextRequest, context: RouteContext<"/api/problems/[id]">) {
  try { await requireAdmin(); } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Forbidden" }, { status: error instanceof Error && error.message === "UNAUTHORIZED" ? 401 : 403 });
  }
  const { id } = await context.params;
  const result = db.prepare("DELETE FROM problems WHERE id = ?").run(id);
  if (result.changes === 0) return NextResponse.json({ error: "Problem not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
