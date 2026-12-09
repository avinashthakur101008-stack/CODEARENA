import "server-only";

import db from "./db";
import { hashPassword } from "./auth";

const problems = [
  {
    id: "001",
    title: "Two Sum",
    category: "Arrays & Hashing",
    difficulty: "Easy",
    acceptance: 48.2,
    description: "Given an array of integers nums and an integer target, return indices of the two numbers that add up to target.",
    starter_code: "function twoSum(nums, target) {\n  // Write your solution here\n}",
    function_name: "twoSum",
    test_cases: [{ args: [[2, 7, 11, 15], 9], expected: [0, 1] }, { args: [[3, 2, 4], 6], expected: [1, 2] }],
  },
  {
    id: "002",
    title: "Valid Parentheses",
    category: "Stack",
    difficulty: "Easy",
    acceptance: 41.7,
    description: "Return true if a string of brackets is valid.",
    starter_code: "function isValid(s) {\n  // Write your solution here\n}",
    function_name: "isValid",
    test_cases: [{ args: ["()[]{}"], expected: true }, { args: ["(]"], expected: false }],
  },
  {
    id: "003",
    title: "Longest Substring Without Repeating Characters",
    category: "Sliding Window",
    difficulty: "Medium",
    acceptance: 34.6,
    description: "Find the length of the longest substring without repeating characters.",
    starter_code: "function lengthOfLongestSubstring(s) {\n  // Write your solution here\n}",
    function_name: "lengthOfLongestSubstring",
    test_cases: [{ args: ["abcabcbb"], expected: 3 }, { args: ["bbbbb"], expected: 1 }],
  },
];

export function seedDatabase() {
  const insert = db.prepare(`
    INSERT OR IGNORE INTO users (name, email, handle, password_hash, role, points)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  if (!db.prepare("SELECT 1 FROM users WHERE email = 'alex@codearena.dev'").get()) {
    insert.run("Alex Morgan", "alex@codearena.dev", "alex.morgan", hashPassword("password123"), "student", 2450);
  }
  if (!db.prepare("SELECT 1 FROM users WHERE email = 'admin@codearena.dev'").get()) {
    insert.run("Arena Admin", "admin@codearena.dev", "admin", hashPassword("admin123"), "admin", 5000);
  }

  const upsert = db.prepare(`
    INSERT OR IGNORE INTO problems
      (id, title, category, difficulty, acceptance, description, starter_code, function_name, test_cases)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const problem of problems) {
    upsert.run(
      problem.id,
      problem.title,
      problem.category,
      problem.difficulty,
      problem.acceptance,
      problem.description,
      problem.starter_code,
      problem.function_name,
      JSON.stringify(problem.test_cases),
    );
  }
}
